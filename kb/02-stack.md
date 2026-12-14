# 02 — Stack

## Frontend
| Item | Escolha | Observação |
|---|---|---|
| Base | React + TypeScript + Vite | Escolha do projeto |
| Estilo | Tailwind CSS + variáveis CSS | Temas trocados por variáveis (`data-theme`) |
| Animação de interface | Framer Motion | **Só** menus, modais, loja, transições de tela. **Nunca** por célula do tabuleiro |
| Animação do tabuleiro | CSS (transitions/keyframes) | Cada célula recebe um `animation-delay` → efeito onda |
| Partículas / confete | canvas-confetti + partículas leves em canvas | Explosão em cadeia e vitória |
| 3D (Modo Cubo) | Three.js via React Three Fiber | Aprovado |
| Áudio | Tone.js (música e sínteses mais ricas) + Web Audio API | Nenhum `.mp3` obrigatório |
| Gráficos | Recharts | Dashboard de estatísticas |
| i18n | react-i18next | PT-BR (padrão), EN, ES |
| Estado | Zustand | Leve, bom para estado de jogo fora da árvore React |
| Testes | Vitest (unidade), Playwright (ponta a ponta) | |
| Gerenciador de pacotes | npm (workspaces) | Ver D13 em [14-decisoes.md](14-decisoes.md) |

## Backend
| Item | Escolha | Observação |
|---|---|---|
| Linguagem | **Java 21** | Escolha do dono do projeto (sem experiência com Node) |
| Framework | Spring Boot 4.2.0 | Estável mais recente no início da Sprint 0 |
| Build | Maven (via Maven Wrapper `mvnw`) | Mais simples para quem está começando em Java; não precisa instalar o Maven |
| Tempo real (Fase B) | Spring WebSocket (STOMP) | 1v1, co-op, batalha, espectador |
| Segurança (Fase B) | Spring Security + JWT | |
| Banco (Fase B) | PostgreSQL + Flyway (migrações) | Replays em JSONB |
| Cache / tempo real (Fase B) | Redis | Placar ao vivo, salas, rate limiting |
| Testes | JUnit 5 + Spring Boot Test | |
| Documentação da API | springdoc-openapi (Swagger UI) | |

## Consequência da escolha por Java
O motor do jogo **não pode ser compartilhado como código** entre front (TypeScript) e back (Java).
Mitigação descrita em [03-arquitetura.md](03-arquitetura.md#motor-em-duas-linguagens):
- o PRNG e o algoritmo de geração são **especificados** e implementados igual nos dois lados;
- um conjunto de **vetores de teste em JSON** (`shared/fixtures`) é executado pelos testes do front e do back. Se um lado divergir, o teste quebra.

Na Fase A o back só precisa de pouca lógica (seed diária, hora oficial). O porte completo do motor para Java acontece na Sprint 11, quando o servidor passa a validar partidas.

## Ambiente local
- Node LTS + npm (front)
- JDK 21 ou mais novo (back); o Maven vem pelo wrapper
- Docker Compose (Fase B: Postgres + Redis)
