# Como as partes se ligam

Esta página segue **o caminho de uma ação de ponta a ponta**, mostrando quais arquivos entram em cada passo. Use-a para descobrir "onde eu mexo para mudar X".

Os nomes entre `crases` são arquivos ou funções reais do projeto. Para a explicação de cada peça, veja o [Guia do Frontend](Guia-do-Frontend) e o [Guia do Backend](Guia-do-Backend).

---

## 1. Abrir o jogo

```mermaid
sequenceDiagram
    participant N as Navegador
    participant M as main.tsx / App.tsx
    participant H as Home
    participant AS as appStore
    participant C as api/client.ts
    participant B as Backend (Spring)
    participant PS as progressStore
    participant DB as IndexedDB

    N->>M: carrega a página
    M->>H: mostra a tela inicial
    H->>AS: bootstrap()
    AS->>C: fetchHealth() e fetchDaily() em paralelo
    C->>B: GET /api/health  e  GET /api/daily
    alt servidor respondeu
        B-->>C: UP + {date, seedCode, config}
        C-->>AS: online, source="server"
    else sem resposta em 3 s
        C-->>AS: offline, diário calculado no aparelho (source="local")
    end
    H->>PS: load(data do diário)
    PS->>DB: lê moedas e a tentativa de hoje
```

**Pontos para guardar**
- As duas perguntas à API acontecem **ao mesmo tempo** (`Promise.all`), não uma depois da outra.
- Se o servidor falhar, o jogo continua: o front calcula o diário com `dailySeedCode(data)`, a mesma regra do Java.

---

## 2. Clicar numa célula

```mermaid
sequenceDiagram
    participant U as Jogador
    participant GB as GameBoard (render/)
    participant GS as gameStore
    participant G as Game (engine/game.ts)
    participant SV as savegame (localStorage)
    participant R as React

    U->>GB: pointerdown + pointerup na célula
    GB->>GB: decide a ação (mouse esq/dir, toque curto/longo, modo da barra)
    GB->>GS: dig(id) ou flag(id)
    GS->>G: reveal(id, now) / toggleFlag / chord
    G-->>GS: {opened:[{cell,dist}], exploded, changed}
    GS->>GS: version+1, guarda "lastOpened" (distâncias)
    GS->>SV: writeSave(game)
    GS->>R: avisa quem assina o store
    R->>GB: redesenha só as células que mudaram
    Note over GB: CSS anima cada célula com atraso = distância (onda)
```

**Pontos para guardar**
- O componente **não decide regra**; ele só traduz o gesto em "cavar" ou "marcar".
- O motor devolve **o que mudou**, e a tela anima isso.
- A cada ação, a partida é salva. Se a aba fechar agora, nada se perde.

**Quer mudar...?**
| Quero mudar | Arquivo |
|---|---|
| uma regra (ex.: o que o chording faz) | `engine/game.ts` |
| um gesto (ex.: tempo do toque longo) | `render/GameBoard.tsx` (constante `LONG_PRESS_MS`) |
| a animação da onda | `render/timeline.ts` e `index.css` |

---

## 3. A partida termina

```mermaid
sequenceDiagram
    participant GS as gameStore
    participant G as Game
    participant Q as fila de gravações
    participant PS as progressStore
    participant SC as score.ts / ranking.ts
    participant DB as IndexedDB
    participant GS2 as tela (ResultBanner)

    GS->>G: (ação final) status = won / lost
    GS->>GS: apaga o save (partida acabou)
    GS->>Q: enqueue(recordFinished(game))
    Q->>PS: recordFinished(game)
    PS->>PS: define se é treino (código ou diário repetido)
    PS->>SC: computeScore, coinsFor
    PS->>DB: lê resultados anteriores do mesmo formato
    PS->>SC: recordFlags(anteriores, novo)  → bateu recorde?
    PS->>DB: grava o resultado, atualiza moedas, registra o diário
    PS-->>GS: resumo {pontos, moedas, recordes}
    GS->>GS2: mostra o resultado
```

