-- Reforços de segurança (link com validade obrigatória, limite de tentativas de login,
-- encerramento de sessões após troca de senha)

-- 1) Todo link gerado precisa ter data de expiração
update requests
   set link_expires_at = now() + interval '14 days'
 where token_hash is not null and link_expires_at is null;
alter table requests drop constraint if exists requests_link_expiry_required;
alter table requests add constraint requests_link_expiry_required
  check (token_hash is null or link_expires_at is not null);

-- 2) Tentativas de login (limite por e-mail e por IP)
create table if not exists login_attempts (
  id          bigserial primary key,
  email       text not null,                 -- sempre em minúsculas
  ip          inet,
  success     boolean not null,
  created_at  timestamptz not null default now()
);
create index if not exists login_attempts_email_idx on login_attempts(email, created_at desc);
create index if not exists login_attempts_ip_idx on login_attempts(ip, created_at desc);
alter table login_attempts enable row level security;

-- 3) Sessões emitidas antes da última troca de senha deixam de valer
alter table users add column if not exists password_changed_at timestamptz;
