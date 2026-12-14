# 06 — Modos de jogo

Cada modo é um conjunto de regras (`ModeRules`) aplicado ao motor. Ver [03-arquitetura.md](03-arquitetura.md).

## Modos base
| Modo | Regra |
|---|---|
| Clássico | Cronômetro progressivo; limpar no menor tempo |
| Contra o Tempo | Tempo limite; zerou = derrota (fórmula em [04](04-requisitos-funcionais.md#rf08--modos-base)) |

## Modos de regra (Sprint 7)
| Modo | Regra | Decisões / observações |
|---|---|---|
| **Hardcore** (sem bandeiras) | Bandeiras proibidas; memória pura | Chording **desativado** (depende de bandeira) |
| **Zen / Relax** | Sem cronômetro, sem pontuação, sem game over | Clicar em bomba dá um aviso suave e soma num **contador de avisos**. Não há pontuação |
| **Cego** (Blind Numbers) | Números somem 2 s após a célula abrir | |
| **Fog of War** | Células reveladas escurecem se ficarem longe do cursor; o número aparece só por um momento | No celular a referência é o **último toque** |
| **Escuridão / Lanterna** | Só um raio circular em volta do cursor fica visível | No celular a referência é o **último toque** |
| **Terremoto** | De tempos em tempos a tela treme e fecha algumas células já abertas | A célula volta a ficar **fechada** e o jogador precisa **lembrar** o número. Os números (e as bombas) não mudam |
| **Mina Móvel** | A cada X segundos uma bomba **não marcada** pula para uma célula fechada vizinha | Números das células abertas são recalculados. Se não houver vizinha fechada livre, a bomba fica parada |
| **Bombas Múltiplas** | Algumas células têm 2 ou 3 bombas | Números passam de 8 (até 24 no quadrado). A bandeira ganha contador (1, 2, 3 — clique repetido incrementa). Dominó daltônico precisa ir até 24 |
| **Desarmamento** | Clicar numa bomba abre um minigame de 3 s (ex.: cortar o fio certo); acertou, sobrevive | |
| **Reverso** | Tabuleiro começa aberto (números visíveis); o jogador posiciona as bombas para validar os números | |
| **Pacifista** | Objetivo: achar um caminho seguro do ponto A ao ponto B, não abrir tudo | Gerador garante que existe caminho |

## Modos de lógica e conteúdo (Sprint 8)
| Modo | Regra | Decisões |
|---|---|---|
| **No-Guess** | Tabuleiro sempre resolvível só com lógica | Solver gera e testa até achar mapa válido; roda em **Web Worker** com animação "gerando mapa"; densidade máxima **~20%** |
| **Puzzle / Campanha** | Fases pré-desenhadas (coração, caveira, labirinto) com desafios específicos | Fases definidas em JSON no próprio front |

## Geometrias (Sprints 9 e 10)
| Modo | Vizinhos | Observação |
|---|---|---|
| **Hexagonal** | 6 | `HexGrid` |
| **Triangular** | até 12 | `TriGrid`, triângulos alternados |
| **Sobrevivência** (infinito) | 8 | Tabuleiro cresce para baixo em blocos; a tela sobe devagar; ser engolido pelo topo = derrota |
| **3D / Cubo** | contagem atravessa quinas | `CubeGrid` + React Three Fiber; usuário gira as faces |

## Modos especiais de seed
| Modo | Regra |
|---|---|
| Desafio Diário | Seed pela data UTC, igual no mundo todo, célula inicial destacada |
| Gerador por Seed | Código compartilhável reproduz o mapa, célula inicial destacada |

## Combinações
- Modos de regra podem ser combinados quando não conflitam (ex.: Hardcore + Cego).
- Conflitos bloqueados na interface: Zen + Contra o Tempo; Hardcore + Bombas Múltiplas (sem bandeira não há contador); Reverso + qualquer modo de visibilidade.
- Ranking local é separado por modo (e por combinação).
