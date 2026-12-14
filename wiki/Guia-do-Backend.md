# Guia do Backend (`minefloor-backend`)

Este guia explica **a lógica e os conceitos** do backend, não cada linha. A ideia é você conseguir olhar para o código, saber onde cada coisa mora, por que está assim e o que mexer para mudar um comportamento.

> Para ver como o backend conversa com o frontend, leia também [Como as partes se ligam](Como-as-partes-se-ligam). Para o dicionário de conceitos, [Conceitos de programação](Conceitos-de-programacao).

---

## 1. Para que serve o backend hoje

Na Fase A (a atual) o jogo roda quase todo no navegador. O backend é pequeno de propósito e faz só o que **precisa ser igual para todo mundo**:

| Pergunta que o front faz | Rota | Quem responde |
|---|---|---|
| "Você está vivo?" | `GET /api/health` | `SystemController` |
| "Que horas são aí?" (hora oficial) | `GET /api/time` | `SystemController` |
| "Qual é o mapa do Desafio Diário de hoje?" | `GET /api/daily` | `DailyController` |

Não há banco de dados, login nem estado guardado entre uma pergunta e outra. Cada requisição é independente (o nome técnico é **stateless**, "sem estado"). Isso é de propósito: quando o banco entrar (Fase B), ele entra por cima desta base.

**Por que o backend existe se o jogo roda no navegador?** Porque a *data* do Desafio Diário não pode depender do relógio do aparelho de cada jogador: alguém poderia mudar a data do celular e jogar o diário "de amanhã". O servidor é a fonte da verdade da data (em UTC).

---

## 2. Mapa das pastas

```
minefloor-backend/
├─ pom.xml                         receita do projeto: dependências e versões (Maven)
├─ mvnw / mvnw.cmd                 "Maven Wrapper": baixa o Maven sozinho, você não instala nada
└─ src/
   ├─ main/java/com/minefloor/
   │  ├─ MinefloorApplication.java   ponto de entrada + o relógio (Clock)
   │  ├─ system/SystemController     /api/health e /api/time
   │  ├─ daily/DailyController       /api/daily
   │  └─ engine/                     o "motor": regras que o front também tem
   │     ├─ Prng                     gerador de números "aleatórios" reproduzíveis
   │     ├─ SquareGrid               o tabuleiro quadrado e seus vizinhos
   │     ├─ GameConfig               tamanho + dificuldade + modo (e quantas bombas)
   │     ├─ SeedCode                 código tipo S16x16-D2-CL-d20261214
   │     └─ SeededGenerator          sorteia as bombas de um mapa a partir de um código
   ├─ main/resources/
   │  ├─ application.properties      configuração geral
   │  └─ application-prod.properties configuração extra para produção
   └─ test/java/com/minefloor/       testes (ver seção 9)
```

A regra de organização: **pasta = assunto**. `daily` cuida do diário, `system` da saúde/hora, `engine` das regras do jogo. Quando a Fase B chegar, entram `auth`, `ranking`, `multiplayer` etc., cada um na sua pasta.

---

## 3. Spring Boot em uma página

**Spring Boot** é o "esqueleto" que sobe um servidor web e conecta as peças para você. Os conceitos que importam:

### 3.1 O ponto de entrada
`MinefloorApplication` tem um `main` (como todo programa Java) e a anotação `@SpringBootApplication`. Essa anotação diz: "olhe todas as classes dentro do pacote `com.minefloor` e suas subpastas, encontre as que eu marquei, e monte o sistema". Por isso as pastas `system`, `daily` e `engine` ficam **dentro** de `com.minefloor`: o Spring só enxerga o que está debaixo do pacote principal.

### 3.2 Beans e injeção de dependência (conceito avançado, mas central)
Um **bean** é um objeto que o Spring cria e guarda para você. Em vez de cada classe fazer `new Relogio()` por conta própria, ela **pede** o que precisa no construtor:

```java
public DailyController(Clock clock) { this.clock = clock; }
```

O Spring vê o pedido, procura um bean do tipo `Clock` e entrega. Isso se chama **injeção de dependência**.

**Por que isso importa aqui?** O `Clock` (relógio) é declarado em um só lugar (`MinefloorApplication`, relógio real em UTC). Nos testes, trocamos por um relógio **parado** em `2026-12-14 23:30 UTC`. O controller não percebe a diferença, e o teste fica previsível: sem isso, um teste que depende de "hoje" falharia amanhã.

### 3.3 Controllers e rotas
Um `@RestController` é uma classe cujos métodos respondem a endereços HTTP:

