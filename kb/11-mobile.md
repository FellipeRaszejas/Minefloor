# 11 — Mobile

O jogo precisa ser **muito bom no celular**. Regras específicas:

## Controles
- **Barra flutuante inferior:** alterna "Modo Cavar" / "Modo Bandeira" com um toque, sem segurar o dedo.
- **Toque longo:** também finca bandeira (atalho alternativo).
- **Modo Canhoto:** espelha a posição dos botões de ação.
- Áreas de toque com no mínimo ~40 px; o zoom compensa células pequenas.
- Pinça para zoom e arrastar para mover o tabuleiro.

## Limites e recursos removidos no celular
| Item | Decisão |
|---|---|
| Mapas gigantes (100x100, ~10 mil células) | **Removido no celular** (decisão confirmada). Tamanho máximo **2.500 células** (ex.: 50x50). **Se travar em testes, cortar pela metade: 1.250 células** (ex.: 35x35) |
| Virtualização e minimapa | Só desktop (com o limite acima, o celular não precisa) |
| Parallax e cursor personalizado | Só desktop (não há mouse) |

> Confirmado em 2026-12-14: sem mapas gigantes no celular, limite de 2.500 células, com corte para 1.250 se houver travamento. Ver [14-decisoes.md](14-decisoes.md) — D10.

## Modos que dependem do cursor
Fog of War, Lanterna e Destaque de Vizinhos usam o **último toque** como referência.

## Vibração
Funciona no Android; no iPhone o navegador não suporta (ver [09-audio-e-haptica.md](09-audio-e-haptica.md)).

## Layout
- Orientação retrato e paisagem.
- Cabeçalho compacto (bombas restantes, tempo, reinício).
- O tabuleiro nunca empurra a barra de ações para fora da tela.
- Testes em Playwright com viewport de celular.
