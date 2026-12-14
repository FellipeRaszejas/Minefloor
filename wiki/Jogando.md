# Jogando

## Objetivo
Abra todas as células **sem bomba**. O número numa célula aberta diz quantas bombas existem nas **8 células vizinhas** (horizontais, verticais e diagonais).

## Tamanhos e dificuldades

| Tamanho | Células |
|---|---|
| Pequeno | 9x9 |
| Médio | 16x16 |
| Grande | 30x16 |
| Personalizado | de 5x5 até 100x100 (no celular, até 2.500 células) |

| Dificuldade | Bombas (% das células) | Multiplicador de pontos |
|---|---|---|
| Fácil | ~12% | 1,0 |
| Médio | ~16% | 1,5 |
| Difícil | ~21% | 2,0 |
| Extremo | ~25% | 3,0 |

O **primeiro clique nunca explode**: a célula clicada e suas vizinhas ficam livres de bombas.

## Controles

### Computador
| Ação | Padrão | Com "Inverter botões" |
|---|---|---|
| Abrir célula | botão esquerdo | botão direito |
| Marcar bandeira | botão direito | botão esquerdo |
| Abrir os vizinhos de um número (*chording*) | clicar no número já aberto | idem |
| Reiniciar com a mesma configuração | tecla **R** | idem |

*Chording:* clicar num número aberto cujas bandeiras ao redor são **iguais** ao número abre automaticamente todos os outros vizinhos. Se alguma bandeira estiver errada, você perde.

### Celular
- Uma **barra no rodapé** alterna **⛏️ Cavar** e **🚩 Bandeira**.
- **Segurar** o dedo faz a ação contrária à do modo atual.
- **Modo canhoto** (em "Controles", na tela inicial) move a barra para a esquerda.
- Arrastar com o dedo rola o tabuleiro.

## Modos
- **Clássico:** cronômetro que sobe; vence quem limpa no menor tempo.
- **Contra o Tempo:** você tem um limite; se chegar a 00:00 antes de limpar, perde.
  - Limite = células seguras × segundos por célula (0,6 / 0,8 / 1,0 / 1,2 conforme a dificuldade), mínimo de 30 s.
  - Exemplos: 9x9 Fácil = 0:43 · 16x16 Médio = 2:52.

## Pontuação
```
base  = células reveladas × 10 × multiplicador da dificuldade
bônus = 1 + (tempo de referência − seu tempo) / tempo de referência   (só se vencer; mínimo 1)
total = base × bônus
```
O tempo de referência é o limite do Contra o Tempo para o mesmo mapa. Quanto mais rápido, maior o bônus (até o dobro). Na derrota vale só a base.

## Moedas
- Vitória: **1 moeda a cada 100 pontos** (mínimo 1). Derrota não dá moedas.
- Primeira vitória do Desafio Diário no dia: **+25 de bônus**.
- As moedas são do jogo (não existe compra com dinheiro real).

## Desafio Diário
Um mapa por dia, **igual para todos**, com a célula inicial segura destacada em verde. O "dia" muda à meia-noite **UTC**. **Só a primeira tentativa conta** (a que começa no primeiro clique); as seguintes são treino e não dão recorde nem moedas.

## Jogar por código
Todo mapa de seed tem um código, por exemplo `S16x16-D2-CL-d20261214`:

| Parte | Significa |
|---|---|
| `S16x16` | tamanho |
| `D2` | dificuldade (1 a 4) |
| `CL` ou `TA` | Clássico ou Contra o Tempo |
| `d20261214` | a semente do mapa |

Cole o código de um amigo para jogar **exatamente o mesmo mapa**. Partidas por código não contam para recordes nem dão moedas (o mapa pode ser repetido e decorado).

## Recordes
O jogo guarda, **por formato** (tamanho + dificuldade + modo), suas melhores pontuações e o melhor tempo. Ficam apenas no seu aparelho.

## Salvamento automático
Se você fechar a aba no meio de uma partida, ao voltar aparece **Continuar partida**, de onde parou. O cronômetro não corre enquanto a aba está fechada.

## Fim de jogo
- **Derrota:** a tela treme, a bomba que explodiu é destacada e as bombas que você não marcou aparecem uma a uma (da mais próxima para a mais distante); por último, as bandeiras erradas recebem um **✕**.
- **Vitória:** todas as bombas ganham bandeira.
- Em ambos: **Compartilhar** (resumo em emojis para colar no WhatsApp ou X) e **Salvar imagem** (PNG do tabuleiro com estatísticas).

## Idiomas
Português, inglês e espanhol, na tela inicial. A escolha fica salva.