**Pontos para guardar**
- Quem **calcula** (`score.ts`, `ranking.ts`) é separado de quem **grava** (`db.ts`). Dá para testar a conta sem banco.
- O resultado só é mostrado se você ainda está nessa partida (evita mostrar resultado velho se você já reiniciou).
- Na derrota, o resultado aparece só **depois** da animação lenta dos erros.

---

## 4. Desafio Diário

```mermaid
flowchart LR
    A["Backend<br/>DailyController<br/>data UTC → código"] -->|"GET /api/daily"| B["api/client.ts"]
    B --> C["Home<br/>botão do diário"]
    C -->|"playCode(código, data)"| D["gameStore<br/>cria Game.seeded"]
    D --> E["Game: mapa já gerado<br/>célula inicial verde"]
    E -->|"1º clique"| F["progressStore.markDailyStarted<br/>(a tentativa que conta)"]
    E -->|"fim"| G["recordFinished<br/>conta só se for a 1ª tentativa"]
```

- O **código do dia** é `S16x16-D2-CL-d` + `AAAAMMDD`. Mesmo código ⇒ mesmo mapa para todos (ver seção 6).
- Cada tentativa recebe um `attemptId`. Só a que está registrada como "a do dia" conta; as outras são treino.

---

## 5. Fechar a aba e voltar

```mermaid
flowchart TD
    A["Aba fica oculta<br/>ou página fecha"] --> B["visibilitychange / pagehide"]
    B --> C["gameStore.pause()<br/>pausa o relógio e grava"]
    C --> D[("localStorage mf:save")]
    E["Você reabre o jogo"] --> F["gameStore lê o save<br/>hasSave = true"]
    F --> G["Home mostra 'Continuar partida'"]
    G --> H["Game.deserialize + resume"]
    D --> F
```

O relógio **não corre** com a aba fechada: ao salvar, o tempo decorrido é guardado e só volta a contar quando você retoma.

---

## 6. O mesmo mapa em TypeScript e em Java (o "contrato")

```mermaid
flowchart TB
    FX[("shared/fixtures/*.json<br/>sementes → bombas esperadas")]
    TS["minefloor-frontend<br/>engine.test.ts"]
    JV["minefloor-backend<br/>SharedFixturesTest"]
    GEN["npm run fixtures<br/>(gera os arquivos a partir do TS)"]
    GEN --> FX
    FX --> TS
    FX --> JV
```

Existem **duas implementações** do gerador de mapas (TypeScript e Java). Nada impede que, por engano, elas passem a gerar mapas diferentes. A proteção são os arquivos em `shared/fixtures/`: ambos os lados testam contra **os mesmos números esperados**. Se alguém alterar um lado, o teste do outro quebra.

Regra de ouro: **se mudar o algoritmo de geração, mude os dois lados, regenere os fixtures e rode os dois conjuntos de testes** (`npm test`).

---

## 7. Onde cada dado mora

| Dado | Onde | Quem lê/escreve |
|---|---|---|
| Partida em andamento | `localStorage` chave `mf:save` | `storage/savegame.ts` |
| Preferências | `localStorage` chave `mf:prefs` | `storage/prefs.ts` |
| Histórico de partidas | IndexedDB, tabela `results` | `storage/db.ts` via `progressStore` |
| Moedas e tentativa do diário | IndexedDB, tabela `kv` | `storage/db.ts` via `progressStore` |
| Data/código do diário | Backend (ou cálculo local se offline) | `api/client.ts` |
| Mapa, tempo, estado da partida | Memória (objeto `Game`) | `engine/game.ts` |

Nada disso vai para um banco de dados externo na Fase A.

---

## 8. Escolher um tema (Sprints 3 e 4)

```mermaid
sequenceDiagram
    participant U as Jogador
    participant PP as PreferencesPanel
    participant PS as prefsStore
    participant ST as storage/prefs
    participant H as <html> data-theme
    participant CSS as index.css
    participant GB as GameBoard

    U->>PP: escolhe "Neon"
    PP->>PS: update({ theme: 'neon' })
    PS->>ST: savePrefs (grava no localStorage)
    PS->>H: apply(): data-theme="neon"
    H->>CSS: [data-theme='neon'] vale, variáveis trocam
    PS-->>GB: quem assina redesenha (skin/estilo)
    Note over CSS,GB: as células não recebem cor nova via JavaScript:<br/>o navegador recalcula as variáveis
```

