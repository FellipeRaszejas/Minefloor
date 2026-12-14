# 13 — Online e multiplayer (Fase B — última)

Começa só quando toda a Fase A estiver pronta. Exige servidor com estado e banco.

## Infraestrutura
- Java 21 + Spring Boot (mesma API da Fase A, agora com estado).
- **PostgreSQL** + Flyway: jogadores, perfis, partidas, replays (JSONB), rankings.
- **Redis:** placares ao vivo, salas de multiplayer, rate limiting.
- **Spring WebSocket (STOMP):** partidas em tempo real.
- **Spring Security + JWT:** autenticação.
- Porte do motor para Java, validado pelos vetores de `shared/fixtures` (ver [03-arquitetura.md](03-arquitetura.md)).
- Servidor **autoritativo**: valida jogadas e tempos para evitar trapaça.

## Sprint 11 — Contas e dados
| Item | Descrição |
|---|---|
| 88. Perfis | Avatar, título desbloqueável (ex.: "Desarmador Mestre"), taxa de vitória, total de bombas desarmadas |
| Migração | Moedas, itens, conquistas e recordes locais importados para a conta no primeiro login |
| 80. Ranking global | Filtrado por tamanho, dificuldade e modo |
| 81. Ranking entre amigos | Lista de amigos; comparar tempos |
| Ranking do Diário | Classificação do Desafio Diário |
| 82. Replay por link | Replay salvo no servidor, compartilhável por link |

## Sprint 12 — Tempo real
| Item | Descrição |
|---|---|
| 76. 1v1 Race | Mesmo mapa ao mesmo tempo; vence quem terminar primeiro |
| 77. Cooperativo | Vários jogadores no mesmo tabuleiro, vendo o cursor uns dos outros |
| 78. Batalha | Combos enviam "bombas lixo" ou névoa ao tabuleiro do adversário |
| 89. Reações rápidas | Emojis durante a partida |
| 90. Espectador | Assistir ao vivo partidas dos melhores do ranking |

## Sprint 13 — Escala
| Item | Descrição |
|---|---|
| 79. Battle Royale | 10 a 50 jogadores no mesmo mapa; a cada 30 s os mais lentos saem |
| 87. Torneios semanais | Eventos automáticos no fim de semana com regras especiais |

## Já entregues antes (não precisam de servidor)
84 (compartilhar estilo Wordle), 85 (exportar PNG), 86 (editor de mapas via link), 83 (Fantasma contra o próprio recorde), 82 (replay local). Ver [14-decisoes.md](14-decisoes.md) — D8.
