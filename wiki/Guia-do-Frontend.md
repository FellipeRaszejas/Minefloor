# Guia do Frontend (`minefloor-frontend`)

Explica **a lógica e os conceitos** do frontend: como o jogo é organizado, por que está dividido assim e como as peças se conectam. Não é um guia de sintaxe.

> Veja também [Como as partes se ligam](Como-as-partes-se-ligam) (fluxos passo a passo) e [Conceitos de programação](Conceitos-de-programacao).

---

## 1. A ideia central: três camadas

```mermaid
flowchart TB
    UI["Telas e tabuleiro<br/>features/ e render/<br/>(React: desenham e capturam cliques)"]
    ST["Estado<br/>store/ (Zustand)<br/>(liga a tela ao motor)"]
    EN["Motor do jogo<br/>engine/<br/>(regras puras, sem React)"]
    PE["Persistência<br/>storage/ e progress/"]
    AP["Cliente da API<br/>api/"]
    UI --> ST
    ST --> EN
    ST --> PE
    ST --> AP
```

**A regra de ouro: o motor (`engine/`) não conhece React nem navegador.** Ele só tem regras do jogo. Consequências:

- dá para testar o jogo inteiro (59 testes) sem abrir tela nenhuma;
- a mesma lógica serve para o futuro modo hexagonal, 3D, multiplayer;
- bugs de regra (ex.: "o primeiro clique nunca explode") ficam em um lugar só.

A tela **pergunta** ao motor e **mostra** a resposta; nunca decide regra de jogo por conta própria.

---

## 2. Mapa das pastas (`src/`)

| Pasta | Assunto |
|---|---|
| `engine/` | Regras: PRNG, topologia, tabuleiro, partida, pontuação, resumo em emojis |
| `store/` | Estado compartilhado entre telas (partida atual, moedas, status da API) |
| `features/home/` | Tela inicial: Novo jogo, Desafio Diário, jogar por código, recordes |
| `features/game/` | Tela da partida: cabeçalho, cronômetro, resultado |
| `render/` | Como o tabuleiro é desenhado (DOM, animações, PNG) |
| `storage/` | Gravar no aparelho: preferências, partida salva, banco local |
| `progress/` | Lógica pura dos recordes (sem gravar nada) |
| `api/` | Falar com o backend (com plano B offline) |
| `i18n/` | Textos em português, inglês e espanhol |
| `hooks/`, `lib/` | Utilidades (detectar toque, formatar tempo) |

---

## 3. O motor (`engine/`)

### 3.1 Como o tabuleiro é guardado (`board.ts`)
Em vez de um objeto por célula (10 mil objetos num 100x100), o tabuleiro guarda **quatro listas de números** do mesmo tamanho: `mines`, `adjacent`, `state`, `flags`. A célula `i` é a posição `i` em cada lista.

São `Uint8Array` (listas de números de 0 a 255, bem compactas). Vantagem: **rápido e leve** em memória, importante para o limite de 50 ms. A função `cell(id)` monta a "visão" amigável (`{mines, adjacent, state}`) quando alguém precisa.

`state` usa números: `0` fechada, `1` aberta, `2` bandeira.

### 3.2 Topologia: o motor não sabe o formato do tabuleiro (`topology.ts`)
O motor só pergunta "quem são os **vizinhos** da célula X?". Quem responde é a topologia. Hoje só existe `SquareGrid` (8 vizinhos). Amanhã, `HexGrid` (6), `TriGrid` (até 12) e o cubo vão responder a mesma pergunta de outro jeito, **sem mexer no motor**. Isso é programar para uma **interface**, não para uma implementação.

### 3.3 Aleatoriedade reproduzível (`prng.ts`)
Idêntica ao backend (leia a seção 5 do [Guia do Backend](Guia-do-Backend)). `new Rng("semente")` produz sempre a mesma sequência. É o que permite: jogar o mapa de um amigo pelo código, o Desafio Diário igual para todos, e testar o motor com resultados previsíveis.

