# 10 — Controles e acessibilidade

## Mouse (desktop)
| Ação | Padrão | Com "Inversão de botões" |
|---|---|---|
| Abrir célula | botão esquerdo | botão direito |
| Bandeira | botão direito | botão esquerdo |
| Chording | clique no número aberto | clique no número aberto |

O menu de contexto do navegador é bloqueado sobre o tabuleiro.

## Teclado e atalhos
| Ação | Tecla padrão |
|---|---|
| Reiniciar com mesma configuração | **R** |
| Mover seleção | setas |
| Abrir célula selecionada | Espaço / Enter |
| Bandeira na selecionada | F |
| Mute | M |
| Zen UI (tela cheia) | Z |
| Pausar / menu | Esc |

- **Atalhos personalizáveis:** tela para remapear; detecta conflito entre teclas; botão "restaurar padrão".
- O jogo é jogável só pelo teclado.

## Acessibilidade visual
- **Símbolos daltônicos estilo dominó:** pontos/barras substituindo ou acompanhando os números. Precisa cobrir até 24 (Bombas Múltiplas).
- **Padrões geométricos nos números:** formas ou texturas sutis para não depender só da cor.
- **Tema Alto Contraste** (ver [07-temas-e-visual.md](07-temas-e-visual.md)).
- `prefers-reduced-motion` respeitado.
- Leitores de tela: tabuleiro com `role="grid"` e rótulos por célula ("linha 3, coluna 5, número 2").

## Idiomas (i18n)
- Português (padrão), Inglês e Espanhol, com troca rápida.
- Desde a Sprint 0: nenhum texto fixo no código; tudo passa pelo react-i18next.
- Idioma inicial pelo navegador; escolha do usuário salva localmente.
