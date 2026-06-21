// ============================================================
// Tipos do banco de dados (espelham as tabelas do Supabase)
// ============================================================

export type Produto = {
  id: string
  criado_em: string
  nome: string
  slug: string
  descricao: string | null
  preco: number        // em centavos (ex: 9990 = R$ 99,90)
  preco_promo: number | null
  estoque: number
  imagens: string[]    // array de URLs públicas do Supabase Storage
  categoria: string | null
  ativo: boolean
}

export type Pedido = {
  id: string
  criado_em: string
  status: 'pendente' | 'pago' | 'enviado' | 'entregue' | 'cancelado'
  total: number
  nome_cliente: string
  email_cliente: string
  telefone_cliente: string | null
  endereco: EnderecoEntrega
  itens: ItemPedido[]
  mp_preferencia_id: string | null
  mp_pagamento_id: string | null
}

export type ItemPedido = {
  produto_id: string
  nome: string
  preco_unitario: number
  quantidade: number
  imagem: string | null
}

export type EnderecoEntrega = {
  cep: string
  logradouro: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string
  uf: string
}

// ============================================================
// Tipos do carrinho (estado local, não persistido no banco)
// ============================================================

export type ItemCarrinho = {
  produto: Produto
  quantidade: number
}

export type CarrinhoState = {
  itens: ItemCarrinho[]
  adicionarItem: (produto: Produto) => void
  removerItem: (produtoId: string) => void
  alterarQuantidade: (produtoId: string, quantidade: number) => void
  limparCarrinho: () => void
  total: () => number
  totalItens: () => number
}