### 3.4 Gerando o mapa (`generate.ts`, `board.ts`)
Duas formas, conforme a situação (decisão D3):

| Situação | Quando as bombas nascem | Função |
|---|---|---|
| **Partida livre** | **Depois** do primeiro clique, fora da área do clique | `placeMines` (chamada dentro do `reveal`) |
| **Código / Diário** | **Antes**, a partir do código; uma célula inicial verde fica destacada | `generateSeeded` |

Por que são diferentes? No modo livre, esperar o clique garante que ele é seguro. Mas em mapas compartilhados, todos precisam do **mesmo** mapa; então o mapa existe antes e o jogo aponta uma célula inicial segura para todos.

### 3.5 A partida (`game.ts`): uma máquina de estados
`Game` é a classe principal. Tem um **status** que só anda assim:

```mermaid
stateDiagram-v2
    [*] --> ready
    ready --> playing: primeira ação
    playing --> won: todas as células seguras abertas
    playing --> lost: bomba aberta / bandeira errada no chording / tempo esgotado
    won --> [*]
    lost --> [*]
```

Qualquer método de ação (`reveal`, `toggleFlag`, `chord`) começa verificando "o jogo já acabou?" e, se sim, não faz nada. Isso evita estados impossíveis (ex.: abrir célula depois de perder).

**Ações e o que devolvem:** cada ação devolve um `ActionResult` (`opened`, `exploded`, `changed`): *o que mudou*. A tela usa isso para saber o que animar e se precisa se redesenhar.

**O tempo entra "de fora"** (`now` é passado como parâmetro). O motor nunca chama `Date.now()` ou `performance.now()` sozinho. Por quê? Para o teste poder dizer "agora são 3000 ms" e verificar o resultado com precisão, sem esperar de verdade. Conceito: **dependência explícita do tempo** (parecido com o `Clock` do backend).

### 3.6 Flood fill (abrir em cadeia)
Quando você abre uma célula de número 0, as vizinhas abrem; se alguma delas também for 0, o processo continua. A implementação usa uma **fila** (busca em largura, *BFS*):

1. coloca a célula clicada na fila (distância 0);
2. pega a próxima da fila, marca como aberta;
3. se for número 0, coloca as vizinhas fechadas na fila (distância +1);
4. repete até a fila acabar.

Por que **fila e laço** e não uma função que chama a si mesma (recursão)? Num mapa 100x100, a recursão poderia chegar a 10 mil chamadas empilhadas e **estourar a pilha**. O laço não tem esse limite. Ainda: guardar a **distância** de cada célula permite a animação em onda (célula mais longe abre mais tarde).

### 3.7 Chording
Clicar num número já aberto: se o número de bandeiras ao redor é **igual** ao número, abre todos os vizinhos fechados sem bandeira. Se alguma bandeira estava errada, uma bomba é aberta e você perde. O mesmo `flood` é reaproveitado.

### 3.8 Tempo do jogo
Dois modos de relógio no mesmo código:
- Clássico: `elapsed(now)` sobe;
- Contra o Tempo: `remaining(now)` desce; `tick(now)` vira derrota quando chega a zero.

`pause` / `resume` guardam o tempo acumulado, para o relógio não correr com a aba fechada.

### 3.9 Salvar e restaurar
`serialize()` transforma a partida num objeto simples (JSON): configuração, semente, posições das bombas, estado das células como texto de dígitos (`"0012..."`), tempo decorrido. `Game.deserialize()` faz o caminho inverso. Como o construtor é `private`, as únicas formas de criar um `Game` são as *fábricas* (`create`, `seeded`, `fromMines`, `deserialize`), cada uma com sentido claro.