**Pontos para guardar:** a preferência é a fonte única; o `<html>` é só o efeito colateral; as cores moram no CSS.

## 9. Clicar numa célula agora também faz som, vibra e solta partículas

```mermaid
sequenceDiagram
    participant GB as GameBoard
    participant GS as gameStore.act
    participant G as Game (motor)
    participant FB as feedback.ts
    participant AU as audio.ts
    participant FX as fx.ts (canvas)
    participant VB as haptics.ts

    GB->>GS: dig(id)
    GS->>G: reveal(id, agora)
    G-->>GS: { changed, opened, exploded }
    GS->>FB: onOpened(quantas, explodiu?)
    alt explodiu
        FB->>AU: explode() (ruído + pulso grave)
        FB->>VB: vibrate([200,100,300])
        FB->>FX: burst(centro da bomba, cores de fogo)
    else abriu várias
        FB->>AU: cascade(n) (sobe o combo)
    else abriu uma
        FB->>AU: click()
    end
```

**Pontos para guardar**
- O motor **não sabe** que existe som. Quem decide o efeito é `feedback.ts`, depois que o motor responde.
- Por isso dá para testar as regras sem áudio, e trocar o som sem mexer nas regras.
- Primeiro clique do jogador libera o som (política do navegador); antes disso, a chamada é ignorada.

## 10. Atalho de teclado remapeado

Pressionar **R** (ou a tecla que você escolheu) passa por: `GameScreen` (escuta `keydown`) → `actionForKey` (procura a ação na preferência) → ação correspondente (`restart`, `toggleTool`, `toggleZen`, `goHome` ou o mudo em `usePrefs`). A tela de preferências usa o caminho inverso para gravar: captura a tecla, checa conflito e salva.

---

## 11. Mapa grande: rolar e ver só as linhas visíveis (Sprint 5)

```mermaid
sequenceDiagram
    participant U as Jogador
    participant SC as scroller (div com overflow)
    participant GB as GameBoard
    participant VR as viewport.ts
    participant MM as MiniMap

    U->>SC: rola a página
    SC->>GB: evento "scroll"
    GB->>GB: setScroll(posição nova, se mudou)
    GB->>VR: visibleRange(posição, altura, linha, total, folga)
    VR-->>GB: primeira e última linha
    GB->>GB: monta só essas linhas; espaçadores no resto
    GB->>MM: view (onde está a área visível)
    MM->>MM: desenha o retângulo azul
```

**Pontos para guardar:** o tabuleiro não sabe o tamanho que tem na tela; ele pergunta à função pura quais linhas mostrar. A barra de rolagem continua do tamanho total graças aos espaçadores.

## 12. Comprar e equipar um tema (Sprint 6)

```mermaid
sequenceDiagram
    participant U as Jogador
    participant SH as Shop.tsx
    participant PS as progressStore
    participant DB as IndexedDB
    participant PF as prefsStore
    participant H as <html>

    U->>SH: toca em "🪙 300" no tema Natureza
    SH->>PS: buy('theme:nature')
    PS->>PS: tem moedas? ainda não é dono?
    PS->>DB: grava owned e coins (novo saldo)
    PS-->>SH: ok
    U->>SH: toca em "Equipar"
    SH->>PF: update({ theme: 'nature' })
    PF->>H: data-theme="nature"
    PF-->>SH: a tela redesenha
```

**Pontos para guardar:** "comprado" e "equipado" são coisas diferentes. A compra vai para o banco; o equipar vai para as preferências.

## 13. Fim de partida: conquistas e selos

```mermaid
flowchart LR
    A["Partida termina"] --> B["recordFinished"]
    B --> C["grava o resultado no histórico"]
    C --> D["lê o histórico completo"]
    D --> E["newlyUnlocked: regras puras"]
    E --> F{"alguma nova?"}
    F -- sim --> G["grava em achievements"]
    G --> H["ResultBanner mostra os selos"]
    F -- não --> H
```

**Pontos para guardar:** as regras de conquista não sabem nada de tela nem de banco. Recebem a partida e o histórico, e respondem sim ou não. Por isso cada regra tem teste.
