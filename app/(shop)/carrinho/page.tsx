'use client'

import { useCarrinho } from '@/lib/useCarrinho'
import { formatarPreco } from '@/lib/utils'
import Image from 'next/image'
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import type { Metadata } from 'next'

export default function CarrinhoPage() {
  const { itens, removerItem, alterarQuantidade, total, totalItens } = useCarrinho()

  if (itens.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <ShoppingBag className="w-16 h-16 text-stone-300 mx-auto mb-6" />
        <h1 className="font-display text-3xl text-stone-900 mb-3">Carrinho vazio</h1>
        <p className="font-body text-stone-500 mb-8">
          Adicione produtos para continuar comprando.
        </p>
        <a
          href="/"
          className="inline-block bg-brand-500 hover:bg-brand-600 text-white font-body font-medium px-8 py-3 rounded-full transition-colors"
        >
          Ver Produtos
        </a>
      </div>
    )
  }

  async function finalizarPedido() {
    // TODO: coletar dados do cliente e chamar POST /api/pedidos
    alert('Integração com Mercado Pago em desenvolvimento!')
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-display text-3xl md:text-4xl text-stone-900 mb-10">
        Seu Carrinho ({totalItens()} {totalItens() === 1 ? 'item' : 'itens'})
      </h1>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Lista de itens */}
        <div className="md:col-span-2 space-y-4">
          {itens.map(({ produto, quantidade }) => {
            const preco = produto.preco_promo ?? produto.preco
            return (
              <div
                key={produto.id}
                className="flex gap-4 bg-white rounded-2xl p-4 shadow-sm border border-stone-100"
              >
                {/* Imagem */}
                <div className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-stone-100">
                  {produto.imagens[0] && (
                    <Image
                      src={produto.imagens[0]}
                      alt={produto.nome}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-body font-medium text-stone-900 truncate">{produto.nome}</h3>
                  <p className="font-body text-brand-600 font-semibold mt-1">
                    {formatarPreco(preco)}
                  </p>

                  {/* Quantidade */}
                  <div className="flex items-center gap-2 mt-3">
                    <button
                      onClick={() => alterarQuantidade(produto.id, quantidade - 1)}
                      className="w-7 h-7 rounded-full border border-stone-200 flex items-center justify-center hover:border-brand-400 transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-body text-sm w-6 text-center">{quantidade}</span>
                    <button
                      onClick={() => alterarQuantidade(produto.id, quantidade + 1)}
                      className="w-7 h-7 rounded-full border border-stone-200 flex items-center justify-center hover:border-brand-400 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Subtotal + remover */}
                <div className="flex flex-col items-end justify-between">
                  <button
                    onClick={() => removerItem(produto.id)}
                    className="text-stone-300 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <p className="font-body font-semibold text-stone-800">
                    {formatarPreco(preco * quantidade)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Resumo */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 h-fit sticky top-6">
          <h2 className="font-display text-xl text-stone-900 mb-6">Resumo</h2>
          <div className="space-y-3 mb-6">
            {itens.map(({ produto, quantidade }) => (
              <div key={produto.id} className="flex justify-between text-sm font-body text-stone-600">
                <span className="truncate mr-2">{produto.nome} × {quantidade}</span>
                <span className="flex-shrink-0">
                  {formatarPreco((produto.preco_promo ?? produto.preco) * quantidade)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-stone-100 pt-4 mb-6">
            <div className="flex justify-between font-body font-semibold text-stone-900">
              <span>Total</span>
              <span className="text-brand-600 text-lg">{formatarPreco(total())}</span>
            </div>
          </div>
          <button
            onClick={finalizarPedido}
            className="w-full bg-brand-500 hover:bg-brand-600 text-white font-body font-semibold py-3 rounded-full transition-colors"
          >
            Finalizar Pedido
          </button>
          <a
            href="/"
            className="block text-center text-sm font-body text-stone-400 hover:text-brand-500 mt-4 transition-colors"
          >
            Continuar comprando
          </a>
        </div>
      </div>
    </div>
  )
}
