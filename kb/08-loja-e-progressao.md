# 08 — Loja, moedas, conquistas e estatísticas

## Moedas
- Moeda **somente do jogo**. Não existe compra com dinheiro real.
- Ganha-se moedas ao **vencer** partidas. Proposta inicial: `moedas = round(pontuação final / 100)`, com bônus para Desafio Diário e conquistas.
- Fase A: saldo salvo localmente. Fase B: migrado para a conta do jogador (ver [13-online-e-multiplayer.md](13-online-e-multiplayer.md)).
- Modo Zen não rende moedas (não tem pontuação).

## Loja
Itens compráveis (lista completa em [07-temas-e-visual.md](07-temas-e-visual.md)):
- Temas: Natureza/Jardim, Espacial, Terminal Hacker.
- Customizador de Paleta RGB.
- Skins de bandeira e de bomba.
- Efeitos: onda, partículas de explosão, confete, parallax, cursor personalizado.

Preços: a definir ([16-pendencias.md](16-pendencias.md)).

## Conquistas (exemplos iniciais)
| Conquista | Condição |
|---|---|
| Sem bandeiras | Vencer sem usar bandeiras |
| Relâmpago | Vencer em menos de 10 segundos |
| Azar total | Explodir no segundo clique |
| Diário em dia | Completar o Desafio Diário 7 dias seguidos |
| Mestre do chording | Abrir X células por chording numa partida |
| Explorador | Vencer em todas as geometrias |

A lista será ampliada na Sprint 6. Conquistas podem liberar **títulos** usados no perfil (Fase B).

## Dashboard de estatísticas
- Evolução do tempo médio (gráfico de linha).
- Taxa de vitória por dificuldade.
- Total de cliques e cliques por segundo (CPS).
- Partidas por modo.
- **Heatmap de partidas por dia:** opcional (usa só o histórico local; entra se sobrar espaço na Sprint 6).
- Biblioteca: Recharts.
