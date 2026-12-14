# 04 — Requisitos funcionais (RF01–RF12)

## 1. Configuração da partida

### RF01 — Dimensionamento do tabuleiro
- Predefinidos: **Pequeno 9x9**, **Médio 16x16**, **Grande 30x16**.
- Personalizado: largura e altura.
  - Mínimo: 5x5.
  - Máximo desktop: 100x100.
  - Máximo celular: limitado (ver [11-mobile.md](11-mobile.md)).
- Validação na interface impede valores fora dos limites.

### RF02 — Dificuldade (densidade de bombas)
| Dificuldade | Densidade | Multiplicador de pontos (proposta) |
|---|---|---|
| Fácil | ~12% | 1,0 |
| Médio | ~16% | 1,5 |
| Difícil | ~21% | 2,0 |
| Extremo | ~25% | 3,0 |

Quantidade de bombas = `round(células × densidade)`, garantindo espaço para a área segura do 1º clique.
No-Guess limita a densidade a ~20% (ver [06-modos-de-jogo.md](06-modos-de-jogo.md)).

### RF03 — Geração segura
- **Modo livre:** bombas geradas **após** o primeiro clique; a célula clicada e suas vizinhas nunca têm bomba.
- **Seed, Desafio Diário e multiplayer:** o mapa é gerado antes, a partir da seed, e já vem com uma **célula inicial segura destacada**, igual para todos. (Decisão D3.)

### RF04 — Cálculo de adjacência
Cada célula sem bomba mostra a soma de bombas nos vizinhos definidos pela topologia (8 no quadrado).
Com Bombas Múltiplas a soma considera a quantidade em cada célula (até 24).

## 2. Gameplay

### RF05 — Abertura e flood fill
Clicar numa célula com adjacência 0 abre em cadeia todas as células 0 conectadas e a borda numérica. BFS iterativo. A animação abre em onda a partir do clique.

### RF06 — Bandeiras
- Desktop: botão direito (ou o inverso com "Inversão de botões").
- Mobile: barra flutuante Cavar/Bandeira **e** toque longo.
- Contador de bombas restantes = bombas − bandeiras (pode ficar negativo, como no original).
- Desativado no Modo Hardcore.

### RF07 — Chording
Clicar num número aberto cujo total de bandeiras vizinhas é igual ao número abre os demais vizinhos não marcados. Se uma bandeira estiver errada, explode.
Desativado onde não há bandeiras (Hardcore).

### RF08 — Modos base
- **Clássico:** cronômetro progressivo a partir de `00:00`.
- **Contra o Tempo:** tempo limite calculado pelo tamanho e dificuldade. Chegou a `00:00` sem limpar = derrota.
  - Proposta inicial (calibrar em playtest): `limite = células seguras × segundos por célula`, com 0,6 s (Fácil), 0,8 s (Médio), 1,0 s (Difícil), 1,2 s (Extremo); mínimo de 30 s.

## 3. Pontuação e progressão

### RF09 — Pontuação dinâmica
Proposta inicial (calibrar em playtest):
```
base         = células reveladas × 10 × multiplicador da dificuldade
Clássico     : bônus = 1 + max(0, (tempoReferência − tempoGasto) / tempoReferência)
Contra Tempo : bônus = 1 + (tempoRestante / tempoLimite)
final        = round(base × bônus)
```
`tempoReferência` = o limite que o Contra o Tempo daria para o mesmo mapa.
Derrota: pontua só as células reveladas, sem bônus.

### RF10 — Ranking e histórico local
Melhores pontuações e tempos por **tamanho × dificuldade × modo**, salvos localmente (ver [12-persistencia-local.md](12-persistencia-local.md)). Top 10 por combinação. Ranking global só na Fase B.

## 4. Personalização

### RF11 — Temas em tempo real
Ver [07-temas-e-visual.md](07-temas-e-visual.md).

### RF12 — Skins e cores dos números
Ícones de bandeira e bomba, esquema de cores dos números 1–8 (e além, com Bombas Múltiplas). Ver [07-temas-e-visual.md](07-temas-e-visual.md) e [08-loja-e-progressao.md](08-loja-e-progressao.md).

## Funcionalidades extras (sem servidor)
| Funcionalidade | Regra |
|---|---|
| Desafio Diário | Um mapa por dia (data **UTC**), igual para todos. Seed vem de `/api/daily` |
| Gerador por Seed | Campo para colar o código e jogar o mesmo mapa |
| Reinício rápido (R) | Reinicia com a mesma configuração; cancela a animação de derrota na hora |
| Destaque de erros no fim | Na derrota, em sequência lenta (estilo versão do Google): bomba que explodiu destacada → bombas não marcadas aparecem uma a uma → bandeiras erradas recebem **X** |
| Salvamento automático | Partida em andamento salva localmente; ao voltar, continua de onde parou |
| Compartilhar resultado | Resumo em emojis (`🟩🟦🚩💥`) com tempo e pontos, para colar no WhatsApp/X |
| Exportar como imagem | PNG estilizado do tabuleiro final com estatísticas |
| Editor de mapas | Usuário posiciona bombas; o mapa vai codificado no **link** (sem servidor) |
| Replay local | Grava cliques e movimento do mouse da partida; assistir depois |
| Modo Fantasma | Joga contra o replay do próprio recorde, com cursor fantasma |
