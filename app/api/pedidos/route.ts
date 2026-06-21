import { NextRequest, NextResponse } from 'next/server'
import { createAdminSupabase } from '@/lib/supabase'
import { z } from 'zod'
import MercadoPago from 'mercadopago'

const SchemaEndereco = z.object({
  cep: z.string().length(8),
  logradouro: z.string(),
  numero: z.string(),
  complemento: z.string().optional(),
  bairro: z.string(),
  cidade: z.string(),
  uf: z.string().length(2),
})

const SchemaCriarPedido = z.object({
  nome_cliente: z.string().min(2),
  email_cliente: z.string().email(),
  telefone_cliente: z.string().optional(),
  endereco: SchemaEndereco,
  itens: z.array(
    z.object({
      produto_id: z.string().uuid(),
      quantidade: z.number().int().positive(),
    })
  ).min(1),
})

// POST /api/pedidos
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = SchemaCriarPedido.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ erros: parsed.error.flatten() }, { status: 400 })
  }

  const supabase = createAdminSupabase()
  const { itens, ...dadosCliente } = parsed.data

  // 1. Buscar produtos e calcular total
  const produtoIds = itens.map((i) => i.produto_id)
  const { data: produtos, error: erroProdutos } = await supabase
    .from('produtos')
    .select('id, nome, preco, preco_promo, imagens, estoque')
    .in('id', produtoIds)
    .eq('ativo', true)

  if (erroProdutos || !produtos?.length) {
    return NextResponse.json({ erro: 'Produtos não encontrados' }, { status: 400 })
  }

  const itensPedido = itens.map((item) => {
    const produto = produtos.find((p) => p.id === item.produto_id)
    if (!produto) throw new Error(`Produto ${item.produto_id} não encontrado`)
    return {
      produto_id: produto.id,
      nome: produto.nome,
      preco_unitario: produto.preco_promo ?? produto.preco,
      quantidade: item.quantidade,
      imagem: produto.imagens[0] ?? null,
    }
  })

  const total = itensPedido.reduce(
    (acc, i) => acc + i.preco_unitario * i.quantidade,
    0
  )

  // 2. Criar pedido no banco
  const { data: pedido, error: erroPedido } = await supabase
    .from('pedidos')
    .insert({ ...dadosCliente, itens: itensPedido, total })
    .select()
    .single()

  if (erroPedido) {
    return NextResponse.json({ erro: erroPedido.message }, { status: 500 })
  }

  // 3. Criar preferência no Mercado Pago
  const mp = new MercadoPago({ accessToken: process.env.MP_ACCESS_TOKEN! })
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!

  const preferencia = await mp.preference.create({
    external_reference: pedido.id,
    items: itensPedido.map((i) => ({
      id: i.produto_id,
      title: i.nome,
      unit_price: i.preco_unitario / 100, // MP usa reais, não centavos
      quantity: i.quantidade,
      currency_id: 'BRL',
    })),
    payer: {
      name: dadosCliente.nome_cliente,
      email: dadosCliente.email_cliente,
    },
    back_urls: {
      success: `${appUrl}/pedidos/${pedido.id}/sucesso`,
      failure: `${appUrl}/pedidos/${pedido.id}/falha`,
      pending: `${appUrl}/pedidos/${pedido.id}/pendente`,
    },
    auto_return: 'approved',
    notification_url: `${appUrl}/api/pagamento/webhook`,
  })

  // 4. Salvar ID da preferência MP no pedido
  await supabase
    .from('pedidos')
    .update({ mp_preferencia_id: preferencia.id })
    .eq('id', pedido.id)

  return NextResponse.json({
    pedido_id: pedido.id,
    checkout_url: preferencia.init_point, // URL para redirecionar o cliente
  }, { status: 201 })
}