```java
@GetMapping("/api/health")   // quando alguém faz GET nesse endereço...
public HealthDto health() { ... }   // ...este método roda e o retorno vira JSON
```

O retorno é um **record** (próxima seção); o Spring converte em JSON automaticamente (biblioteca Jackson). Você não escreve código de conversão.

---

## 4. Records e "estado inválido não pode existir"

Os dados trafegados (`HealthDto`, `TimeDto`, `DailyDto`) e o `GameConfig` são **records** do Java: classes de dados **imutáveis** (depois de criadas, não mudam) com construtor, leitura de campos, `equals` e `toString` prontos.

`GameConfig` usa um truque importante, o **construtor compacto com validação**:

```java
public GameConfig {
    if (width < 5 || width > 100 ...) throw new IllegalArgumentException(...);
    if (difficulty < 1 || difficulty > 4) throw ...;
}
```

Consequência: **é impossível existir um `GameConfig` inválido** em memória. Se a gente tem um em mãos, ele já foi validado. Isso evita ter que "lembrar de validar" em dez lugares. O mesmo princípio vale no frontend (`parseSeedCode`).

`GameConfig.mineCount()` calcula quantas bombas: `células × densidade` arredondado, com no mínimo 1 e deixando 9 células livres (para a área segura do primeiro clique). As densidades (12%, 16%, 21%, 25%) são as do requisito RF02.

---

## 5. O motor: reprodutibilidade é tudo

Este é o coração da lógica do backend e o conceito mais sutil do projeto.

### 5.1 O problema
O requisito "Desafio Diário" e "jogar por código" exigem que **duas pessoas, em máquinas diferentes, recebam exatamente o mesmo mapa**. Mas o front é em TypeScript e o back é em Java. Se cada um sorteasse bombas com seu próprio "aleatório", os mapas seriam diferentes.

### 5.2 A solução: aleatoriedade *determinística*
Um gerador de números pseudoaleatórios (**PRNG**) não é realmente aleatório: é uma fórmula que, dado o mesmo ponto de partida (a **semente**, *seed*), produz **sempre a mesma sequência**. Então escolhemos uma fórmula específica e a implementamos **idêntica** nas duas linguagens:

1. `Prng.hash32` transforma o texto da semente em números (algoritmo *cyrb53*).
2. Com esses números, inicia-se o gerador *sfc32*.
3. Descartamos as 15 primeiras saídas (aquecimento, para espalhar bem).
4. `nextInt(n)` devolve um inteiro de `0` a `n-1`.

### 5.3 O detalhe que faz Java e JavaScript concordarem
Os dois algoritmos foram escritos para números de **32 bits**:

- Em JavaScript, `Math.imul` multiplica "dando a volta" no limite de 32 bits.
- Em Java, o tipo `int` já faz isso sozinho (**overflow** silencioso).
- Java não tem inteiro "sem sinal"; então usa-se `>>>` (deslocamento sem sinal) e a máscara `& 0xFFFFFFFFL` para ler o resultado como número positivo de 0 a 4 bilhões.

Esse é o trecho em que um erro de uma linha geraria mapas diferentes em silêncio, por isso ele tem um teste dedicado (seção 9).

### 5.4 Sorteando as bombas (`SeededGenerator`)
Passo a passo:

1. Sorteia a **célula inicial segura** (`rng.nextInt(totalDeCélulas)`).
2. Monta a lista de células **candidatas** = todas menos a inicial e suas vizinhas (para o começo nunca ser bomba).
3. **Fisher–Yates parcial**: para cada bomba `i`, escolhe uma posição `j` entre `i` e o fim da lista, troca as duas de lugar, e a posição `i` vira bomba. É o jeito padrão de sortear sem repetição, em tempo proporcional ao número de células (**O(n)**).
4. Calcula, para cada célula, a soma de bombas nas vizinhas (o número que aparece no jogo).

### 5.5 `SquareGrid` e vizinhos
Cada célula tem um número (id) de `0` a `largura×altura−1`, em ordem de linha. `neighbors(id)` devolve os vizinhos **em ordem crescente**. A ordem importa porque o motor do front percorre na mesma ordem. Mais tarde, tabuleiros hexagonais e triangulares serão outras classes com a mesma ideia (por isso o motor foi pensado "independente de geometria").

### 5.6 `SeedCode`: um texto que descreve um mapa
Formato: `S16x16-D2-CL-d20261214`

| Parte | Significado |
|---|---|
| `S16x16` | tamanho |
| `D2` | dificuldade (1 a 4) |
| `CL` | modo (`CL` clássico, `TA` contra o tempo) |
| `d20261214` | a semente (para o diário: `d` + a data) |

