# Conceitos de programação no Minefloor

Um dicionário que liga **cada conceito de programação**, do básico ao avançado, ao **lugar do projeto onde ele aparece** e ao **motivo de estar lá**. Serve para estudar o código real em vez de exemplos soltos.

Legenda: 🟢 básico · 🟡 intermediário · 🔴 avançado · **FE** = frontend, **BE** = backend.

---

## 🟢 Básico

### Variáveis, tipos e constantes
Dar nome a um valor. `const` (não muda) e `let` (muda) em TypeScript; `final`/variáveis tipadas em Java. **TypeScript** e **Java** são *tipados*: cada variável tem um tipo (número, texto, lista) e o computador reclama de usos errados **antes** de rodar.
- FE: `engine/config.ts` define `DENSITY`, `LIMITS`, `PRESETS` como constantes nomeadas (em vez de números soltos pelo código).
- Por que importa: nomes como `LONG_PRESS_MS = 420` explicam o número e permitem mudá-lo em um só lugar.

### Condicionais (`if`, `switch`, `? :`)
Decidir qual caminho seguir.
- FE: `game.ts` verifica "o jogo já acabou?" no começo de cada ação; `GameBoard.tsx` decide a ação conforme mouse/toque.
- BE: `GameConfig` rejeita tamanho/dificuldade inválidos.

### Laços (`for`, `while`)
Repetir.
- FE: `computeAdjacency` percorre todas as células somando as bombas vizinhas.
- BE: `SeededGenerator` percorre as candidatas sorteando bombas.

### Funções
Blocos reutilizáveis com entrada e saída. **Função pura**: com a mesma entrada, sempre devolve o mesmo e não altera nada fora.
- FE: `computeScore`, `coinsFor`, `topScores`, `formatTime` são puras (por isso fáceis de testar).

### Listas (arrays), conjuntos (Set) e dicionários (Map)
- Lista: sequência ordenada (`neighbors()` devolve lista de vizinhos).
- `Set`: coleção sem repetição, ótima para "pertence?" (`safeZone` é um `Set` das células protegidas).
- `Map`: chave → valor (`lastOpened` guarda célula → distância do clique).

### Objetos e JSON
Agrupar dados com nome. **JSON** é texto que representa objetos, usado para salvar e para a API.
- FE: `serialize()` transforma a partida em objeto → `JSON.stringify` → gravado.
- BE: `DailyDto` vira JSON na resposta de `/api/daily`.

### Módulos e `import`
Dividir o código em arquivos que se importam. Cada arquivo tem uma responsabilidade; `engine/index.ts` reexporta tudo do motor num lugar só.

### Textos e expressões regulares
Uma **regex** descreve um formato de texto. Em `parseSeedCode` (FE) e `SeedCode.parse` (BE), uma regex confere se `S16x16-D2-CL-abc` está no formato certo antes de usar.

---

## 🟡 Intermediário

### Classes, encapsulamento e construtor privado
Uma **classe** junta dados e as funções que os manipulam. **Encapsulamento** é esconder detalhes internos.
- FE: `Game` guarda o estado e só deixa mudá-lo pelos métodos (`reveal`, `toggleFlag`...). O construtor é `private`: só se cria via fábricas (`Game.create`, `Game.seeded`, `Game.deserialize`).

### Interfaces e tipos (contratos)
Descrevem a **forma** de algo sem dizer como é feito.
- FE: `Topology` diz "tem `neighbors()` e `layout()`"; `SquareGrid` cumpre o contrato.
- FE: `GameConfig`, `GameResult`, `SavedGame` são tipos que o compilador verifica.

### Records (Java) e imutabilidade
Dado **que não muda depois de criado**. Evita bugs de "alguém alterou isso sem eu perceber".
- BE: `GameConfig`, `SeedCode`, `DailyDto` são `record`.

