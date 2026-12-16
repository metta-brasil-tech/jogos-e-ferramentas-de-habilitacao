-- Segurança (16/12/2026): achado na auditoria feita junto com o app Metta Mapas Mentais.
--
-- Problema: a tabela config_global (hash da senha master) nasceu SEM RLS, e as 6 funções de
-- senha (SECURITY DEFINER) ficaram executáveis por qualquer um. No Supabase, isso deixava um
-- visitante sem login, só com a chave pública do site, ler o hash da senha master e chamar
-- definir_senha_master / definir_senha_admin / definir_senha_gerente (trocar as senhas).
-- Confirmado de fora em 16/12/2026: GET config_global e RPC verificar_senha_master
-- responderam 200 para visitante.
--
-- Correção: só a Edge Function "api" (chave de serviço, service_role) usa essas peças.
-- Visitante (anon) e usuário logado (authenticated) perdem todo acesso. O jogo não muda:
-- a função já chama tudo com a chave de serviço.

-- 1) Tranca a tabela da senha master (RLS sem policy = ninguém pela API pública).
alter table public.config_global enable row level security;
revoke all on table public.config_global from anon, authenticated;

-- 2) Funções de senha: só a chave de serviço executa.
revoke all on function public.verificar_senha_gerente(uuid, text) from public, anon, authenticated;
revoke all on function public.verificar_senha_admin(uuid, text)   from public, anon, authenticated;
revoke all on function public.definir_senha_gerente(uuid, text)   from public, anon, authenticated;
revoke all on function public.definir_senha_admin(uuid, text)     from public, anon, authenticated;
revoke all on function public.verificar_senha_master(text)        from public, anon, authenticated;
revoke all on function public.definir_senha_master(text)          from public, anon, authenticated;

grant execute on function public.verificar_senha_gerente(uuid, text) to service_role;
grant execute on function public.verificar_senha_admin(uuid, text)   to service_role;
grant execute on function public.definir_senha_gerente(uuid, text)   to service_role;
grant execute on function public.definir_senha_admin(uuid, text)     to service_role;
grant execute on function public.verificar_senha_master(text)        to service_role;
grant execute on function public.definir_senha_master(text)          to service_role;

-- 3) Daqui para frente, função nova no public não nasce executável por visitante nem logado.
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
