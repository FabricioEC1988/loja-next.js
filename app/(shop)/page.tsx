import { createServerSupabase } from '@/lib/supabase'
import type { Produto } from '@/types'
import CardProduto from '@/components/CardProduto'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Home',
}

// Revalida a cada 60 segundos (ISR)
export const revalidate = 60

async function getProdutos(): Promise<Produto[]> {
  const supabase = await createServerSupabase()
  const { data, error } = await supabase
    .from('produtos')
    .select('*')
    .eq('ativo', true)
    .order('criado_em', { ascending: false })

  if (error) {
    console.error('Erro ao buscar produtos:', error)
    return []
  }

  return data as Produto[]
}

export default async function HomePage() {
  const produtos = await getProdutos()

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-stone-900 text-white">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 md:py-48">
          <p className="text-brand-400 font-body text-sm tracking-[0.2em] uppercase mb-4 opacity-0 animate-fade-up animate-fill-both">
            Nova Coleção
          </p>
          <h1 className="font-display text-5xl md:text-7xl leading-tight mb-6 opacity-0 animate-fade-up animate-fill-both animate-delay-100">
            Estilo que<br />
            <span className="text-brand-400">fala por você</span>
          </h1>
          <p className="font-body text-stone-300 text-lg max-w-md mb-8 opacity-0 animate-fade-up animate-fill-both animate-delay-200">
            Produtos selecionados com qualidade e entrega rápida para todo o Brasil.
          </p>
          <a
            href="#produtos"
            className="inline-block bg-brand-500 hover:bg-brand-600 text-white font-body font-medium px-8 py-3 rounded-full transition-colors opacity-0 animate-fade-up animate-fill-both animate-delay-300"
          >
            Ver Coleção
          </a>
        </div>
      </section>

      {/* Grid de produtos */}
      <section id="produtos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-10">
          <h2 className="font-display text-3xl md:text-4xl text-stone-900">
            Produtos em Destaque
          </h2>
          <span className="text-stone-500 font-body text-sm">
            {produtos.length} produtos
          </span>
        </div>

        {produtos.length === 0 ? (
          <div className="text-center py-20 text-stone-400 font-body">
            Nenhum produto disponível no momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {produtos.map((produto, i) => (
              <CardProduto key={produto.id} produto={produto} index={i} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
