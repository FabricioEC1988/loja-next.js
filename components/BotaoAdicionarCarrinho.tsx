'use client'

import { ShoppingBag, Check } from 'lucide-react'
import { useCarrinho } from '@/lib/useCarrinho'
import type { Produto } from '@/types'
import { useState } from 'react'
import { cn } from '@/lib/utils'

interface Props {
  produto: Produto
}

export default function BotaoAdicionarCarrinho({ produto }: Props) {
  const { adicionarItem } = useCarrinho()
  const [adicionado, setAdicionado] = useState(false)

  const semEstoque = produto.estoque === 0

  function handleClick() {
    if (semEstoque) return
    adicionarItem(produto)
    setAdicionado(true)
    setTimeout(() => setAdicionado(false), 2000)
  }

  return (
    <button
      onClick={handleClick}
      disabled={semEstoque}
      className={cn(
        'flex items-center justify-center gap-3 w-full py-4 rounded-full font-body font-semibold text-base',
        'transition-all duration-200 active:scale-[0.98]',
        semEstoque
          ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
          : adicionado
          ? 'bg-emerald-500 text-white'
          : 'bg-brand-500 hover:bg-brand-600 text-white shadow-md hover:shadow-lg'
      )}
    >
      {adicionado ? (
        <>
          <Check className="w-5 h-5" />
          Adicionado ao carrinho!
        </>
      ) : (
        <>
          <ShoppingBag className="w-5 h-5" />
          {semEstoque ? 'Produto esgotado' : 'Adicionar ao carrinho'}
        </>
      )}
    </button>
  )
}
