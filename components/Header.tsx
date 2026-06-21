'use client'

import Link from 'next/link'
import { ShoppingBag, Menu, X } from 'lucide-react'
import { useCarrinho } from '@/lib/useCarrinho'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

export default function Header() {
  const { totalItens } = useCarrinho()
  const [menuAberto, setMenuAberto] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const qtd = totalItens()

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-white/95 backdrop-blur-sm shadow-sm border-b border-stone-100'
          : 'bg-white border-b border-stone-100'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="font-display text-2xl text-stone-900 hover:text-brand-500 transition-colors">
            Minha<span className="text-brand-500">Loja</span>
          </Link>

          {/* Nav desktop */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className="font-body text-sm text-stone-600 hover:text-brand-500 transition-colors">
              Início
            </Link>
            <Link href="/?categoria=Roupas" className="font-body text-sm text-stone-600 hover:text-brand-500 transition-colors">
              Roupas
            </Link>
            <Link href="/?categoria=Calçados" className="font-body text-sm text-stone-600 hover:text-brand-500 transition-colors">
              Calçados
            </Link>
            <Link href="/?categoria=Acessórios" className="font-body text-sm text-stone-600 hover:text-brand-500 transition-colors">
              Acessórios
            </Link>
          </nav>

          {/* Ações */}
          <div className="flex items-center gap-3">
            {/* Carrinho */}
            <Link
              href="/carrinho"
              className="relative p-2 text-stone-700 hover:text-brand-500 transition-colors"
              aria-label="Carrinho"
            >
              <ShoppingBag className="w-5 h-5" />
              {qtd > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-brand-500 text-white text-[10px] font-body font-bold rounded-full flex items-center justify-center px-1">
                  {qtd > 99 ? '99+' : qtd}
                </span>
              )}
            </Link>

            {/* Menu mobile */}
            <button
              onClick={() => setMenuAberto(!menuAberto)}
              className="md:hidden p-2 text-stone-700 hover:text-brand-500 transition-colors"
              aria-label="Menu"
            >
              {menuAberto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu mobile dropdown */}
      {menuAberto && (
        <div className="md:hidden border-t border-stone-100 bg-white px-4 py-4 space-y-3">
          {['/', '/?categoria=Roupas', '/?categoria=Calçados', '/?categoria=Acessórios'].map(
            (href, i) => {
              const labels = ['Início', 'Roupas', 'Calçados', 'Acessórios']
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuAberto(false)}
                  className="block font-body text-stone-700 hover:text-brand-500 transition-colors py-1"
                >
                  {labels[i]}
                </Link>
              )
            }
          )}
        </div>
      )}
    </header>
  )
}
