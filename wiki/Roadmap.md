# Roadmap

O projeto avança por **sprints**. Cada uma entrega frontend e backend juntos, já ligados. Banco de dados só aparece na Fase B.

## Fase A: sem banco de dados

| Sprint | Tema | Estado |
|---|---|---|
| 0 | **Fundação:** monorepo, motor com PRNG em TS e Java, API (`health`, `time`, `daily`), i18n, testes, CI | ✅ concluída |
| 1 | **Núcleo jogável:** tamanhos, dificuldades, 1º clique seguro, abrir em cadeia, bandeiras, chording, Clássico e Contra o Tempo, controles de celular, inversão de botões, tecla R, salvamento automático, revelação lenta dos erros | ✅ concluída |
| 2 | **Progressão local:** pontuação, recordes, moedas, Desafio Diário, jogar por código, compartilhar em emojis, exportar PNG | ✅ concluída |
| 3 | **Visual:** temas (Clássico, Neon, Glass, Pastel, Flat, Alto Contraste), skins, daltonismo, animações, confete, partículas, tremor, parallax, cursor, Zen UI, destaque de vizinhos | ✅ concluída |
| 4 | **Áudio e sensações:** sons procedurais, música, volumes separados, vibração, atalhos personalizáveis | ✅ concluída |
| 5 | **Mapas gigantes (desktop):** zoom, minimapa, virtualização, 100x100 fluido | ✅ concluída |
| 6 | **Economia e meta:** loja (temas, skins, efeitos), conquistas, dashboard de estatísticas | ✅ concluída |
| 7 | **Modos de regra:** Hardcore, Zen, Cego, Fog of War, Lanterna, Terremoto, Mina Móvel, Bombas Múltiplas, Desarmamento, Reverso, Pacifista | planejada |
| 8 | **Lógica avançada:** sem adivinhação, Campanha, editor de mapas por link, replay local, modo Fantasma | planejada |
| 9 | **Geometrias:** hexagonal, triangular, sobrevivência infinita | planejada |
| 10 | **3D:** modo Cubo | planejada |

## Fase B: servidor e banco de dados

| Sprint | Tema |
|---|---|
| 11 | **Contas e dados:** PostgreSQL, login (JWT), perfis, ranking global e entre amigos, replay por link, migração dos dados locais para a conta |
| 12 | **Tempo real:** WebSocket e Redis — corrida 1v1, cooperativo, batalha, emojis, espectador |
| 13 | **Escala:** Battle Royale (10 a 50 jogadores), torneios semanais |

## Pontos em aberto
Valores a calibrar jogando (tempo limite do Contra o Tempo, pontos e moedas), preços da loja, lista final de conquistas, fases da Campanha e a hospedagem.
