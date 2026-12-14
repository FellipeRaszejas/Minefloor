# 14 — Registro de decisões (ADR)

Formato: decisão, motivo, consequência. Status: ✅ aceita · 🟡 provisória (aguarda confirmação) · ❌ substituída.

## D1 — Backend em Java 21 + Spring Boot ✅ (2026-12-14)
- **Decisão:** Java 21 + Spring Boot, build Maven.
- **Motivo:** o dono do projeto não tem experiência com Node. (Alternativa considerada: Node/NestJS, que permitiria compartilhar o código do motor entre front e back.)
- **Consequência:** motor duplicado em TS e Java na Fase B, mantido em sincronia por vetores de teste JSON compartilhados e PRNG especificado. Ver [03-arquitetura.md](03-arquitetura.md).

## D1b — Frontend React + Vite + TS ✅
Escolha do projeto.

## D2 — Front e back juntos desde a Sprint 0, sem banco até a Sprint 11 ✅
- **Decisão:** monorepo com `minefloor-frontend` e `minefloor-backend`. A API nasce ligada ao front, sem estado nem banco (`/health`, `/time`, `/daily`).
- **Motivo:** concilia "sempre fazer back e front juntos" com "deixar sem banco o máximo possível".
- **Consequência:** front funciona offline se a API cair.

## D3 — Célula inicial fixa nos mapas compartilhados ✅
- **Decisão:** modo livre segue o RF03 (gera após o 1º clique). Seed, Diário e multiplayer geram antes e destacam uma célula inicial segura.
- **Motivo:** gerar após o clique faz cada jogador ter um mapa diferente com a mesma seed.

## D4 — Meta de 50 ms e No-Guess ✅
- **Decisão:** 50 ms valem para geração clássica e flood fill. No-Guess roda em Web Worker com animação "gerando mapa" e densidade máxima ~20%.

## D5 — Renderização em DOM + CSS ✅
- **Decisão:** células em DOM com `React.memo` e animações CSS (atraso por célula = efeito onda). Virtualização acima de ~2.500 células. Framer Motion só na interface.

## D6 — Regras de modos (definidas no planejamento, sem objeção) ✅
- Hardcore: chording desativado.
- Terremoto: célula volta a ficar fechada; jogador precisa lembrar o número.
- Zen: contador de avisos, sem pontuação.
- Fog / Lanterna / Destaque de vizinhos no celular: último toque como referência.
- Vibração: só Android (limitação do Safari no iPhone).
- R durante a animação de derrota: cancela na hora.

## D6b — Bombas Múltiplas mantido ✅
Estava no escopo original ("Modo Bombas Múltiplas: algumas células podem conter 2 ou 3 bombas, números chegando até 24"). Impacto: célula guarda quantidade de bombas; bandeira com contador; dominó daltônico até 24.

## D7 — Bibliotecas fora da stack original ✅
Recharts (gráficos), react-i18next (idiomas), Zustand (estado), Vitest + Playwright (testes), Three.js / React Three Fiber (Modo Cubo — aprovado).

## D8 — Itens "sociais" sem servidor antecipados ✅
84 (Wordle), 85 (PNG), 86 (editor via link), 82 (replay local) e 83 (Fantasma) saem da Fase B e entram na Fase A.

## D9 — Heatmap de partidas por dia 🟡
Opcional na Sprint 6 (Dashboard). Item marcado como "talvez descartado".

## D10 — Mapas gigantes removidos do celular ✅ (confirmada em 2026-12-14)
- **Decisão:** remover os mapas gigantes da versão mobile, pelo risco de travar com 10 mil células.
- No celular não há mapas 100x100; limite de **2.500 células**. Se travar em testes, **cortar pela metade (1.250 células)**.
- Animação por célula continua em CSS (nunca Framer Motion).

## D11 — PRNG e seed ✅
cyrb53 (hash da seed) + sfc32 (gerador), implementados igual em TS e Java. Código de seed carrega a configuração (ex.: `S16x16-D2-CL-ab3f9k`).

## D12 — Desafio Diário em UTC ✅
O "dia" é a data UTC, para ser o mesmo mapa no mundo todo no mesmo momento.

