# Colégio Ômega — Página de Links

Página pública premium e CMS privado para o Colégio Ômega Muriaé.

- Visitante: `/`
- Administrador: `/admin`

A página pública lê o conteúdo do banco. Alterar um link no painel, salvar e recarregar `/` já mostra a mudança — sem novo deploy.

## Stack

Next.js 16 · Tailwind · Supabase (Auth + Postgres + Storage + RLS)

## 1. Instalar

```bash
npm install
cp .env.example .env.local
```

## 2. Criar o projeto no Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **Project Settings → API**, copie:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. **Não** coloque a `service_role` no frontend.

`.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 3. Banco, RLS e Storage

No dashboard do Supabase, abra **SQL Editor** e execute o arquivo:

`supabase/schema.sql`

Isso cria as tabelas, políticas RLS, o bucket `media` e o conteúdo inicial.

## 4. Usuário administrador

1. Em **Authentication → Users → Add user**, crie seu e-mail e senha.
2. No SQL Editor, execute (troque o e-mail):

```sql
insert into public.admin_users (id, role, display_name)
select id, 'owner', 'Administrador'
from auth.users
where email = 'SEU_EMAIL_AQUI'
on conflict (id) do nothing;
```

Apenas quem está em `admin_users` entra no painel. A tabela já admite outros usuários no futuro.

## 5. Rodar

```bash
npm run dev
```

- Página pública: http://localhost:3000
- Admin: http://localhost:3000/admin

## Segurança

- Visitante anônimo: `SELECT` só de conteúdo ativo/público e `INSERT` em analytics.
- Administrador autenticado: CRUD completo.
- Rotas `/admin/*` (exceto o login) exigem sessão + registro em `admin_users`.
- Uploads validam tipo e tamanho.
- URLs são sanitizadas antes de publicar.

## Publicação

A página pública usa renderização dinâmica. Depois de salvar no admin, `/` busca o banco de novo. Não é necessário rebuild.
