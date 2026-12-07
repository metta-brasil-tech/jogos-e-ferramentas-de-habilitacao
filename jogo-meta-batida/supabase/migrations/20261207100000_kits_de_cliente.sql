-- Kit de cliente: o bloco de perguntas passa a carregar os dados do cliente (nome, frase, cargos,
-- rótulo da loja, placar completo) e a sua própria lista de lojas. Só adições: o que já existe
-- continua valendo (um dado vazio no kit cai no padrão do tenant).
alter table bloco_config
  add column if not exists cliente text,
  add column if not exists sobretitulo text,
  add column if not exists cargos text[],
  add column if not exists rotulo_loja text,
  add column if not exists placar_completo boolean;

-- Lojas por kit: bloco '' = lojas do tenant inteiro (comportamento de sempre).
alter table loja add column if not exists bloco text not null default '';
alter table loja drop constraint if exists loja_pkey;
alter table loja add primary key (tenant_id, bloco, filial);
