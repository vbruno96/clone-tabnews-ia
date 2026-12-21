# AGENTS.md

Contexto para agentes de IA que trabalham neste repositório.

## O que é este projeto

Clone do [TabNews](https://tabnews.com.br) — plataforma brasileira de conteúdo
focada em tecnologia, semelhante a um Hacker News em português. O projeto é
desenvolvido com auxílio de agentes de IA como parte do curso [curso.dev](https://curso.dev).

## Objetivo final

Replicar as funcionalidades centrais do TabNews:

- Publicação e listagem de conteúdo (posts/notícias)
- Sistema de autenticação e perfis de usuário
- Votação e comentários
- Feed e ranking de conteúdo

## Stack e arquitetura

- **Framework**: Next.js com App Router (pasta `app/`)
- **Linguagem**: JavaScript (sem TypeScript por ora)
- **Estilo**: CSS global via `app/globals.css`
- **Renderização**: SSR/SSG via Next.js — preferir Server Components por padrão

## Estrutura de diretórios

```
app/              → Rotas e páginas (Next.js App Router)
  layout.js       → Layout raiz (fontes, metadata global)
  page.js         → Página inicial
  api/            → Rotas de API (Route Handlers)
infra/            → Infraestrutura e conexão com banco de dados
tests/            → Testes E2E com Vitest
public/           → Assets estáticos
```

Novas features devem seguir a convenção do App Router:

- Páginas → `app/<rota>/page.js`
- Layouts de seção → `app/<rota>/layout.js`
- Componentes reutilizáveis → `app/components/`
- Lógica de servidor / API → `app/api/<rota>/route.js`

## Comandos úteis

```bash
pnpm run dev           # Servidor de desenvolvimento local
pnpm run build         # Build de produção
pnpm run start         # Servidor de produção (após build)
pnpm test              # Build + suíte de testes E2E (Vitest)
pnpm run services:up   # Sobe o Postgres local no Docker e aguarda ficar saudável
pnpm run services:stop # Pausa o container do Postgres
pnpm run services:down # Remove o container do Postgres (mantendo o volume)
pnpm run lint          # Verifica erros de lint (ESLint + regras Next.js)
pnpm run format        # Formata todos os arquivos (Prettier)
```

## Convenções de código

- Componentes React em **camelCase** para arquivos (`page.js`, `layout.js`)
- Usar `"use client"` apenas quando necessário (interatividade no browser)
- Preferir Server Components para tudo que não precise de estado/hooks
- CSS colocado próximo ao componente ou em `globals.css` se for global

## Testes obrigatórios (E2E)

- **Toda rota (página ou API) precisa de um teste E2E** em `tests/` usando Vitest.
- Os testes E2E **devem acessar o servidor Next.js real e o banco de dados PostgreSQL de verdade** (sem mocks do banco ou das rotas testadas).
- Antes de rodar `pnpm test` localmente, garanta que o banco local está no ar (`pnpm run services:up`).

## Contexto do curso

Este projeto segue a metodologia do [curso.dev](https://curso.dev), onde o
TabNews original serve como referência de produto. Decisões de arquitetura
devem ser tomadas pensando em **aprendizado progressivo** e **boas práticas
de engenharia de software**.
