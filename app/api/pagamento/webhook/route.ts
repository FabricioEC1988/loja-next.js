import { NextRequest, NextResponse } from 'next/server'
import { createAdminSupabase } from '@/lib/supabase'
import crypto from 'crypto'
import MercadoPago from 'mercadopago'

// Verifica a assinatura do webhook do Mercado Pago
function verificarAssinatura(req: NextRequest, body: string): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET
  if (!secret) return true // pular verificação em dev sem secret

  const xSignature = req.headers.get('x-signature')
  const xRequestId = req.headers.get('x-request-id')
  const urlParams = new URL(req.url).searchParams
  const dataId = urlParams.get('data.id')

  if (!xSignature) return false

  const parts = xSignature.split(',')
  const ts = parts.find((p) => p.startsWith('ts='))?.split('=')[1]
  const v1 = parts.find((p) => p.startsWith('v1='))?.split('=')[1]

  if (!ts || !v1) return false

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`
  const hmac = crypto.createHmac('sha256', secret).update(manifest).digest('hex')

  return hmac === v1
}

// Mapa de status MP → status interno
function mapearStatus(mpStatus: string): string {
  const mapa: Record<string, string> = {
    approved: 'pago',
    rejected: 'cancelado',
    cancelled: 'cancelado',
    refunded: 'cancelado',
    pending: 'pendente',
    in_process: 'pendente',
  }
  return mapa[mpStatus] ?? 'pendente'
}

// POST /api/pagamento/webhook
export async function POST(req: NextRequest) {
  const body = await req.text()

  // Verificar assinatura
  if (!verificarAssinatura(req, body)) {
    return NextResponse.json({ erro: 'Assinatura inválida' }, { status: 401 })
  }

  let evento: { type: string; data: { id: string } }
  try {
    evento = JSON.parse(body)
  } catch {
    return NextResponse.json({ erro: 'JSON inválido' }, { status: 400 })
  }

  // Só processar notificações de pagamento
  if (evento.type !== 'payment') {
    return NextResponse.json({ ok: true })
  }

  try {
    const mp = new MercadoPago({ accessToken: process.env.MP_ACCESS_TOKEN! })
    const pagamento = await mp.payment.get({ id: Number(evento.data.id) })

    const pedidoId = pagamento.external_reference
    const statusInterno = mapearStatus(pagamento.status ?? 'pending')

    if (!pedidoId) {
      return NextResponse.json({ erro: 'external_reference ausente' }, { status: 400 })
    }

    const supabase = createAdminSupabase()
    await supabase
      .from('pedidos')
      .update({
        status: statusInterno,
        mp_pagamento_id: String(evento.data.id),
      })
      .eq('id', pedidoId)

    console.log(`Pedido ${pedidoId} atualizado para "${statusInterno}"`)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Erro no webhook MP:', err)
    return NextResponse.json({ erro: 'Erro interno' }, { status: 500 })
  }
}