### Uniões de literais e enums
Um tipo com um conjunto fechado de valores: `type GameStatus = 'ready' | 'playing' | 'won' | 'lost'`. O compilador avisa se você esquecer um caso.

### Nulo e "ausência" com segurança
`null` é fonte clássica de erros. Em TypeScript, `Game | null` obriga a checar. Em Java, `Optional<SeedCode>` expressa "pode não ter valor" de forma explícita.

### Tratamento de erros (`try/catch`, exceções)
- FE: `savegame.ts` e `prefs.ts` envolvem leitura em `try/catch`: dado corrompido não derruba o jogo, só é ignorado.
- BE: `IllegalArgumentException` em `GameConfig` para entrada inválida.

### Funções de ordem superior e *closures*
Funções que recebem ou devolvem funções (`map`, `filter`, `sort`) e funções que "lembram" variáveis de onde nasceram.
- FE: `topScores` filtra e ordena; `lossTimeline` devolve `mineDelay`, uma função que lembra o ritmo calculado.

### Assincronia (`Promise`, `async/await`)
Algumas operações demoram (rede, banco). Em vez de travar a tela, o código **promete** o resultado e continua; `await` espera sem congelar.
- FE: `fetchDaily`, todas as funções de `db.ts`, `recordFinished`.
- `Promise.all` faz coisas em paralelo (saúde e diário ao mesmo tempo).

### Eventos
O código reage a algo que acontece (clique, tecla, aba escondida).
- FE: `onPointerDown/Up` no tabuleiro, `keydown` para a tecla R, `visibilitychange` para pausar.

### API REST e DTO
- **API REST**: o front pede por endereços (`GET /api/daily`) e recebe JSON.
- **DTO** (*Data Transfer Object*): formato dos dados que viajam, separado das regras internas.
- BE: `SystemController`, `DailyController` e seus records.

---

## 🔴 Avançado

### Máquina de estados
Um sistema que está sempre em **um** estado de um conjunto pequeno, com transições permitidas.
- FE: `Game.status` (`ready → playing → won|lost`). Cada ação confere o estado antes de agir, impedindo situações impossíveis.

### Estruturas de dados compactas (*typed arrays*)
`Uint8Array` guarda números pequenos em bloco contíguo: muito mais rápido e leve que milhares de objetos.
- FE: `Board` usa quatro `Uint8Array` para 10 mil células caberem em poucos KB.

### Algoritmo: busca em largura (BFS) com fila
Visitar camada por camada a partir de um ponto. Usa fila e laço (não recursão) para não estourar a pilha de chamadas.
- FE: `Game.flood` (abrir em cadeia). Efeito colateral útil: já calcula a **distância** de cada célula, que vira a animação em onda.

### Algoritmo: embaralhamento de Fisher–Yates
Sorteio sem repetição em tempo linear.
- FE e BE: `placeMines` / `SeededGenerator`.

### Complexidade (notação O)
Estimar como o custo cresce com o tamanho. Abrir o mapa é **O(n)** (n = células): dobrar o mapa dobra o trabalho, não o quadruplica. Por isso 100x100 abre em poucos milissegundos.

### Hash e números pseudoaleatórios determinísticos
Uma função que transforma texto em número (hash) e um gerador que, dada a semente, produz a mesma sequência sempre.
- FE e BE: `prng.ts` / `Prng.java` (cyrb53 + sfc32). É o que permite "mesmo código, mesmo mapa".

### Operações em bits e aritmética de 32 bits
`Math.imul`, deslocamentos (`>>>`), máscara `& 0xFFFFFFFF`. Necessário para duas linguagens produzirem **exatamente** os mesmos números.

### Teste de contrato entre sistemas
Dois programas independentes que devem concordar são testados contra **os mesmos dados esperados**.
- `shared/fixtures/*.json` lido pelo teste do FE e do BE.

