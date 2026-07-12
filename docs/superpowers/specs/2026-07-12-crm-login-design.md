# Sistema de Login para Dashboard de CRM

## Contexto e escopo

Este projeto entrega **apenas** o sistema de login/autenticação e uma página de dashboard placeholder pós-login. O CRM completo (contatos, vendas, etc.) é um projeto futuro separado, construído em cima desta base.

Usuários: vendedores (fazem login, veem o dashboard) e administradores (além disso, gerenciam contas de vendedores). Não há cadastro público — apenas o admin cria contas.

## Stack

- **Next.js 14+ (App Router)**, rodando localmente durante o desenvolvimento (deploy fica para uma etapa posterior).
- **Supabase**: Postgres para dados, Supabase Auth para autenticação (login por email/senha e recuperação de senha por email), Admin API para criação de contas.
- Integração via `@supabase/ssr`, com sessão em cookies.

## Decisão de abordagem: Supabase Auth nativo

Avaliadas três abordagens:

- **Supabase Auth nativo (escolhida):** usa o sistema de autenticação pronto do Supabase. Reset de senha por email já embutido. Menor superfície de código customizado relacionado a segurança.
- **Autenticação 100% customizada:** tabela de usuários própria, hash de senha e sessões feitos na mão, envio de email via serviço externo. Rejeitada por aumentar significativamente o risco de falhas de segurança e o esforço de manutenção.
- **NextAuth.js (Auth.js) sobre Postgres do Supabase:** ainda exigiria montar manualmente a lógica de roles e de reset de senha por cima. Rejeitada por não trazer vantagem clara sobre usar o Supabase Auth diretamente.

Toda operação sensível (criar usuário, checar/definir role) roda em rotas de servidor (Next.js Route Handlers). A chave `service_role` do Supabase nunca é exposta ao navegador.

## Modelo de dados

**`auth.users`** — gerenciada pelo Supabase (email, hash de senha, id).

**`profiles`** (tabela própria, relação 1:1 com `auth.users`):

| campo | tipo | descrição |
|---|---|---|
| `id` | uuid | FK para `auth.users.id` |
| `nome` | text | nome do vendedor/admin |
| `role` | text | `'admin'` ou `'vendedor'` |
| `ativo` | boolean | permite desativar acesso sem excluir a conta |
| `created_at` | timestamp | |

**Row Level Security (RLS):**
- Cada usuário só lê/edita o próprio `profile`.
- Apenas usuários com `role = 'admin'` podem listar todos os `profiles`.

## Páginas e fluxos

- **`/login`** — email + senha → Supabase Auth → redireciona para `/dashboard`.
- **`/esqueci-senha`** — pede email → Supabase envia link de redefinição.
- **`/redefinir-senha`** — aberta pelo link do email, define nova senha.
- **`/dashboard`** — placeholder pós-login ("Bem-vindo, {nome}"). Protegida por middleware: sem sessão válida, redireciona para `/login`.
- **`/admin/usuarios`** — acessível apenas para `role = 'admin'`. Lista vendedores, permite criar vendedor (nome, email, senha inicial) e ativar/desativar contas.

## Identidade visual

Tela de login neutra e moderna, sem branding específico — fácil de ajustar quando houver identidade visual definida para o CRM.

## Tratamento de erros e casos de borda

- **Login inválido:** mensagem genérica ("email ou senha incorretos"), sem revelar se o email existe.
- **Conta desativada (`ativo = false`):** login bloqueado mesmo com senha correta; mensagem "conta desativada, fale com o administrador".
- **Acesso a `/admin/usuarios` sem ser admin:** redireciona para `/dashboard`, sem expor erro técnico.
- **Acesso a `/dashboard` sem sessão:** redireciona para `/login`, guardando a página de destino para retorno pós-login.
- **Link de redefinição de senha expirado:** tela avisa e permite solicitar novo link (expiração padrão do Supabase: 1h).
- **Criação de vendedor com email já existente:** admin recebe mensagem de erro clara na tela de gerenciamento.

## Testes

Foco em testes de integração dos fluxos críticos de segurança, não em UI pixel-a-pixel:

- Login válido e inválido.
- Bloqueio de conta desativada.
- Redirecionamento de rota protegida sem sessão.
- Criação de usuário pelo admin.
- Bloqueio de `/admin/usuarios` para usuários não-admin.
