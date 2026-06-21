'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import type { Produto } from '@/types'
import { formatarPreco, cn } from '@/lib/utils'
import { useCarrinho } from '@/lib/useCarrinho'
import { useState } from 'react'

interface Props {
  produto: Produto
  index?: number
}

export default function CardProduto({ produto, index = 0 }: Props) {
  const { adicionarItem } = useCarrinho()
  const [adicionado, setAdicionado] = useState(false)

  const temPromo = produto.preco_promo !== null
  const precoFinal = produto.preco_promo ?? produto.preco
  const desconto = temPromo
    ? Math.round((1 - produto.preco_promo! / produto.preco) * 100)
    : 0

  function handleAdicionar(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    adicionarItem(produto)
    setAdicionado(true)
    setTimeout(() => setAdicionado(false), 1500)
  }

  return (
    <Link
      href={`/produtos/${produto.slug}`}
      className={cn(
        'group block bg-white rounded-2xl overflow-hidden border border-stone-100',
        'shadow-sm hover:shadow-md transition-all duration-300',
        'opacity-0 animate-fade-up animate-fill-both',
      )}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Imagem */}
      <div className="relative aspect-square bg-stone-100 overflow-hidden">
        {produto.imagens[0] ? (
          <Image
            src={produto.imagens[0]}
            alt={produto.nome}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-stone-300 text-sm font-body">
            Sem imagem
          </div>
        )}

        {/* Badge promoção */}
        {temPromo && (
          <span className="absolute top-3 left-3 bg-brand-500 text-white text-xs font-body font-semibold px-2.5 py-1 rounded-full">
            -{desconto}%
          </span>
        )}

        {/* Sem estoque */}
        {produto.estoque === 0 && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="bg-stone-800 text-white text-xs font-body px-3 py-1.5 rounded-full">
              Esgotado
            </span>
          </div>
        )}

        {/* Botão rápido de adicionar */}
        {produto.estoque > 0 && (
          <button
            onClick={handleAdicionar}
            className={cn(
              'absolute bottom-3 right-3 font-body text-xs font-semibold px-3 py-2 rounded-full',
              'flex items-center gap-1.5 transition-all duration-200',
              'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100',
              adicionado
                ? 'bg-emerald-500 text-white'
                : 'bg-white text-stone-800 shadow-md hover:bg-brand-500 hover:text-white'
            )}
            aria-label="Adicionar ao carrinho"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {adicionado ? 'Adicionado!' : 'Adicionar'}
          </button>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        {produto.categoria && (
          <p className="text-[10px] font-body tracking-widest uppercase text-stone-400 mb-1">
            {produto.categoria}
          </p>
        )}
        <h3 className="font-body font-medium text-stone-900 leading-snug line-clamp-2 mb-2 group-hover:text-brand-600 transition-colors">
          {produto.nome}
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="font-body font-semibold text-stone-900">
            {formatarPreco(precoFinal)}
          </span>
          {temPromo && (
            <span className="font-body text-xs text-stone-400 line-through">
              {formatarPreco(produto.preco)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
