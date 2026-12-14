# 12 — Persistência local (Fase A)

Nada vai para banco de dados na Fase A. Tudo fica no navegador.

## Onde
| Dado | Armazenamento | Motivo |
|---|---|---|
| Preferências (tema, idioma, volume, atalhos, canhoto, inversão) | localStorage | pequeno, leitura síncrona na abertura |
| Partida em andamento (salvamento automático) | localStorage | precisa ser gravado rápido ao fechar a aba |
| Ranking local, histórico de partidas, estatísticas | IndexedDB | volume cresce com o tempo |
| Replays (para Modo Fantasma) | IndexedDB | podem ser grandes |
| Moedas, itens comprados, conquistas | IndexedDB | |

### Como está implementado (Sprint 2)
- Banco IndexedDB `minefloor`, versão 1:
  - `results` — uma linha por partida terminada (formato, vitória, tempo, pontos, células, ações, moedas, se conta para recorde, código, data do diário). Índices `byKey` (formato `16x16-D2-CL`) e `byAt` (data). Também servirá ao Dashboard (Sprint 6).
  - `kv` — chave/valor: `coins` (saldo) e `daily:AAAA-MM-DD` (tentativa do diário: começou, terminou, venceu, tempo, pontos).
- localStorage: `mf:prefs` (preferências, schemaVersion 2) e `mf:save` (partida em andamento).
- Se o navegador bloquear o IndexedDB, o jogo usa memória e segue funcionando (sem guardar entre visitas).

## Salvamento automático
- Grava a cada jogada (com debounce curto) e no evento `pagehide` / `visibilitychange`.
- Guarda: configuração, seed, estado das células, tempo decorrido, modo e eventos pendentes (terremoto, mina móvel).
- Ao voltar: oferece "Continuar partida" e retoma exatamente de onde parou (cronômetro pausado enquanto a aba estava fechada).

## Versionamento
- Todo dado salvo tem `schemaVersion`.
- Camada `storage/` com migrações; dados antigos são convertidos, nunca descartados em silêncio.

## Limitações aceitas na Fase A
- O jogador consegue editar o próprio armazenamento (moedas, recordes). Aceito enquanto tudo é local.
- Na Fase B, ranking e moedas passam a ser validados pelo servidor; os dados locais são migrados para a conta (ver [13-online-e-multiplayer.md](13-online-e-multiplayer.md)).
