# Minefloor

Campo minado moderno para navegador (computador e celular): vários modos, Desafio Diário, mapas por código, pontuação, recordes e moedas.

- **Frontend:** React + TypeScript + Vite + Tailwind CSS
- **Backend:** Java 21 + Spring Boot
- **Documentação:** pasta [`wiki/`](wiki/Home.md) (guias do código, arquitetura, como jogar e rodar)
- **Decisões e requisitos:** pasta [`kb/`](kb/README.md)

## Estrutura

```
minefloor-frontend/   React + TypeScript (src/engine = motor do jogo, sem React)
minefloor-backend/    Java 21 + Spring Boot (Fase A: sem banco)
shared/fixtures/      dados de teste lidos pelo front E pelo back
wiki/                 páginas da wiki do GitHub
kb/                   base de conhecimento do projeto
scripts/              utilitários
```

## Pré-requisitos

- Node 24 (com npm)
- JDK 21 ou mais novo. O Maven **não** precisa ser instalado: o wrapper (`mvnw`) baixa sozinho.

## Rodar

```powershell
npm install
```

```powershell
npm run dev
```

Sobe o backend em http://localhost:8080 e o frontend em http://localhost:5173 (o Vite repassa `/api` ao backend).
Também dá para subir separado: `npm run dev:backend` e `npm run dev:frontend`.
Documentação interativa da API, só em desenvolvimento: http://localhost:8080/api/docs

## Testar

```powershell
npm test
```

Roda os testes do frontend (Vitest) e do backend (JUnit). Os dois lados conferem os mesmos dados de `shared/fixtures`,
garantindo que um código de mapa gera exatamente o mesmo tabuleiro em TypeScript e em Java.

Se mudar de propósito o algoritmo de geração, regenere os dados e rode os testes dos dois lados:

```powershell
npm run fixtures -w minefloor-frontend
```

## API (Fase A)

| Rota | Retorno |
|---|---|
| `GET /api/health` | `{ status: "UP" }` |
| `GET /api/time` | hora oficial UTC |
| `GET /api/daily` | `{ date, seedCode, config }` do Desafio Diário |

Sem o backend, o frontend continua funcionando e calcula o Desafio Diário no próprio aparelho.

## Produção

Execute o backend com o perfil `prod` (desliga o Swagger e esconde detalhes de erro):

```powershell
$env:SPRING_PROFILES_ACTIVE = "prod"
```

Veja a página [Segurança e desempenho](wiki/Seguranca-e-desempenho.md) antes de publicar.

## Wiki do GitHub

As páginas da wiki estão em [`wiki/`](wiki/). Para publicá-las:

1. No GitHub, abra a aba **Wiki** do repositório e crie a primeira página (isso inicializa a wiki).
2. Clone a wiki: `git clone https://github.com/<usuario>/<repositorio>.wiki.git`
3. Copie todos os arquivos de `wiki/` para a pasta clonada (inclusive `_Sidebar.md` e `_Footer.md`).
4. Faça commit e push.

Os links entre páginas usam o nome da página sem `.md` (padrão da wiki do GitHub); por isso, lendo os arquivos direto na pasta, alguns links só funcionam depois de publicados.
