# Rodando o projeto

## Pré-requisitos
- **Node 24** (já traz o `npm`).
- **JDK 21 ou mais novo.** O Maven **não** precisa ser instalado: o projeto traz o *Maven Wrapper* (`mvnw`), que baixa a versão certa na primeira execução.

## Estrutura das pastas
```
minefloor/
├─ minefloor-frontend/   React + TypeScript + Vite + Tailwind
├─ minefloor-backend/    Java 21 + Spring Boot (API)
├─ shared/fixtures/      dados de teste lidos pelo front E pelo back
├─ wiki/                 esta documentação
├─ kb/                   base de conhecimento (decisões e requisitos)
└─ scripts/              utilitários (ex.: rodar o Maven em qualquer sistema)
```

## Instalar
Na raiz do projeto:
```powershell
npm install
```

## Rodar (front e back juntos)
```powershell
npm run dev
```
- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- Documentação interativa da API (só em desenvolvimento): http://localhost:8080/api/docs

Para rodar só um lado:
```powershell
npm run dev:frontend
```
```powershell
npm run dev:backend
```

> A primeira execução do backend demora mais porque o Maven baixa as dependências.

O frontend envia as chamadas `/api/*` ao backend automaticamente (*proxy* do Vite). **Se o backend estiver desligado, o jogo continua funcionando** e mostra "Modo offline".

## Testar
```powershell
npm test
```
Roda os testes do frontend e do backend. Detalhes em [Testes](Testes).

## Gerar a versão de produção
```powershell
npm run build
```
- O frontend gera a pasta `minefloor-frontend/dist`.
- O backend gera o `.jar` em `minefloor-backend/target`.

Para subir o backend em produção, ative o perfil `prod` (desliga o Swagger e esconde detalhes de erros):
```powershell
$env:SPRING_PROFILES_ACTIVE = "prod"
```

## Problemas comuns

| Sintoma | Causa e solução |
|---|---|
| Backend não sobe no Windows e o log fala em *"Unable to establish loopback connection"* | O caminho da pasta temporária do Windows é longo demais para o Java. O script `scripts/mvn.mjs` já contorna isso; use `npm run dev:backend` em vez de chamar o `mvnw` direto |
| "Porta 8080/5173 em uso" | Outro programa ou uma execução anterior ainda está rodando. Feche-a e tente de novo |
| O diário aparece como "Modo offline" | O backend não respondeu em 3 s; confira se está rodando. O jogo segue com o diário calculado no aparelho |
| Partida salva estranha após atualizar o projeto | Os dados locais ficam no navegador; limpe os dados do site (localStorage e IndexedDB) para recomeçar do zero |

## Comandos úteis

| Comando | O que faz |
|---|---|
| `npm run typecheck -w minefloor-frontend` | verifica os tipos do TypeScript |
| `npm run fixtures -w minefloor-frontend` | regenera os dados de teste compartilhados (só se mudar o algoritmo de geração de propósito) |
| `npm run e2e -w minefloor-frontend` | testes ponta a ponta (precisam do front e do back rodando e dos navegadores do Playwright instalados) |
