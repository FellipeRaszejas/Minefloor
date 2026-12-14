# 15 — Sprints

Regras: toda sprint entrega front e back juntos quando houver API envolvida; banco só na Fase B; **toda sprint atualiza os guias da pasta `wiki/`** (D20).

## Fase A — Sem banco

### Sprint 0 — Fundação ✅ concluída em 2026-12-14
- Monorepo: `minefloor-frontend` (React + Vite + TS + Tailwind + npm workspaces), `minefloor-backend` (Java 21 + Spring Boot + Maven), `shared/fixtures`.
- Motor: interface `Topology`, `SquareGrid`, modelo de célula, PRNG (cyrb53 + sfc32) em TS **e** Java, vetores de teste compartilhados.
- API: `/api/health`, `/api/time`, `/api/daily`, Swagger, CORS para o Vite.
- Front consumindo a API (indicador online/offline).
- i18n PT/EN/ES configurado; Zustand; Vitest; Playwright; JUnit.
- CI rodando testes do front e do back.
- **Pronto quando:** front abre, mostra o diário vindo da API Java, e o teste de vetores passa nos dois lados.

### Sprint 1 — Núcleo jogável ✅ concluída em 2026-12-14
- RF01–RF08: tamanhos, dificuldades, 1º clique seguro, adjacência, flood fill, bandeiras, chording, Clássico e Contra o Tempo.
- Mobile: barra Cavar/Bandeira, toque longo, modo canhoto, limites de tamanho.
- Inversão de botões, R para reiniciar, salvamento automático local.
- Revelação lenta dos erros na derrota.
- Benchmark do RNF03 no CI (testes de desempenho no Vitest).
- **Backend:** sem mudança nesta sprint — nenhuma regra nova precisava de API. O porte das regras de jogo para Java fica para a Sprint 11 (validação no servidor).
- Medido: clique + redesenho num 100x100 (10 mil células) em ~16 ms no navegador.

### Sprint 2 — Progressão local ✅ concluída em 2026-12-14
- RF09 pontuação, RF10 ranking local (IndexedDB).
- Gerador por Seed, Desafio Diário jogável (célula inicial destacada).
- Moedas (ganho).
- Compartilhar estilo Wordle, exportar PNG.
- **Backend:** sem mudança — o Desafio Diário jogável usa o `/api/daily` que já existia. Pontuação, recordes e moedas são locais até a Fase B.

### Sprint 3 — Visual
- Temas: Clássico, Neon, Glass, Pastel, Flat, Alto Contraste.
- Skins e cores dos números, dominó daltônico, padrões geométricos.
- Animações: abrir, bandeira, tremor, onda, confete, partículas.
- Parallax, cursor personalizado, Zen UI, destaque de vizinhos.

### Sprint 4 — Áudio e sensações
- SFX procedurais, combo musical, música de fundo, sliders separados, mute.
- Vibração, tela de remapeamento de atalhos.

### Sprint 5 — Mapas gigantes (desktop)
- Zoom (roda) e pinça, minimapa, virtualização, 100x100.

### Sprint 6 — Economia e meta
- Loja: temas Natureza, Espaço, Hacker; paleta RGB; skins; efeitos.
- Conquistas.
- Dashboard de estatísticas (+ heatmap opcional).

### Sprint 7 — Modos de regra
Hardcore, Zen, Cego, Fog, Lanterna, Terremoto, Mina Móvel, Bombas Múltiplas, Desarmamento, Reverso, Pacifista, combinações de modos.

### Sprint 8 — Lógica avançada
No-Guess (solver em Web Worker), Puzzle/Campanha, Editor de mapas via link, Replay local, Modo Fantasma.

### Sprint 9 — Geometrias
Hexagonal, Triangular, Sobrevivência infinita.

### Sprint 10 — 3D
Modo Cubo com React Three Fiber.

## Fase B — Servidor + banco

### Sprint 11 — Contas e dados
Postgres, Flyway, JWT, perfis, migração dos dados locais, porte do motor para Java, ranking global, amigos, ranking do Diário, replay por link.

### Sprint 12 — Tempo real
WebSocket + Redis: 1v1 Race, Cooperativo, Batalha, emojis, Espectador.

### Sprint 13 — Escala
Battle Royale (10–50 jogadores), torneios semanais.

## Observação sobre duração
As sprints não têm a mesma carga (ex.: Sprint 7 e Sprint 11 são as maiores). Se usarmos sprints de duração fixa, essas duas podem ser divididas em duas.

## Registro das Sprints 3 e 4 (2026-12-14)
- **Sprint 3 ✅:** 6 temas (com efeitos próprios: vidro, neon, flat, alto contraste), cores dos números (4 esquemas), 6 bandeiras e 6 bombas, dominó e padrões para daltonismo, partículas de explosão, confete, tremor, parallax, cursor por ferramenta, Zen e destaque de vizinhos.
- **Sprint 4 ✅:** sons procedurais com combo musical, música de fundo, volumes separados, mudo, vibração (Android), atalhos remapeáveis com detecção de conflito.
- **Backend:** sem mudança nas duas sprints (regra da fase A).
- **Pendente:** testar som e vidro em celular real (ver Seguranca-e-desempenho).

## Registro das Sprints 5 e 6 (2026-12-14)
- **Sprint 5 ✅:** virtualização acima de 2.500 células (só as linhas visíveis), zoom (Ctrl + roda, botões e pinça no celular), minimapa com a área visível e clique para pular.
- **Sprint 6 ✅:** loja com moedas (temas Natureza, Espaço e Terminal hacker; paleta personalizada; bandeiras e bombas), comprado × equipado, 7 conquistas com selos no resultado, painel de estatísticas com gráficos SVG e mapa de calor.
- **Backend:** sem mudança (regra da fase A). Loja, conquistas e estatísticas são locais até a Fase B.
- **Pendente:** testar em celular real (pinça, rolagem, minimapa); calibrar preços (P5).
