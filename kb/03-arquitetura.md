# 03 — Arquitetura

## Estrutura do repositório (monorepo)
```
minefloor/
├─ minefloor-frontend/     # React + Vite + TS
│  └─ src/
│     ├─ engine/           # motor puro (sem React), testado com Vitest
│     ├─ features/         # telas: jogo, menu, loja, stats, conquistas...
│     ├─ render/           # tabuleiro DOM, 3D (R3F), partículas
│     ├─ audio/
│     ├─ i18n/
│     └─ storage/          # camada de persistência local versionada
├─ minefloor-backend/      # Java 21 + Spring Boot (Maven)
│  └─ src/main/java/com/minefloor/
│     ├─ daily/            # seed do desafio diário
│     ├─ system/           # saúde e hora oficial do servidor
│     └─ engine/           # porte do motor (Fase B)
├─ shared/
│  ├─ fixtures/            # vetores de teste JSON usados pelo front E pelo back
│  └─ openapi/             # contrato da API (a criar)
├─ wiki/                   # páginas da wiki do GitHub (inclui o guia do código)
├─ kb/                     # base de conhecimento: decisões e requisitos
└─ docker-compose.yml      # Fase B
```

## Motor do jogo (`engine`)
Código puro, sem dependência de UI. Responsável por: gerar o tabuleiro, revelar, flood fill, chording, bandeiras, condição de vitória e derrota, pontuação e solver (No-Guess).

### Topologia (abstração de geometria)
O motor depende só desta interface:
```ts
interface Topology {
  cellCount: number;
  neighbors(cell: CellId): CellId[];   // quadrada: 8 | hexagonal: 6 | triangular: até 12 | cubo: atravessa quinas
  layout(cell: CellId): Position;      // usado só pelo renderizador
}
```
Implementações: `SquareGrid`, `HexGrid`, `TriGrid`, `CubeGrid`, `InfiniteGrid` (sobrevivência, gerada em blocos).

### Modelo de célula
```ts
interface Cell {
  mines: number;        // 0..3 — número, não booleano (Modo Bombas Múltiplas)
  adjacent: number;     // soma de minas dos vizinhos (0..24 em quadrado com bombas múltiplas)
  state: 'closed' | 'open' | 'flagged';
  flags: number;        // 0..3 — bandeiras com contador (Bombas Múltiplas)
}
```
Armazenamento interno em arrays tipados (`Uint8Array`) para desempenho; o objeto acima é a visão lógica.

### Regras de modo como "plugins"
Cada modo é um conjunto de regras (`ModeRules`) que liga ou desliga recursos: permite bandeira? permite chording? há eventos temporizados (terremoto, mina móvel)? qual a condição de vitória? Assim os modos não espalham `if` pelo motor.

### Flood fill
Iterativo com fila (BFS), nunca recursivo, para não estourar a pilha em 100x100.
Devolve as células abertas **com a distância** até o clique — o renderizador usa a distância para calcular o atraso da animação em onda.

## Aleatoriedade com seed (PRNG)
- Algoritmo fixo e documentado: hash da seed com **cyrb53** → gerador **sfc32** (aritmética de 32 bits).
- Implementado igual em TS e Java, validado pelos vetores de `shared/fixtures`.
- Embaralhamento: Fisher–Yates sobre as células candidatas.
- `Math.random()` **não** é usado na geração.

### Formato do código de seed
Texto legível que carrega a configuração, ex.: `S16x16-D2-CL-ab3f9k`
(geometria + tamanho, dificuldade, modo, semente). Colar o código reproduz o mapa exato.

## Motor em duas linguagens
| Fase | Front (TS) | Back (Java) |
|---|---|---|
| A | motor completo | só data UTC + configuração do diário |
| B | motor completo | porte do motor para validar partidas, replays e multiplayer |

Os vetores de teste garantem que seed X gera exatamente o mesmo tabuleiro nos dois lados.

## Renderização do tabuleiro
- Células em **DOM**, componente com `React.memo`, re-render só da célula alterada.
- Animações em **CSS**, com atraso por célula (onda).
- Acima de **~2.500 células**: **virtualização** (só renderiza o que está na tela) — desktop.
- Modo Cubo: renderizador próprio em React Three Fiber.
- Partículas e confete: camada `<canvas>` sobreposta.

## API — Fase A (sem banco, sem estado)
| Método | Rota | Retorno |
|---|---|---|
| GET | `/api/health` | status |
| GET | `/api/time` | hora oficial UTC (anti-trapaça no relógio, cálculo do diário) |
| GET | `/api/daily` | `{ date (UTC), seedCode, config }` do desafio do dia |

O front funciona offline: se a API não responder, calcula o diário pela data UTC local com o mesmo algoritmo e avisa que está offline.
CORS liberado para o servidor de desenvolvimento do Vite; em produção o Spring pode servir o build do front.

## API — Fase B
Ver [13-online-e-multiplayer.md](13-online-e-multiplayer.md).
