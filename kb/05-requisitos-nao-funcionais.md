# 05 — Requisitos não funcionais (RNF01–RNF04)

## RNF01 — Interface moderna e micro-interações
- Design limpo com Tailwind + variáveis CSS.
- Animações: abrir célula, fincar bandeira, tremer a tela na explosão, confete na vitória.
- **Regra de implementação:** células animam só com CSS. Framer Motion só na interface (menus, modais, loja). (Decisão D5.)
- Respeitar `prefers-reduced-motion`: reduz ou desliga animações.

## RNF02 — Responsividade
- Tabuleiro se adapta a desktop e celular.
- Desktop: scroll suave e zoom (roda do mouse) para mapas grandes, minimapa.
- Celular: pinça para zoom e arrastar; limites próprios de tamanho (ver [11-mobile.md](11-mobile.md)).
- Layout nunca quebra: o tabuleiro fica num contêiner com rolagem própria.

## RNF03 — Desempenho
| Operação | Meta | Escopo |
|---|---|---|
| Geração clássica | < 50 ms | até 50x50 (meta também perseguida em 100x100) |
| Flood fill | < 50 ms | até 50x50 |
| Geração No-Guess | **fora** da meta de 50 ms | roda num **Web Worker**, com animação "gerando mapa" |
| Renderização | 60 fps em interação | virtualização acima de ~2.500 células (desktop) |

Benchmark automatizado no CI (Vitest bench) desde a Sprint 1. (Decisão D4.)

## RNF04 — Feedback sonoro opcional
Sons sutis para clique, bandeira, abertura em cadeia, vitória e explosão. Botão de mute sempre acessível. Detalhes em [09-audio-e-haptica.md](09-audio-e-haptica.md).

## Outros (adotados)
- **Offline:** o jogo funciona sem API na Fase A (ver [03-arquitetura.md](03-arquitetura.md)).
- **Acessibilidade:** ver [10-controles-e-acessibilidade.md](10-controles-e-acessibilidade.md).
- **Qualidade:** motor com cobertura alta de testes unitários; fluxos principais com Playwright.
