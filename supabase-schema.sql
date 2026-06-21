-- ============================================================
-- Execute este SQL no Supabase Dashboard → SQL Editor
-- ============================================================

-- Habilitar extensão de UUID
create extension if not exists "pgcrypto";

-- ============================================================
-- PRODUTOS
-- ============================================================
create table if not exists produtos (
  id          uuid primary key default gen_random_uuid(),
  criado_em   timestamptz default now(),
  nome        text not null,
  slug        text not null unique,
  descricao   text,
  preco       integer not null check (preco > 0),  -- centavos
  preco_promo integer check (preco_promo > 0),
  estoque     integer not null default 0 check (estoque >= 0),
  imagens     text[] not null default '{}',
  categoria   text,
  ativo       boolean not null default true
);

create index on produtos (slug);
create index on produtos (categoria);
create index on produtos (ativo);

-- ============================================================
-- PEDIDOS
-- ============================================================
create table if not exists pedidos (
  id                  uuid primary key default gen_random_uuid(),
  criado_em           timestamptz default now(),
  status              text not null default 'pendente'
                        check (status in ('pendente','pago','enviado','entregue','cancelado')),
  total               integer not null,
  nome_cliente        text not null,
  email_cliente       text not null,
  telefone_cliente    text,
  endereco            jsonb not null,
  itens               jsonb not null default '[]',
  mp_preferencia_id   text,
  mp_pagamento_id     text
);

create index on pedidos (email_cliente);
create index on pedidos (status);
create index on pedidos (mp_pagamento_id);

-- ============================================================
-- RLS (Row Level Security)
-- ============================================================

-- Produtos: leitura pública, escrita apenas via service role
alter table produtos enable row level security;
create policy "Produtos ativos visíveis para todos"
  on produtos for select
  using (ativo = true);

-- Pedidos: apenas o service role acessa (sem RLS pública)
alter table pedidos enable row level security;

-- ============================================================
-- DADOS DE EXEMPLO
-- ============================================================
insert into produtos (nome, slug, descricao, preco, estoque, imagens, categoria)
values
  ('Camiseta Básica Preta', 'camiseta-basica-preta',
   'Camiseta 100% algodão, corte regular. Disponível nos tamanhos P ao GG.',
   4990, 100,
   array['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600'],
   'Roupas'),
  ('Tênis Casual Branco', 'tenis-casual-branco',
   'Tênis leve e confortável para o dia a dia. Solado antiderrapante.',
   18990, 50,
   array['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600'],
   'Calçados'),
  ('Mochila Minimalista', 'mochila-minimalista',
   'Mochila 20L em nylon resistente à água. Compartimento para notebook 15".',
   15990, 30,
   array['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600'],
   'Acessórios'),
  ('Óculos Redondo', 'oculos-redondo',
   'Armação metálica dourada com lentes anti-reflexo.',
   8990, 25,
   array['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600'],
   'Acessórios');
