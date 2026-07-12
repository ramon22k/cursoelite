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

create policy "admins can view all profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "admins can update all profiles"
  on public.profiles for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Sem isso, a policy "users can update own profile" permitiria que qualquer
-- vendedor chamasse a API do Supabase diretamente (fora do Next.js) e
-- alterasse o próprio role para 'admin' ou reativasse a própria conta
-- (ativo = true). Este trigger força role/ativo a permanecerem inalterados
-- em qualquer UPDATE feito por quem não é admin.
create function public.prevent_self_privilege_escalation()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ) then
    new.role := old.role;
    new.ativo := old.ativo;
  end if;
  return new;
end;
$$;

create trigger enforce_profile_field_permissions
  before update on public.profiles
  for each row execute function public.prevent_self_privilege_escalation();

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
    coalesce(new.raw_user_meta_data->>'role', 'vendedor'),
    true
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Funções em `public` que fazem SECURITY DEFINER ficam expostas por padrão
-- via PostgREST (ex: POST /rest/v1/rpc/handle_new_user), porque toda função
-- recebe EXECUTE de `public` (o pseudo-role) por padrão no Postgres. Como
-- essas duas só existem para rodar dentro de um trigger, não têm utilidade
-- nenhuma chamadas diretamente — e não devem ficar reachable como RPC.
revoke execute on function public.handle_new_user() from public;
revoke execute on function public.prevent_self_privilege_escalation() from public;