### 3.10 Pontuação (`score.ts`) e resumo em emojis (`share.ts`)
Funções **puras**: mesma entrada, mesma saída, sem efeitos colaterais. Isso torna triviais de testar (ver [Jogando](Jogando) para a fórmula). O resumo em emojis reduz qualquer tabuleiro para no máximo 10x10 blocos.

---

## 4. Estado da aplicação (`store/`) com Zustand

**O problema:** o motor `Game` é um objeto **mutável** (ele muda por dentro). O React só redesenha quando percebe uma mudança de *valor*. Como avisar?

**A solução em `gameStore.ts`:** guardamos o `game` e um número `version`. Cada ação do jogador chama o motor e depois faz `version + 1`. Quem usa `version` é redesenhado. É uma troca consciente: mutar é muito mais rápido que copiar 10 mil células a cada clique.

**Zustand** é uma biblioteca pequena de estado. Um *store* é um objeto global com dados e funções; componentes "assinam" o store e se redesenham quando o que usam muda. É o padrão **observador** (publicar/assinar).

### Os três stores
| Store | O que guarda |
|---|---|
| `appStore` | Status do servidor (online/offline) e o diário do dia |
| `gameStore` | A partida atual, tela atual, modo de toque, o que acabou de abrir, resultado |
| `progressStore` | Moedas, tentativa do diário, e a função que registra o fim de uma partida |

### O padrão `act()` em `gameStore`
Todas as ações (cavar, bandeira) passam por um mesmo funil:
1. se não há partida ou ela acabou, ignora;
2. lembra se estava em `ready`;
3. chama o motor;
4. se algo mudou: atualiza `version`, **salva** a partida e, se acabou, **registra o resultado**.

Centralizar evita esquecer de salvar em algum caminho.

### Fila de gravações
`progressStore` grava no IndexedDB, que é **assíncrono**: as gravações levam um tempo e poderiam se atropelar (ex.: "marcar início do diário" e "registrar fim" quase ao mesmo tempo). A função `enqueue` encadeia as operações numa **fila de promessas**, garantindo ordem.

---

## 5. Desenhando o tabuleiro (`render/`)

### 5.1 Componentes e performance (`GameBoard.tsx`)
- Cada célula é um elemento HTML (`div`), decisão **D5**: o DOM é simples, acessível e estilizável.
- Cada célula é um componente `Cell` com `React.memo`: o React **só redesenha as células cujas propriedades mudaram**. Abrir uma célula não redesenha as outras 9.999.
- O próprio `GameBoard` também usa `memo`: o cronômetro redesenha a tela do jogo a cada 0,2 s, e sem isso o tabuleiro inteiro seria recalculado a cada tique.
- `useMemo` guarda a lista de "visões das células", recalculada só quando a partida muda.

### 5.2 Delegação de eventos: um ouvinte para todo o tabuleiro
Em vez de 10 mil `onClick` (um por célula), há **um só ouvinte** no contêiner. Cada célula traz seu número em `data-id`, e o ouvinte descobre qual célula foi atingida com `closest('[data-id]')`. Menos memória, menos trabalho para o React. Chama-se **event delegation**.

### 5.3 Mouse e toque no mesmo código (Pointer Events)
`pointerdown`/`pointerup` funcionam para mouse, dedo e caneta, e informam `pointerType`.

- **Mouse:** a ação ocorre ao soltar, na célula sob o mouse. Botão esquerdo/direito (ou invertidos pela preferência). Botão do meio = chording.
- **Toque:** ao tocar, inicia-se um **temporizador de 420 ms**. Se o dedo for solto antes, é toque curto (faz a ação do modo da barra). Se o tempo passar, é **toque longo** e faz a ação contrária. Se o dedo andar mais de 10 px, cancela (era rolagem do tabuleiro).

### 5.4 Animações com CSS, não com JavaScript
O efeito "onda" no flood fill é feito assim: o motor entrega a distância de cada célula; `timeline.ts` converte em atraso (`distância × 22 ms`, com teto de 650 ms); o componente coloca esse atraso numa **variável CSS** (`--d`); o CSS usa `animation-delay: var(--d)`. **O navegador anima, não o React** (mais fluido, e sem custo por quadro no JavaScript).

