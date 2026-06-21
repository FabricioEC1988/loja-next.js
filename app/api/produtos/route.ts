import { NextRequest, NextResponse } from 'next/server'
import { createAdminSupabase, createServerSupabase } from '@/lib/supabase'
import { z } from 'zod'
import { slugify } from '@/lib/utils'

// GET /api/produtos?categoria=Roupas&q=camiseta&limit=20&page=1
export async function GET(req: NextRequest) {
  const supabase = await createServerSupabase()
  const { searchParams } = new URL(req.url)

  const categoria = searchParams.get('categoria')
  const q = searchParams.get('q')
  const limit = Math.min(Number(searchParams.get('limit') ?? 20), 100)
  const page = Math.max(Number(searchParams.get('page') ?? 1), 1)
  const from = (page - 1) * limit
  const to = from + limit - 1

  let query = supabase
    .from('produtos')
    .select('*', { count: 'exact' })
    .eq('ativo', true)
    .range(from, to)
    .order('criado_em', { ascending: false })

  if (categoria) query = query.eq('categoria', categoria)
  if (q) query = query.ilike('nome', `%${q}%`)

  const { data, error, count } = await query

  if (error) {
    return NextResponse.json({ erro: error.message }, { status: 500 })
  }

  return NextResponse.json({
    produtos: data,
    total: count,
    pagina: page,
    totalPaginas: Math.ceil((count ?? 0) / limit),
  })
}

// POST /api/produtos — cria produto (use service role, proteja com autenticação admin)
const SchemaCriarProduto = z.object({
  nome: z.string().min(2),
  descricao: z.string().optional(),
  preco: z.number().int().positive(),
  preco_promo: z.number().int().positive().optional(),
  estoque: z.number().int().min(0).default(0),
  imagens: z.array(z.string().url()).default([]),
  categoria: z.string().optional(),
})

export async function POST(req: NextRequest) {
  // TODO: adicionar verificação de token admin aqui
  const body = await req.json()
  const parsed = SchemaCriarProduto.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ erros: parsed.error.flatten() }, { status: 400 })
  }

  const supabase = createAdminSupabase()
  const slug = slugify(parsed.data.nome)

  const { data, error } = await supabase
    .from('produtos')
    .insert({ ...parsed.data, slug })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ erro: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
