# 07 — Temas e visual

## Como os temas funcionam
- Atributo `data-theme` na raiz + variáveis CSS (fundo, célula fechada, célula aberta, borda, cores 1–8, destaque, bomba, bandeira).
- Tailwind consome as variáveis → troca em tempo real, sem recarregar.
- O Customizador RGB grava valores nas mesmas variáveis.

## Temas gratuitos
| Tema | Descrição |
|---|---|
| Clássico Retrô | Cinza/azul tradicional, bordas em relevo |
| Dark / Neon | Alto contraste para jogar à noite, brilho nos números |
| Glassmorphism | Cartões translúcidos com `backdrop-filter: blur`, bordas arredondadas, sombras suaves |
| Pastel Harmonioso | Cores pastel claras e harmônicas |
| Minimalista Flat | Pastéis suaves sem bordas pesadas, estilo moderno |
| Alto Contraste | Paleta dedicada para daltonismo e baixa visão |

> Glassmorphism com `backdrop-filter` em milhares de células é caro: o desfoque fica nos painéis e no contêiner do tabuleiro, não em cada célula.

## Temas compráveis (moeda do jogo)
| Tema | Bomba → | Bandeira → |
|---|---|---|
| Natureza / Jardim | toupeira / colmeia | flor |
| Espacial | asteroide / buraco negro | satélite |
| Terminal Hacker | visual monocromático verde ou âmbar, fonte monospace | — |

## Skins (compráveis)
- **Bandeiras:** clássica, caveira, placa de perigo, estrela, pin de mapa, alvo, alerta.
- **Bombas:** mina naval, dinamite, bomba relógio, cubo verde pixelado (visual próprio, sem usar personagem de outro jogo), meteoro.
- **Cores dos números:** esquemas prontos + Customizador de Paleta RGB (fundo, fechada, aberta, cada número de 1 a 8).

## Animações e efeitos
| Efeito | Implementação | Gratuito/comprável |
|---|---|---|
| Abrir célula | CSS | gratuito |
| Fincar bandeira | CSS (queda + leve quique) | gratuito |
| Tremor de tela na explosão | CSS no contêiner | gratuito |
| Onda (Ripple) no flood fill | CSS com atraso = distância do clique | comprável |
| Partículas de explosão em cadeia | canvas sobreposto | comprável |
| Confete na vitória | canvas-confetti | comprável |
| Revelação lenta dos erros na derrota | sequência temporizada (estilo Google) | gratuito |
| Parallax no fundo | movimento leve conforme o mouse (desktop) | comprável |
| Cursor personalizado | pá para cavar, bandeira para marcar (desktop) | comprável |

> Qual efeito é gratuito e qual é comprável é proposta; ver [16-pendencias.md](16-pendencias.md).

## Interface
- **Zen UI / Tela cheia:** esconde menus, cabeçalho e rodapé; só o tabuleiro centralizado.
- **Destaque de vizinhos (hover):** contorno sutil nas células adjacentes ao passar sobre um número. No celular: ao tocar e segurar um número.
- **Zoom suave:** roda do mouse (desktop), pinça (celular).
- **Minimapa:** visão geral de mapas grandes no canto (desktop).
- `prefers-reduced-motion` reduz todos os efeitos.