A **revelação lenta da derrota** (estilo Google) funciona igual: `lossTimeline` calcula quando cada bomba aparece (da mais próxima da explosão à mais longe) e depois as bandeiras erradas ganham o X. O banner de resultado só aparece depois do fim da sequência.

### 5.5 Tamanho das células
Um `ResizeObserver` mede a largura disponível e calcula o tamanho da célula (mínimo 22 px no computador, 32 px no toque, máximo 40 px). Se não couber, o tabuleiro rola. Constantes `GAP` e `BOARD_PADDING` precisam bater com o CSS.

### 5.6 Exportar PNG (`exportPng.ts`)
Desenha o tabuleiro final num `<canvas>` (uma "tela de pintura" em memória), usando as mesmas cores do tema (variáveis CSS), e converte em arquivo PNG. No celular abre o menu de compartilhar; no computador baixa o arquivo.

---

## 6. Telas (`features/`)

| Componente | Responsabilidade |
|---|---|
| `Home` | Monta a tela inicial: cabeçalho (moedas, status, idioma), Novo jogo, Desafio Diário, jogar por código |
| `NewGamePanel` | Formulário de configuração. O estado do formulário é **local** (só interessa a ele) e valida limites; no celular aplica o limite de células |
| `SeedPanel` | Colar código ou gerar um; valida com `parseSeedCode` antes de habilitar "Jogar" |
| `RecordsList` | Lê o histórico do formato escolhido e mostra o top 5 |
| `GameScreen` | Cabeçalho com bombas restantes, rosto, cronômetro. Cuida dos **efeitos colaterais**: intervalo do relógio, pausa ao esconder a aba, atalho **R** |
| `ResultBanner` | Pontos, moedas, recordes, compartilhar, salvar imagem |

**Efeitos (`useEffect`)** são o lugar de "coisas fora do React": ligar o intervalo de 200 ms, ouvir o teclado, ouvir a visibilidade da aba. Sempre devolvem uma função de **limpeza** (remover o ouvinte, parar o intervalo) para não vazar.

**Detectar toque (`useIsTouch`)** usa `useSyncExternalStore`: o jeito correto do React de "assinar" uma informação do navegador (aqui, a media query `pointer: coarse`) e se atualizar quando ela muda.

---

## 7. Persistência no aparelho (`storage/`, `progress/`)

| Arquivo | Guarda | Onde | Por quê lá |
|---|---|---|---|
| `prefs.ts` | idioma, botões invertidos, canhoto, última configuração | `localStorage` | pequeno e lido de forma síncrona ao abrir |
| `savegame.ts` | partida em andamento | `localStorage` | precisa gravar rápido, até ao fechar a aba |
| `db.ts` | histórico de partidas, moedas, tentativa do diário | `IndexedDB` | volume cresce; é um banco de verdade do navegador |

**Versionamento (`schemaVersion`)**: todo dado salvo carrega a versão do seu formato. Quando mudamos o formato (ex.: preferências foram da v1 para a v2), uma função de **migração** converte o dado antigo. Assim, quem já jogou não perde nada. O banco IndexedDB tem o mesmo conceito no `onupgradeneeded`.

**Degradação elegante:** se o IndexedDB estiver bloqueado (alguns modos privados), `db.ts` cai para memória e o jogo continua; só não guarda entre visitas.

**`progress/ranking.ts`** é lógica **pura** dos recordes (top 10, melhor tempo, "bateu o recorde?"), separada de `db.ts` que só grava. Separar *decidir* de *gravar* torna a regra testável sem banco.

### Regras de o quê conta (D17)
- Partida livre: conta para recorde e dá moeda.
- Mapa por código: não conta (repetível/decorável).
- Diário: só a **primeira tentativa do dia** conta; as outras são treino.