## D13 — npm workspaces no lugar de pnpm ✅ (2026-12-14)
- **Decisão:** usar npm (que já vem com o Node) com workspaces.
- **Motivo:** pnpm não estava instalado na máquina; npm evita uma ferramenta a mais e não muda nada no produto.

## D14 — Versões do backend ✅ (2026-12-14)
- Spring Boot **4.2.0** (estável mais recente no início da Sprint 0), código compilado para **Java 21**.
- Maven via **Maven Wrapper** (`mvnw` / `mvnw.cmd`): não precisa instalar o Maven, o wrapper baixa sozinho.
- A máquina de desenvolvimento tem JDK 25, que compila para Java 21 sem problema.

## D16 — Detalhes de controle (Sprint 1) ✅ (2026-12-14)
- **Toque longo faz o contrário do modo da barra:** no modo Cavar, segurar marca bandeira; no modo Bandeira, segurar cava. Padrão comum em campo minado no celular.
- **Chording:** clique (abrir) num número aberto; botão do meio do mouse também faz chording; no modo Bandeira, tocar num número aberto também faz chording.
- **Mouse:** a ação acontece ao **soltar** o botão, na célula onde o mouse está (como no clássico).
- **Bandeira antes do primeiro clique** não é permitida no modo livre (o mapa ainda não existe).
- **Vitória** marca bandeira em todas as bombas automaticamente.
- **Salvamento automático** só guarda partidas iniciadas (pelo menos um clique) e não terminadas. Ao reabrir, a tela inicial mostra "Continuar partida". O cronômetro pausa quando a aba fica oculta.
- **Tamanho da célula:** se ajusta à largura da tela, entre 22 px (desktop) / 32 px (toque) e 40 px; se não couber, o tabuleiro rola.

## D17 — O que conta para recordes e moedas (Sprint 2) ✅ (2026-12-14)
- **Partida livre** (aleatória): conta para recordes e dá moedas.
- **Mapa por código (seed):** não conta e não dá moedas — o mesmo mapa pode ser repetido e decorado.
- **Desafio Diário:** só a **primeira tentativa do dia** conta (recorde, moedas e o resultado do dia). A tentativa começa no primeiro clique; as seguintes são **treino**. Primeira vitória do dia: **+25 moedas de bônus**.
- **R / Jogar de novo:** partida livre gera mapa novo; código e diário repetem o mesmo mapa.
- Limitação aceita na Fase A: abandonar a tentativa do diário antes de terminar também gasta a tentativa (o jogo salva e "Continuar partida" a retoma).

## D18 — Fórmula de pontuação e moedas ✅ (2026-12-14)
- `base = células reveladas × 10 × (1 | 1,5 | 2 | 3 por dificuldade)`
- `bônus = 1 + max(0, (tempoRef − tempo) / tempoRef)` só na vitória; `tempoRef` = limite do Contra o Tempo para o mesmo mapa. Assim a mesma fórmula serve aos dois modos (no Contra o Tempo vira "1 + tempo restante / limite").
- `total = round(base × bônus)`; na derrota, só a base.
- Moedas: vitória = `max(1, round(total / 100))`; derrota = 0. Ex.: 9x9 Fácil rápido ≈ 14 moedas; 16x16 Médio rápido ≈ 64.
- Valores iniciais, a calibrar em playtest junto com os preços da loja (Sprint 6).

## D19 — Nomes das pastas e pacote Java ✅ (2026-12-14)
- **Decisão:** `apps/web` → `minefloor-frontend`, `apps/api` → `minefloor-backend`; o pacote Java passou de `com.minefloor.api` para `com.minefloor` e a classe principal para `MinefloorApplication`. Os scripts viraram `dev:frontend`, `dev:backend`, `test:frontend`, `test:backend`.
- **Motivo:** nomes com o nome do projeto, em vez de "api"/"web". As rotas HTTP continuam em `/api/...` (é o caminho da URL, não o nome da pasta).

