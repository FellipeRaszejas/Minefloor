# 01 — Visão geral

## Produto
Campo Minado web moderno, responsivo (desktop e celular), com muitos modos de jogo, temas visuais,
loja com moeda do jogo (sem dinheiro real), conquistas, estatísticas e, por último, recursos online
(ranking global, multiplayer em tempo real).

## Princípios
1. **Sem banco enquanto der.** Tudo que pode rodar só no navegador vem antes. Banco de dados entra apenas na fase online.
2. **Front e back nascem juntos.** Toda entrega inclui o frontend e o backend já ligados por API (quando houver API para aquela entrega). Ver [14-decisoes.md](14-decisoes.md) — D2.
3. **Motor independente de geometria.** O motor do jogo não sabe se a célula é quadrada, hexagonal, triangular ou face de cubo. Ver [03-arquitetura.md](03-arquitetura.md).
4. **Mobile é cidadão de primeira classe.** Controles próprios, sem depender de hover ou botão direito. Ver [11-mobile.md](11-mobile.md).
5. **Multi-idioma desde a primeira tela** (PT, EN, ES).

## Fases
- **Fase A — Sem banco (Sprints 0 a 10):** jogo completo local. A API Java existe e está ligada ao front, mas não tem estado nem banco.
- **Fase B — Online (Sprints 11 a 13):** PostgreSQL, Redis, autenticação, rankings globais e multiplayer.

Detalhe em [15-sprints.md](15-sprints.md).