---

## 8. Falando com o backend (`api/client.ts`)

- `fetch` com **timeout de 3 s** (`AbortController`): se o servidor não responde rápido, desistimos.
- Se falhar, `fetchDaily` **calcula o diário localmente** com o mesmo algoritmo e marca `source: 'local'` para a tela avisar "modo offline".
- Em desenvolvimento, o Vite encaminha `/api/*` ao backend na porta 8080 (**proxy**), então o navegador acha que é tudo um só site (sem problemas de CORS).

Isso é **offline-first com degradação elegante**: o produto funciona sem o servidor, só com menos garantias (a data vem do relógio do aparelho).

---

## 9. Textos e idiomas (`i18n/`)

Nenhum texto fica "solto" no código. Tudo vem de `t('chave')` e dos arquivos `locales/pt-BR.json`, `en.json`, `es.json`. O idioma inicial vem do navegador e a escolha fica salva. Para adicionar um texto: crie a chave **nos três** arquivos.

---

## 10. Estilos e temas (`index.css`)

- **Tailwind CSS** para layout e espaçamento (classes direto no HTML).
- **Variáveis CSS** (`--mf-bg`, `--mf-cell-closed`, `--mf-n1`…) guardam todas as cores. Os componentes usam as variáveis, nunca cores fixas. **Trocar de tema = trocar o valor das variáveis** (é o que a Sprint 3 vai fazer).
- `prefers-reduced-motion`: quem pediu menos animação no sistema recebe animações reduzidas.

---

## 11. Testes do frontend

| Arquivo | O que cobre |
|---|---|
| `engine.test.ts` | PRNG e mapas idênticos aos do Java (fixtures), vizinhos, códigos de seed, primeiro clique seguro em 200 mapas, desempenho de geração |
| `game.test.ts` | Flood fill, bandeiras, chording, vitória/derrota, tempo, Contra o Tempo, salvar/restaurar, desempenho em 100x100 |
| `score.test.ts` | Pontuação, moedas, tipos de partida, resumo em emojis, recordes |

Rodar: `npm run test:frontend` na raiz. Todos são **testes de unidade** do motor, rápidos (cerca de meio segundo). Há também 2 testes ponta a ponta (Playwright) escritos, que precisam do navegador próprio instalado para rodar.

---

## 12. Receitas

**Novo texto na tela:** adicione a chave nos 3 arquivos de `locales/` e use `t('...')`.

**Novo modo de jogo (futuro):** (1) regra no motor, em `engine/`, com testes; (2) o `Game` expõe o que a tela precisa; (3) a tela só reflete. Nunca coloque a regra dentro de um componente React.

**Nova cor/tema:** é uma nova coleção de valores das variáveis `--mf-*` em `index.css`.

**Novo dado salvo:** crie/estenda o formato em `storage/`, aumente a `schemaVersion` e escreva a migração.

---

## 13. Limitações conhecidas (honestas)

- Os dados locais (moedas, recordes) podem ser editados pelo próprio jogador nas ferramentas do navegador. Aceito enquanto tudo é local; na Fase B o servidor passa a validar.
- O tabuleiro não tem virtualização ainda (Sprint 5): em 100x100 há 10 mil elementos na página. Funciona no computador (medido: ~16 ms por clique), e por isso o celular é limitado a 2.500 células.
- Ainda não há tela de pausa explícita: o relógio só pausa quando a aba fica oculta ou você volta ao menu.

---

# Atualização: Sprints 3 e 4 (temas, efeitos, som e atalhos)

Esta seção explica o que entrou nas Sprints 3 e 4. A estrutura continua a mesma: o motor não sabe nada disso; quem cuida de aparência e som está fora dele.

## 14. Preferências em estado reativo (`prefsStore.ts`)

Até a Sprint 2, cada tela lia as preferências do `localStorage` quando precisava. A partir da Sprint 3 existe **um** lugar com as preferências, `usePrefs`, que é um store do Zustand.

