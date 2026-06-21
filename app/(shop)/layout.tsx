import Header from '@/components/Header'

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <footer className="border-t border-stone-200 mt-24 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-stone-500 text-sm font-body">
            © {new Date().getFullYear()} Minha Loja · Todos os direitos reservados
          </p>
        </div>
      </footer>
    </>
  )
}
