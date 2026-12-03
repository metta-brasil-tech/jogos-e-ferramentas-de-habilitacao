-- Crédito de pausa por queda de conexão: tempo (ms) já devolvido ao jogador na pergunta atual.
alter table jogador add column if not exists pausa_ms int not null default 0;