Quando o usuário muda algo (ex.: troca o tema), `update(patch)`:
1. grava no `localStorage` (`savePrefs`);
2. aplica os efeitos colaterais na função `apply`: põe o tema e o esquema de cores como atributos no `<html>` (`data-theme`, `data-scheme`) e envia os volumes ao motor de som;
3. avisa as telas que assinam o store, que se redesenham.

Por que atributos no `<html>`? Porque o CSS escolhe as cores pelo atributo (`[data-theme='neon'] { --mf-bg: ... }`). Assim **trocar de tema não passa por JavaScript nas células**: é o navegador que recalcula as cores. Esse é o motivo de o tema trocar sem recarregar a página.

## 15. Temas e cores (`index.css`)

Cada tema é um bloco de **variáveis CSS** (`--mf-bg`, `--mf-cell-closed`, `--mf-n1`...). São seis temas: Clássico, Neon, Glassmorphism, Pastel, Flat e Alto Contraste.

Alguns temas têm efeitos próprios, feitos só com CSS:

| Tema | Como é feito |
|---|---|
| Glassmorphism | `backdrop-filter: blur(...)` nos painéis: o fundo aparece desfocado atrás do cartão |
| Neon | contorno luminoso (`box-shadow`) nas células abertas |
| Flat | `box-shadow: none` em tudo |
| Alto contraste | contorno branco nas células fechadas e texto preto nos botões amarelos |

**Cores dos números** (`data-scheme`) sobrepõem as cores do tema. Como vêm depois no arquivo, ganham na disputa (ambos têm o mesmo "peso" de seletor, então a ordem decide).

## 16. Como um número vira tela (`NumberGlyph.tsx`, `domino.ts`)

Um número pode aparecer de três jeitos (preferência "Estilo dos números"):

- **Dígito:** o próprio número, como texto.
- **Dominó (modo daltônico):** pontos desenhados em SVG. Um número é dividido em *faces* de no máximo 6 pontos. Assim 24 (o máximo com bombas múltiplas) vira quatro faces. A função `dominoFaces(n)` faz essa divisão e é testada: a soma das faces é sempre igual ao número.
- **Padrões:** o número continua em texto e o fundo ganha uma textura (listras, pontos ou xadrez), escolhida por `n % 4`. O desenho é feito pelo CSS (`data-pat` na célula).

A cor do número vem de `var(--mf-n1)` até `var(--mf-n8)`. Acima de 8 bombas, usa a cor do 8.

**Skins** (`render/skins.ts`) são só dicionários de emoji: `FLAG_ICONS` e `BOMB_ICONS`. A preferência escolhe a chave; a célula mostra o símbolo.

## 17. Efeitos de partícula (`render/fx.ts`)

Explosão e confete são desenhados num `<canvas>` fixo sobre a página (classe `mf-fx`, com `pointer-events: none`, então não bloqueia cliques).

Como funciona:
1. a primeira partícula cria o canvas (`ensure`);
2. cada partícula tem posição, velocidade, cor e tempo de vida;
3. um laço `requestAnimationFrame` (`step`) move tudo a cada quadro, aplica gravidade e apaga as partículas que morreram;
4. quando não há mais partículas, o laço para. Assim não consome CPU quando parado.

Quem pede o efeito é `feedback.ts`. Se o usuário ativou "reduzir movimento" no sistema, `reducedMotion()` impede o efeito.

## 18. Som procedural (`audio/audio.ts`)

**Nenhum arquivo de áudio.** Cada som é gerado na hora:
- um **oscilador** (`OscillatorNode`) produz uma onda (quadrada, senoide, triângulo);
- um **envelope** (`GainNode` com rampas) faz o som subir rápido e cair devagar, para não estalar;
- a **explosão** é ruído branco, cortado por um filtro passa-baixa (`BiquadFilterNode`) e com decaimento.

