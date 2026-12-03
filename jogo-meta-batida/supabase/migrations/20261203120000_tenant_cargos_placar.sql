-- Cargos permitidos por cliente (vazio = os quatro de sempre) e placar completo no telão
-- (5 primeiros à esquerda, o resto à direita, todos os jogadores da rodada).
alter table tenant add column if not exists cargos text[];
alter table tenant add column if not exists placar_completo boolean not null default false;
update tenant set cargos = array['Gerente','Vendedor','Outro'], placar_completo = true where slug = 'sipolatti';