`SeedCode.parse(texto)` usa uma **expressão regular** para conferir o formato e devolve um `Optional<SeedCode>`: ou "tem um código válido" ou "vazio". O `Optional` é a forma moderna de dizer "pode não existir" **sem usar `null`**, o que evita o erro clássico de acessar algo que é nulo. `SeedCode.daily(data)` monta o código do diário.

---

## 6. Tempo e fuso horário

O Desafio Diário muda à meia-noite **UTC** (o fuso "neutro" do mundo), igual para todos. Em `DailyController`:

```java
LocalDate date = LocalDate.now(clock.withZone(ZoneOffset.UTC));
```

`LocalDate` é "só uma data, sem hora nem fuso". Lemos a data **no fuso UTC** a partir do `Clock` injetado. Por isso o teste usa 23:30 UTC: em Tóquio já seria dia 15, no Brasil ainda é dia 14, e o diário segue o UTC (dia 14). Esse caso de borda está testado.

---

## 7. Configuração

| Arquivo | O que faz |
|---|---|
| `application.properties` | porta 8080, caminho do Swagger (`/api/docs`), só o endpoint `health` do Actuator exposto |
| `application-prod.properties` | **perfil de produção**: desliga o Swagger e esconde detalhes de erro. Ative com `SPRING_PROFILES_ACTIVE=prod` |

**Perfis** são um conceito geral: o mesmo programa se comporta diferente conforme o ambiente (dev mostra detalhes para facilitar, prod esconde para proteger).

**Swagger** (`/api/docs`) é uma página interativa que lista as rotas. É ótima em desenvolvimento e **não deve ficar pública**, por isso o perfil `prod` a desliga.

---

## 8. Build e dependências (Maven)

- `pom.xml` lista as dependências (Spring Web, validação, Actuator, Swagger) e a versão do Java (21).
- O **Spring Boot Parent** define versões compatíveis entre si de centenas de bibliotecas. Você quase nunca coloca versão numa dependência do Spring: o "pai" decide.
- `mvnw` (wrapper) baixa a versão certa do Maven na primeira execução. É por isso que ninguém precisa instalar Maven.

---

## 9. Testes do backend

| Teste | O que prova |
|---|---|
| `SharedFixturesTest` | O motor Java gera **exatamente** o que o motor TypeScript gera. Lê os arquivos de `shared/fixtures/` (que o TS também lê) e compara: o hash da semente, a sequência do PRNG, onde ficam as bombas, o checksum dos números e os códigos do diário. É um **teste de contrato** entre duas linguagens |
| `ApiEndpointsTest` | Sobe a aplicação inteira (`@SpringBootTest`) e chama as rotas com `MockMvc` (sem abrir porta de rede), com o relógio parado em 23:30 UTC |

`SharedFixturesTest` usa `@TestFactory`: em vez de escrever um teste por caso, geramos testes dinamicamente a partir do arquivo JSON, um por semente/mapa.

Rodar: `npm run test:backend` na raiz.

---

## 10. Receita: adicionar um endpoint novo

1. Crie uma pasta/pacote para o assunto (ex.: `com.minefloor.stats`).
2. Crie um `record` para o formato da resposta (DTO).
3. Crie um `@RestController` com `@GetMapping("/api/...")` devolvendo o record.
4. Se precisar da hora, **peça o `Clock` no construtor** (não use `LocalDate.now()` direto: perderia a testabilidade).
5. Escreva um teste com `MockMvc` em `ApiEndpointsTest` (ou num arquivo novo).
6. Documente a rota em [Arquitetura](Arquitetura).

## 11. O que muda na Fase B

- Entra PostgreSQL (com migrações Flyway) e Redis; Spring Security + JWT para login.
- O motor Java deixa de ser "só o gerador" e passa a **reproduzir as jogadas** para validar partidas e impedir trapaça.
- WebSocket para o multiplayer.
- Os vetores de `shared/fixtures` continuam sendo a garantia de que front e back concordam.

## 12. Limitações conhecidas (honestas)

- Não há autenticação nem limite de requisições: ok porque só existem leituras públicas sem dados sensíveis. Muda na Fase B.
- Não há configuração de CORS: em desenvolvimento o Vite faz proxy; em produção front e back precisam ficar na mesma origem (ou configurar CORS). Ver [Segurança e desempenho](Seguranca-e-desempenho).

---

## Atualização: Sprints 3 e 4

O backend **não mudou** nessas sprints. Temas, sons, partículas e atalhos são todos do navegador. Isso é coerente com a regra do projeto: o servidor só entra para o que precisa ser igual para todo mundo (ver seção 1).