Dois barramentos (`GainNode`) controlam o volume: um para efeitos e outro para música. O volume final é `controle × nível base`. Mudo zera os dois.

**Combo musical:** cada abertura dentro de 1,2 s sobe um degrau numa escala pentatônica. A função `comboFrequency(step)` converte o degrau em frequência; ela é pura e testada. Pentatônica foi escolhida porque qualquer combinação de notas dela soa bem.

**Música de fundo:** uma progressão de quatro acordes repetida a cada 2,4 s, em volume baixo. É um `setInterval` que agenda notas.

**Política de autoplay:** navegadores só deixam tocar som depois de um gesto do usuário. `App.tsx` escuta o primeiro clique ou tecla e chama `audio.unlock()`, que cria o contexto de áudio. Antes disso, os sons são ignorados em silêncio.

## 19. Atalhos e preferências de controle (`input/keys.ts`, `PreferencesPanel.tsx`)

Os atalhos são um mapa `ação → tecla`. Há cinco ações: reiniciar, ferramenta bandeira, Zen, silenciar e voltar ao menu.

- `actionForKey(tecla, mapa)` descobre a ação de uma tecla (sem diferenciar maiúscula).
- `findConflict` impede duas ações com a mesma tecla. Ao remapear, se a tecla já for de outra ação, a tela avisa em vez de sobrescrever.
- `isReserved` bloqueia teclas que o navegador usa (Tab, Enter, Shift...).

Na tela de preferências, "Alterar" entra no modo captura: um listener em fase de captura (`addEventListener(..., true)`) pega a próxima tecla antes de qualquer outro código.

## 20. Modo Zen, ferramenta bandeira e destaque de vizinhos

- **Ferramenta bandeira (F, ou botão):** no computador, inverte o botão do mouse. Com a ferramenta ativa, o esquerdo marca bandeira. O cursor muda: pá quando cava, bandeira quando marca (cursor em SVG, no CSS).
- **Modo Zen (Z):** esconde o cabeçalho e as dicas, deixando só o tabuleiro. Um botão discreto no canto sai do modo.
- **Destaque de vizinhos:** ao passar o mouse sobre um número aberto, as células vizinhas ganham um contorno. Isso é feito **direto no DOM** (`classList.add`), sem passar pelo React: são só 8 elementos, e fazer pelo React exigiria redesenhar o tabuleiro a cada movimento do mouse.

## 21. Fundo que acompanha o mouse (parallax)

`App.tsx` guarda a posição do mouse em duas variáveis CSS (`--mf-px`, `--mf-py`). Um pseudo-elemento de fundo (`body::before`) se desloca conforme essas variáveis. O efeito só liga com mouse de verdade (`hover: hover` e `pointer: fine`) e pode ser desligado nas preferências.

## 22. Vibração (`audio/haptics.ts`)

`navigator.vibrate` aceita um número (duração em ms) ou uma lista (vibra, pausa, vibra...). Bandeira: pulso curto. Explosão: padrão longo. No iPhone a API não existe, e a função simplesmente não faz nada.

## 23. Migração de preferências (`storage/prefs.ts`)

Esta é a parte mais importante para **não perder dados** de quem já usou o jogo.

`migratePrefs(dado)` é a única porta de entrada: qualquer coisa lida do `localStorage` passa por ela. Ela:
- aceita dado de qualquer versão, porque campos ausentes viram o padrão;
- troca valores inválidos pelo padrão (tema que não existe → Clássico);
- limita volumes entre 0 e 1;
- mescla atalhos salvos com os padrões: se só um atalho foi salvo, os outros continuam valendo;
- ignora ações desconhecidas.

A versão do formato (`schemaVersion`) subiu de 2 para 3. Quem tinha só as preferências da Sprint 2 continua com idioma, botões invertidos e última configuração, e ganha os valores novos automaticamente. Teste em `prefs.test.ts`.
