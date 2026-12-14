# Segurança e desempenho

Uma avaliação **honesta do estado atual** (Fase A). Não é uma auditoria profissional: é o que foi verificado, o que é aceito de propósito e o que precisa ser feito antes de publicar.

## Segurança

### O que está em boa situação
| Ponto | Situação |
|---|---|
| Superfície de ataque do backend | Pequena: 3 rotas `GET` que não recebem parâmetros nem devolvem dado sensível |
| Entrada do usuário | O único texto digitado que vira lógica é o **código de seed**; passa por validação de formato e de limites (`parseSeedCode` / `SeedCode.parse`) antes de ser usado |
| Injeção de código na tela (XSS) | O React escapa os textos por padrão; o projeto não usa `dangerouslySetInnerHTML` |
| Dependências do frontend | `npm audit` sem vulnerabilidades conhecidas (verificado em 2026-12-14) |
| Segredos | Não há senha, chave ou token no repositório; arquivos `.env` estão no `.gitignore` |
| Endpoints de gerenciamento | Apenas `health` está exposto no Actuator |
| Detalhes de erro | O perfil `prod` esconde mensagens e rastros de erro |
| Documentação da API (Swagger) | Ligada em desenvolvimento; **desligada no perfil `prod`** |

### Riscos aceitos na Fase A (e quando mudam)
| Risco | Por que é aceito | Quando muda |
|---|---|---|
| O jogador pode editar moedas, recordes e partida salva pelas ferramentas do navegador | Tudo é local e individual: só enganaria a si mesmo | Fase B: o servidor valida partidas e guarda ranking e moedas |
| Não há login | Não há dados de usuário | Fase B (Spring Security + JWT) |
| Não há limite de requisições | As rotas são leves e públicas | Fase B (Redis) |
| O Desafio Diário offline usa o relógio do aparelho | É um plano B de conveniência; online a data vem do servidor | Ranking do diário só vale com servidor (Fase B) |

### Pendências antes de publicar na internet
- [ ] Servir front e back **na mesma origem** (ou configurar CORS de forma restrita). Hoje não há CORS configurado: em desenvolvimento o Vite faz *proxy*.
- [ ] Usar **HTTPS** (normalmente feito pela hospedagem ou por um proxy reverso).
- [ ] Executar o backend com `SPRING_PROFILES_ACTIVE=prod`.
- [ ] Definir cabeçalhos de segurança no servidor que entrega o frontend (ex.: `Content-Security-Policy`, `X-Content-Type-Options`).
- [ ] Rodar `npm audit` e atualizar dependências antes de cada publicação; acompanhar avisos do Spring Boot.
- [ ] Revisar o que a hospedagem registra em logs.
- [ ] Na Fase B: revisar autenticação, senhas (hash com algoritmo adequado), limites de requisições e validação de entrada em **todas** as rotas.

## Desempenho

### Medido
| Operação | Resultado | Meta |
|---|---|---|
| Gerar um 100x100 Extremo | < 50 ms (teste automático) | < 50 ms |
| Abrir em cadeia um 100x100 | < 50 ms (teste automático) | < 50 ms |
| Gerar + primeiro clique num 50x50 Extremo | < 50 ms (teste automático) | < 50 ms |
| Clique + redesenho da tela num 100x100 (10 mil células) | ~16 ms (navegador, computador) | fluido |

### Decisões que protegem o desempenho
- Tabuleiro em arrays compactos (`Uint8Array`), não objetos por célula.
- Abertura em cadeia com fila e laço (não recursão), em tempo proporcional ao número de células.
- `React.memo` nas células e no tabuleiro: abrir uma célula não redesenha as demais, e o cronômetro não redesenha o tabuleiro.
- Um único ouvinte de eventos no tabuleiro (em vez de milhares).
- Animações feitas pelo navegador (CSS) com atraso por célula, não quadro a quadro em JavaScript.
- No celular, limite de 2.500 células (com plano de cortar para 1.250 se travar).

### Limites conhecidos e plano
| Limite | Plano |
|---|---|
| 10 mil elementos de célula no DOM em mapas 100x100 | **Virtualização** (Sprint 5): só desenhar o que está visível |
| A partida é salva por inteiro a cada ação (texto com as bombas e o estado) | Aceitável hoje; se pesar em mapas grandes, gravar com intervalo mínimo (*debounce*) |
| Sem teste de desempenho real em celulares | Validar em aparelhos reais antes da Sprint 5 |
| Modo "sem adivinhação" exige gerar e testar muitos mapas | Roda em *Web Worker* (fora da tela principal), com animação de "gerando mapa" e densidade limitada (Sprint 8) |

## Atualização: Sprints 3 e 4

**Segurança**
- `npm audit` rodado de novo em 2026-12-14, depois das Sprints 3 e 4: **0 vulnerabilidades**.
- As dependências de runtime do frontend continuam só cinco (React, React-DOM, i18next, react-i18next e Zustand). Som, partículas, temas e atalhos foram escritos sem bibliotecas novas: menos código de terceiros para acompanhar.
- Preferências e atalhos são lidos do `localStorage`. Um valor corrompido ou inventado é corrigido pela migração (`migratePrefs`) e não chega à tela. Um atalho não consegue executar nada fora das cinco ações previstas.
- O áudio e a vibração não enviam nem guardam dado nenhum.

**Desempenho**
- Temas trocam variáveis CSS: a troca não reconstrói o tabuleiro. Só o desfoque de vidro (Glassmorphism) custa mais, e fica restrito aos painéis e ao tabuleiro.
- As partículas param sozinhas quando acabam; sem partícula, não há quadro de animação.
- Destaque de vizinhos mexe em no máximo 8 elementos, sem passar pelo React.
- Som: o motor de áudio cria poucos nós por som, e a música repete um acorde a cada 2,4 segundos. Não foi medido em celular de baixo desempenho: esse teste ainda precisa ser feito.

**Pendências novas**
- [ ] Testar o desfoque de vidro em celulares mais fracos (se pesar, desligar no celular).
- [ ] Medir som e partículas em celular real.
- [ ] Na Sprint 6, decidir quais skins e temas são pagos (hoje todos estão liberados).

## Atualização: Sprints 5 e 6

**Segurança**
- `npm audit` em 2026-12-14, depois das Sprints 5 e 6: **0 vulnerabilidades**. Nenhuma dependência nova: gráficos, minimapa e loja foram feitos com código próprio.
- A loja e as conquistas são **locais**: moedas, itens comprados e conquistas ficam no IndexedDB, que o próprio jogador pode alterar pelas ferramentas do navegador. É o mesmo risco aceito desde a Sprint 2, e continua aceito até a Fase B (ver a tabela de riscos acima).
- A cor da paleta passa por validação (`#rrggbb`) antes de chegar ao CSS. Um valor estranho no armazenamento é descartado.

**Desempenho**
- Mapa 100x100: o navegador de teste montou 29 linhas (2.900 células) em vez de 10 mil. Ao rolar, a janela se move e o minimapa atualiza.
- O minimapa é redesenhado só quando o jogo muda, não a cada quadro.
- Gráficos são SVG simples: três gráficos, sem biblioteca.

**Pendências novas**
- [ ] Testar mapas 100x100 em celular real (pinça e rolagem com o dedo).
- [ ] Testar o minimapa com a tela pequena do celular (talvez esconder).
- [ ] Virtualização só por linhas: se a janela ficar muito larga (mapa 100 colunas em tela estreita), pode valer virtualizar também as colunas.
- [ ] Calibrar os preços da loja jogando (P5).
