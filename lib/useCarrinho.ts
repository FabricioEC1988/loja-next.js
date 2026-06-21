'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CarrinhoState, Produto } from '@/types'

export const useCarrinho = create<CarrinhoState>()(
  persist(
    (set, get) => ({
      itens: [],

      adicionarItem: (produto: Produto) => {
        set((state) => {
          const existente = state.itens.find((i) => i.produto.id === produto.id)
          if (existente) {
            return {
              itens: state.itens.map((i) =>
                i.produto.id === produto.id
                  ? { ...i, quantidade: i.quantidade + 1 }
                  : i
              ),
            }
          }
          return { itens: [...state.itens, { produto, quantidade: 1 }] }
        })
      },

      removerItem: (produtoId: string) => {
        set((state) => ({
          itens: state.itens.filter((i) => i.produto.id !== produtoId),
        }))
      },

      alterarQuantidade: (produtoId: string, quantidade: number) => {
        if (quantidade <= 0) {
          get().removerItem(produtoId)
          return
        }
        set((state) => ({
          itens: state.itens.map((i) =>
            i.produto.id === produtoId ? { ...i, quantidade } : i
          ),
        }))
      },

      limparCarrinho: () => set({ itens: [] }),

      total: () =>
        get().itens.reduce((acc, item) => {
          const preco = item.produto.preco_promo ?? item.produto.preco
          return acc + preco * item.quantidade
        }, 0),

      totalItens: () =>
        get().itens.reduce((acc, item) => acc + item.quantidade, 0),
    }),
    {
      name: 'carrinho',
      // persiste apenas os itens, não as funções
      partialize: (state) => ({ itens: state.itens }),
    }
  )
)
