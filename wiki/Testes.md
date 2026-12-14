# Testes

## Como rodar
```powershell
npm test
```
Roda o frontend (Vitest, 81 testes) e o backend (JUnit, 21 testes). Separado:
```powershell
npm run test:frontend
```
```powershell
npm run test:backend
```

## O que existe hoje

| Camada | Ferramenta | Quantidade | Arquivo | O que cobre |
|---|---|---|---|---|
| Frontend | Vitest | 23 | `engine/engine.test.ts` | PRNG e mapas idênticos aos do Java, vizinhos, códigos de seed, primeiro clique seguro (200 mapas), tempo de geração |
| Frontend | Vitest | 22 | `engine/game.test.ts` | Abrir em cadeia, bandeiras, chording, vitória e derrota, relógio, Contra o Tempo, salvar e restaurar, desempenho do 100x100 |
| Frontend | Vitest | 4 | `audio/audio.test.ts` | Combo musical (frequências em escala) e janela do combo |
| Frontend | Vitest | 7 | `input/keys.test.ts` | Atalhos: maiúsculas, Escape, conflito entre ações, teclas reservadas, rótulos |
| Frontend | Vitest | 5 | `render/domino.test.ts` | Modo dominó: divisão em faces para 1 a 24 pontos |
| Frontend | Vitest | 6 | `storage/prefs.test.ts` | Migração de preferências v2 → v3, valores inválidos, volumes, atalhos parciais |
| Frontend | Vitest | 14 | `engine/score.test.ts` | Pontuação, moedas, tipos de partida, resumo em emojis, recordes |
| Backend | JUnit 5 | 17 | `SharedFixturesTest` | O motor Java gera o mesmo que o TypeScript (PRNG, mapas, diário) |
| Backend | JUnit 5 + MockMvc | 4 | `ApiEndpointsTest` | `/api/health`, `/api/time`, `/api/daily` (com o relógio parado) e o Swagger |
| Ponta a ponta | Playwright | 2 | `e2e/home.spec.ts` | Diário vindo do servidor e troca de idioma (precisam de front e back rodando) |

## Ideias por trás dos testes

**Testes de unidade do motor.** Como o motor não depende de tela, dá para testar o jogo inteiro rapidamente (cerca de meio segundo para todos), com tabuleiros pequenos desenhados à mão para casos específicos.

**Teste de contrato entre linguagens.** Os dados em `shared/fixtures/` são lidos pelo teste do frontend **e** pelo do backend. É a garantia de que os dois geram o mesmo mapa a partir do mesmo código. Se você mudar um dos lados, o outro teste quebra.

**Relógio controlado.** Nem o motor nem os controllers consultam "agora" por conta própria: o tempo é entregue de fora. Assim os testes usam horas fixas (ex.: 23:30 UTC, que é um dia diferente em Tóquio) e nunca ficam instáveis.

**Desempenho como teste.** Há verificações de tempo no próprio conjunto: gerar 100x100 Extremo e abrir 100x100 em cadeia em menos de 50 ms; 50x50 Extremo (geração + primeiro clique) em menos de 50 ms.

## O que ainda não é coberto por testes automáticos
- A tela (componentes React): foi verificada manualmente no navegador. Testes automáticos de tela entram junto com o Playwright.
- Gestos de toque reais em um celular de verdade (foram simulados).
- Copiar para a área de transferência e baixar o PNG (dependem de permissões do navegador).

## Integração contínua
O arquivo `.github/workflows/ci.yml` roda, a cada alteração enviada ao GitHub: verificação de tipos, testes e build do frontend; testes do backend.

## Atualização: Sprints 5 e 6

Frontend: **110 testes** (11 arquivos). Novos desde a Sprint 4:

| Arquivo | O que cobre |
|---|---|
| `render/viewport.test.ts` | janela virtual (início, meio, fim, mapa pequeno), limites de zoom e de tamanho da célula |
| `progress/achievements.test.ts` | cada conquista (inclusive a fronteira de 10 s), sequência do diário e o limite de 50 vitórias |
| `progress/stats.test.ts` | totais, taxa, vitórias por dificuldade, CPS, tempo médio por dia e mapa de calor |
| `shop/catalog.test.ts` | IDs únicos, preços positivos, gratuitos, item comprado, tema Personalizado |

Verificado no navegador (não automatizado): mapa 100x100 monta 29 de 100 linhas; rolar e recalcular a janela; zoom pelo botão; compra de tema com saldo e bloqueio sem saldo; conquistas desbloqueadas e mostradas no resultado.