## D20 — Documentação do código acompanha cada sprint ✅ (2026-12-14)
- **Decisão:** a pasta `wiki/` mantém guias que explicam a **lógica e os conceitos** do código (não linha por linha nem sintaxe): Guia do Frontend, Guia do Backend, Como as partes se ligam, Conceitos de programação, Segurança e desempenho. **Toda sprint atualiza esses guias** junto com o código.
- **Motivo:** o dono do projeto testa como usuário e não lê o código; precisa entender o que existe, como se liga e quais riscos há.
- A `wiki/` é a fonte única; o README ensina a publicá-la na wiki do GitHub.

## D15 — Mapa do Desafio Diário ✅ (2026-12-14)
- Configuração fixa por enquanto: **16x16, Médio, Clássico**.
- Código do dia: `S16x16-D2-CL-dAAAAMMDD` (ex.: `S16x16-D2-CL-d20261214`).
- A célula inicial segura é sorteada pela própria seed; ela e as vizinhas nunca têm bomba.

## D22 — Som com a Web Audio API nativa (Sprint 4) ✅ (2026-12-14)
- **Decisão:** sons e música são gerados pela API nativa do navegador, sem Tone.js.
- **Motivo:** o jogo só precisa de tons simples e ruído. Uma biblioteca a mais aumentaria o código a manter e não traria ganho real.
- **Consequência:** a música é uma progressão simples repetida. Se no futuro for preciso música mais elaborada, a biblioteca pode entrar ali.

## D23 — Partículas em canvas próprio (Sprint 3) ✅ (2026-12-14)
- **Decisão:** explosão e confete são feitos num canvas com código próprio (`render/fx.ts`), sem a biblioteca canvas-confetti.
- **Motivo:** o efeito é simples e a biblioteca traria dependência sem necessidade.

## D24 — Modo daltônico: dominó até 24 (Sprint 3) ✅ (2026-12-14)
- **Decisão:** cada número vira faces de dominó de até 6 pontos. 24 pontos = quatro faces. Alternativa: padrões de fundo (textura por `n % 4`).
- **Motivo:** o requisito pede cobrir até 24 e precisa ser legível sem depender da cor.

## D25 — Skins liberadas até a loja existir (Sprint 3) ✅ (2026-12-14)
- **Decisão:** temas, cores, bandeiras e bombas estão todos liberados na Sprint 3 e 4. A cobrança com moedas entra na Sprint 6.
- **Motivo:** o jogo precisa das opções para ser testado; a loja depende de preços que ainda não foram calibrados.

## D26 — Atalhos e preferências em um só lugar (Sprint 4) ✅ (2026-12-14)
- **Decisão:** preferências de aparência, som, controles e atalhos ficam numa só tela e num só store (`prefsStore`). Controles que estavam no "Novo jogo" foram movidos para lá.
- **Motivo:** evitar duas fontes de verdade para o mesmo dado.

## D27 — Zoom com Ctrl + roda, e não só com a roda (Sprint 5) ✅ (2026-12-14)
- **Decisão:** a roda sozinha continua rolando a página; o zoom pela roda exige Ctrl (padrão de mapas), além dos botões e da pinça.
- **Motivo:** no requisito, a roda faz zoom. Como o mapa precisa rolar com a roda, usar a roda sozinha para zoom impediria a rolagem. Esta é uma pequena mudança em relação ao planejado.

## D28 — Gráficos em SVG próprio, sem Recharts (Sprint 6) ✅ (2026-12-14)
- **Decisão:** os gráficos do painel são SVG e CSS feitos no projeto, e não com a biblioteca Recharts prevista na stack.
- **Motivo:** são só três gráficos simples. A biblioteca acrescentaria muito código para pouco ganho. Se os gráficos crescerem, a decisão pode ser revista.

## D29 — Efeitos continuam gratuitos; a cobrança fica em temas, paleta e skins (Sprint 6) ✅ (2026-12-14)
- **Decisão:** partículas, confete, parallax e a onda continuam gratuitos (já estavam desde a Sprint 3). A loja vende temas (Natureza, Espaço, Terminal hacker), a paleta personalizada, bandeiras e bombas extras.
- **Motivo:** o kb/07 listava os efeitos como compráveis, mas eles já tinham sido entregues e validados como gratuitos. Trocar isso agora seria uma regressão sem ganho. Muda a decisão D25 e fecha a pendência P6.
