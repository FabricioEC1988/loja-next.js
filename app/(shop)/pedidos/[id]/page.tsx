import { createAdminSupabase } from '@/lib/supabase'
import { formatarPreco } from '@/lib/utils'
import type { Pedido } from '@/types'
import { CheckCircle, Clock, XCircle, Package } from 'lucide-react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
  searchParams: Promise<{ status?: string }>
}

export const metadata: Metadata = { title: 'Status do Pedido' }

const STATUS_CONFIG = {
  pago: {
    icon: CheckCircle,
    cor: 'text-emerald-500',
    bg: 'bg-emerald-50',
    titulo: 'Pedido confirmado!',
    descricao: 'Seu pagamento foi aprovado. Em breve você receberá a confirmação por e-mail.',
  },
  pendente: {
    icon: Clock,
    cor: 'text-amber-500',
    bg: 'bg-amber-50',
    titulo: 'Pagamento pendente',
    descricao: 'Aguardando confirmação do pagamento. Isso pode levar alguns minutos.',
  },
  cancelado: {
    icon: XCircle,
    cor: 'text-red-500',
    bg: 'bg-red-50',
    titulo: 'Pagamento não aprovado',
    descricao: 'Houve um problema com seu pagamento. Tente novamente ou use outro método.',
  },
  enviado: {
    icon: Package,
    cor: 'text-blue-500',
    bg: 'bg-blue-50',
    titulo: 'Pedido enviado!',
    descricao: 'Seu pedido está a caminho. Acompanhe o rastreio pelo e-mail enviado.',
  },
  entregue: {
    icon: CheckCircle,
    cor: 'text-emerald-600',
    bg: 'bg-emerald-50',
    titulo: 'Pedido entregue!',
    descricao: 'Esperamos que você tenha gostado. Obrigado pela sua compra!',
  },
}

export default async function PedidoStatusPage({ params }: Props) {
  const { id } = await params

  const supabase = createAdminSupabase()
  const { data } = await supabase
    .from('pedidos')
    .select('*')
    .eq('id', id)
    .single()

  if (!data) notFound()

  const pedido = data as Pedido
  const config = STATUS_CONFIG[pedido.status] ?? STATUS_CONFIG.pendente
  const Icon = config.icon

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      {/* Status */}
      <div className={`${config.bg} rounded-2xl p-8 text-center mb-8`}>
        <Icon className={`w-16 h-16 ${config.cor} mx-auto mb-4`} />
        <h1 className="font-display text-3xl text-stone-900 mb-2">{config.titulo}</h1>
        <p className="font-body text-stone-600">{config.descricao}</p>
      </div>

      {/* Detalhes */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6 mb-6">
        <h2 className="font-display text-xl text-stone-900 mb-4">Resumo do Pedido</h2>
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm font-body text-stone-500">
            <span>Nº do pedido</span>
            <span className="font-mono text-stone-700 text-xs">{pedido.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <div className="flex justify-between text-sm font-body text-stone-500">
            <span>Cliente</span>
            <span className="text-stone-700">{pedido.nome_cliente}</span>
          </div>
          <div className="flex justify-between text-sm font-body text-stone-500">
            <span>E-mail</span>
            <span className="text-stone-700">{pedido.email_cliente}</span>
          </div>
        </div>

        <div className="border-t border-stone-100 pt-4 space-y-2">
          {(pedido.itens as any[]).map((item, i) => (
            <div key={i} className="flex justify-between text-sm font-body">
              <span className="text-stone-600">{item.nome} × {item.quantidade}</span>
              <span className="text-stone-800 font-medium">
                {formatarPreco(item.preco_unitario * item.quantidade)}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-stone-100 mt-4 pt-4 flex justify-between font-body font-semibold">
          <span>Total</span>
          <span className="text-brand-600 text-lg">{formatarPreco(pedido.total)}</span>
        </div>
      </div>

      <div className="text-center">
        <a
          href="/"
          className="inline-block bg-brand-500 hover:bg-brand-600 text-white font-body font-medium px-8 py-3 rounded-full transition-colors"
        >
          Continuar comprando
        </a>
      </div>
    </div>
  )
}
