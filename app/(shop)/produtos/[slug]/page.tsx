import { createServerSupabase } from '@/lib/supabase'
import { formatarPreco } from '@/lib/utils'
import type { Produto } from '@/types'
import BotaoAdicionarCarrinho from '@/components/BotaoAdicionarCarrinho'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

export const revalidate = 60

interface Props {
  params: Promise<{ slug: string }>
}

async function getProduto(slug: string): Promise<Produto | null> {
  const supabase = await createServerSupabase()
  const { data } = await supabase
    .from('produtos')
    .select('*')
    .eq('slug', slug)
    .eq('ativo', true)
    .single()

  return data as Produto | null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const produto = await getProduto(slug)
  if (!produto) return {}
  return {
    title: produto.nome,
    description: produto.descricao ?? undefined,
  }
}

export default async function ProdutoPage({ params }: Props) {
  const { slug } = await params
  const produto = await getProduto(slug)

  if (!produto) notFound()

  const temPromo = produto.preco_promo !== null
  const precoFinal = produto.preco_promo ?? produto.preco
  const desconto = temPromo
    ? Math.round((1 - produto.preco_promo! / produto.preco) * 100)
    : 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Breadcrumb */}
      <nav className="text-sm font-body text-stone-400 mb-8">
        <a href="/" className="hover:text-brand-500 transition-colors">Início</a>
        {' / '}
        <span className="text-stone-700">{produto.nome}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
        {/* Imagem */}
        <div className="relative aspect-square bg-stone-100 rounded-2xl overflow-hidden">
          {produto.imagens[0] ? (
            <Image
              src={produto.imagens[0]}
              alt={produto.nome}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="flex items-center justify-center h-full text-stone-300">
              Sem imagem
            </div>
          )}
          {temPromo && (
            <span className="absolute top-4 left-4 bg-brand-500 text-white text-xs font-body font-semibold px-3 py-1 rounded-full">
              -{desconto}%
            </span>
          )}
        </div>

        {/* Infos */}
        <div className="flex flex-col">
          {produto.categoria && (
            <p className="text-brand-500 font-body text-xs tracking-widest uppercase mb-3">
              {produto.categoria}
            </p>
          )}
          <h1 className="font-display text-3xl md:text-4xl text-stone-900 mb-4">
            {produto.nome}
          </h1>

          {/* Preço */}
          <div className="flex items-baseline gap-3 mb-6">
            <span className="font-body text-3xl font-semibold text-stone-900">
              {formatarPreco(precoFinal)}
            </span>
            {temPromo && (
              <span className="font-body text-lg text-stone-400 line-through">
                {formatarPreco(produto.preco)}
              </span>
            )}
          </div>

          {produto.descricao && (
            <p className="font-body text-stone-600 leading-relaxed mb-8">
              {produto.descricao}
            </p>
          )}

          {/* Estoque */}
          <p className="font-body text-sm mb-6">
            {produto.estoque > 0 ? (
              <span className="text-emerald-600">✓ Em estoque ({produto.estoque} unidades)</span>
            ) : (
              <span className="text-red-500">✗ Fora de estoque</span>
            )}
          </p>

          <BotaoAdicionarCarrinho produto={produto} />
        </div>
      </div>
    </div>
  )
}