### Injeção de dependência
Em vez de uma classe criar o que precisa, ela **recebe** de fora.
- BE: `Clock` é injetado nos controllers; nos testes entra um relógio parado.
- FE: o motor recebe `now` por parâmetro (nunca consulta o relógio sozinho). Mesma ideia, versão simples.

### Padrão observador (publicar/assinar) e estado global
Quem tem dados **publica** mudanças; quem se interessa **assina**.
- FE: Zustand (`gameStore`, `progressStore`, `appStore`); `useSyncExternalStore` em `useIsTouch`.

### Mutabilidade controlada + versão
Mudar um objeto grande no lugar é rápido, mas o React não percebe. Solução: um contador `version` que sobe a cada mudança e avisa a tela.
- FE: `gameStore.version`.

### Memoização e renderização seletiva
Guardar o resultado de um cálculo ou componente para não refazê-lo.
- FE: `React.memo(Cell)`, `React.memo(GameBoard)`, `useMemo` na lista de visões.

### Delegação de eventos
Um ouvinte no contêiner em vez de milhares de ouvintes nos filhos.
- FE: `GameBoard` com `data-id` + `closest()`.

### Fila de promessas (serialização de operações assíncronas)
Garantir que gravações aconteçam **em ordem**, mesmo sendo assíncronas.
- FE: `enqueue` em `gameStore.ts`.

### Versionamento de dados e migração
Todo dado salvo leva um número de versão; mudanças de formato ganham um conversor.
- FE: `schemaVersion` em `prefs.ts`; `onupgradeneeded` no IndexedDB; `savegame.ts` aceita saves antigos (campos opcionais).

### Degradação elegante e *offline-first*
O produto funciona sem o servidor (só com menos garantias) e sem o IndexedDB (memória).
- FE: `fetchDaily` com plano B local; `db.ts` com fallback em memória.

### Separação de responsabilidades (camadas)
Cada parte cuida de **uma** coisa: regra (`engine`), estado (`store`), tela (`features`/`render`), gravação (`storage`), rede (`api`). Mudar uma exige pouco ou nenhum retoque nas outras.

### Efeitos colaterais controlados (`useEffect`) e limpeza
Coisas fora do React (relógio, teclado, visibilidade da aba) vivem em efeitos que **sempre** devolvem uma limpeza.

### Animação delegada ao navegador (CSS) e variáveis CSS
Em vez de animar quadro a quadro em JavaScript, passamos um atraso por célula numa variável CSS (`--d`) e o navegador anima. Também: **temas por variáveis CSS** (trocar o tema = trocar valores).

### Canvas (desenho em tela)
`exportPng.ts` desenha o tabuleiro num `<canvas>` e o converte em imagem PNG.

### Perfis de configuração
O mesmo programa com configurações diferentes por ambiente (`application-prod.properties`).

### Pipeline de integração contínua (CI)
Um robô (GitHub Actions) roda os testes e o build a cada alteração. Arquivo `.github/workflows/ci.yml`.

---

## Mapa rápido: conceito → lugar

| Conceito | Arquivo principal |
|---|---|
| Máquina de estados | `engine/game.ts` |
| BFS / fila | `engine/game.ts` (`flood`) |
| PRNG / hash | `engine/prng.ts` · `Prng.java` |
| Interface/contrato | `engine/topology.ts` |
| Funções puras | `engine/score.ts`, `progress/ranking.ts` |
| Estado global | `store/*.ts` |
| Memoização | `render/GameBoard.tsx` |
| Delegação de eventos | `render/GameBoard.tsx` |
| Fila de promessas | `store/gameStore.ts` |
| Versionamento/migração | `storage/prefs.ts`, `storage/db.ts` |
| Offline-first | `api/client.ts` |
| Injeção de dependência | `MinefloorApplication.java`, `DailyController.java` |
| Record/validação | `GameConfig.java` |
| Teste de contrato | `SharedFixturesTest.java`, `engine.test.ts` |
| Perfis | `application-prod.properties` |
