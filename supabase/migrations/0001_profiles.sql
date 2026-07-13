create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  role text not null default 'vendedor' check (role in ('admin', 'vendedor')),
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Uma policy em `profiles` não pode fazer `exists (select 1 from profiles ...)`
-- diretamente: para planejar essa subquery, o Postgres reaplica as policies de
-- SELECT de `profiles` à própria subquery — incluindo esta mesma policy — e
-- recursa sem parar ("infinite recursion detected in policy for relation
-- profiles"). `is_admin()` quebra o ciclo: por ser SECURITY DEFINER, a leitura
-- interna roda como o dono da tabela, que ignora RLS por padrão.
create function public.is_admin()
returns boolean
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  return exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
end;
$$;

-- `authenticated` precisa de EXECUTE aqui: a própria policy roda como o
-- usuário autenticado fazendo a query, então ele precisa poder chamar a
-- função (o SECURITY DEFINER só afeta o que a função enxerga por dentro,
-- não quem pode chamá-la). `anon` não precisa — revogado abaixo.
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
revoke execute on function public.is_admin() from anon;

create policy "admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

create policy "admins can update all profiles"
  on public.profiles for update
  using (public.is_admin());

-- Sem isso, a policy "users can update own profile" permitiria que qualquer
-- vendedor chamasse a API do Supabase diretamente (fora do Next.js) e
-- alterasse o próprio role para 'admin' ou reativasse a própria conta
-- (ativo = true). Este trigger força role/ativo a permanecerem inalterados
-- em qualquer UPDATE feito por quem não é admin.
--
-- A condição `auth.uid() is not null` deixa passar chamadas feitas com a
-- service_role key (ex: o script de bootstrap do primeiro admin promovendo
-- role para 'admin' via UPDATE) - nessas chamadas não há JWT de usuário, logo
-- auth.uid() é null. Isso é seguro: a service_role já ignora RLS na tabela
-- inteira, então esta trigger nunca existiu para restringi-la. Uma chamada
-- verdadeiramente anônima (sem sessão) também teria auth.uid() null, mas
-- nunca chega a este trigger - a policy "users can update own profile"
-- (using auth.uid() = id) já barra o UPDATE antes, já que nenhuma linha tem
-- id = null.
create function public.prevent_self_privilege_escalation()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.ativo := old.ativo;
  end if;
  return new;
end;
$$;

create trigger enforce_profile_field_permissions
  before update on public.profiles
  for each row execute function public.prevent_self_privilege_escalation();

-- `role` é sempre 'vendedor' aqui, nunca lido de raw_user_meta_data: esse
-- metadata é fornecido por quem chama auth.admin.createUser (Admin API,
-- confiável) OU auth.signUp (anon key, não confiável), e este trigger não
-- tem como distinguir as duas origens. Se o cadastro público estiver
-- habilitado no painel, confiar no metadata deixaria qualquer pessoa se
-- cadastrar com data: { role: 'admin' } e virar admin de verdade. Promover
-- alguém a admin exige um UPDATE explícito subsequente com a service_role
-- key (ver scripts/bootstrap-admin.mjs), nunca o valor vindo do signup.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, nome, role, ativo)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', ''),
    'vendedor',
    true
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Funções em `public` que fazem SECURITY DEFINER ficam expostas por padrão
-- via PostgREST (ex: POST /rest/v1/rpc/handle_new_user), por dois mecanismos
-- independentes: o grant padrão do Postgres a `public` (o pseudo-role, dado a
-- toda função nova) e os default privileges que o Supabase concede direto a
-- `anon`/`authenticated` em funções novas do schema `public`. Revogar só um
-- dos dois não é suficiente — é preciso revogar ambos, como abaixo. Como
-- estas duas funções só existem para rodar dentro de um trigger (chamadas
-- fora desse contexto o Postgres já rejeita com "trigger functions can only
-- be called as triggers"), não têm utilidade nenhuma expostas como RPC.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.prevent_self_privilege_escalation() from public, anon, authenticated;
