import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-8xl text-brand-200 mb-4">404</p>
      <h1 className="font-display text-3xl text-stone-900 mb-3">Página não encontrada</h1>
      <p className="font-body text-stone-500 mb-8 max-w-sm">
        O conteúdo que você procura não existe ou foi removido.
      </p>
      <Link
        href="/"
        className="bg-brand-500 hover:bg-brand-600 text-white font-body font-medium px-8 py-3 rounded-full transition-colors"
      >
        Voltar à loja
      </Link>
    </div>
  )
}
