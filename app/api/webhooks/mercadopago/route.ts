// app/api/webhooks/mercadopago/route.ts
import { NextResponse }              from 'next/server'
import { Payment }                   from 'mercadopago'
import { mpClient }                  from '@/lib/mercadopago/client'
import { validateWebhookSignature }  from '@/lib/mercadopago/webhook'
import { sql }                       from '@/lib/database'

export async function POST(req: Request) {
  try {
    const rawBody    = await req.text()
    const body       = JSON.parse(rawBody)
    const xSignature = req.headers.get('x-signature')
    const xRequestId = req.headers.get('x-request-id')

    // 1. Valida autenticidade do webhook
    const isValid = validateWebhookSignature(
      xSignature,
      xRequestId,
      body.data?.id,
      rawBody
    )

    if (!isValid) {
      console.warn('[WEBHOOK MP] Assinatura inválida')
      return NextResponse.json(
        { error: 'Assinatura inválida' },
        { status: 401 }
      )
    }

    // 2. Processa apenas eventos de pagamento
    if (body.type !== 'payment') {
      return NextResponse.json({ received: true })
    }

    // 3. Busca detalhes do pagamento na API do MP
    const mpPayment = new Payment(mpClient)
    const payment   = await mpPayment.get({ id: body.data.id })

    const orderId   = payment.metadata?.order_id
    const status    = payment.status
    const externalId = String(payment.id)

    if (!orderId) {
      console.warn('[WEBHOOK MP] order_id ausente no metadata')
      return NextResponse.json({ received: true })
    }

    // 4. Atualiza o pagamento no banco
    if (status === 'approved') {
      await sql`
        UPDATE payments
        SET
          status       = 'confirmado',
          confirmed_at = NOW(),
          updated_at   = NOW()
        WHERE external_id = ${externalId}
      `

      // Atualiza o pedido para confirmado
      await sql`
        UPDATE orders
        SET
          status       = 'confirmado',
          confirmed_at = NOW(),
          updated_at   = NOW()
        WHERE id = ${orderId}
      `

      // 5. Dispara os workers de forma assíncrona
      // Não await — o webhook precisa responder rápido
      triggerWorkers(orderId, externalId).catch(err =>
        console.error('[WEBHOOK MP] Erro ao disparar workers:', err)
      )
    }

    if (status === 'rejected') {
      await sql`
        UPDATE payments
        SET
          status         = 'recusado',
          failure_reason = ${payment.status_detail ?? 'Pagamento recusado'},
          updated_at     = NOW()
        WHERE external_id = ${externalId}
      `
    }

    // 6. Responde imediatamente ao MP — obrigatório em até 5 segundos
    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('[WEBHOOK MP]', error)
    // Retorna 200 mesmo em erro interno para o MP não retentar infinitamente
    return NextResponse.json({ received: true })
  }
}

async function triggerWorkers(orderId: string, paymentId: string) {
  const workerUrl = process.env.RAILWAY_WORKER_URL

  if (!workerUrl) {
    // Fallback: loga no terminal (comportamento MVP)
    console.log(`[WORKER] Pedido confirmado: ${orderId} | Pagamento: ${paymentId}`)
    return
  }

  await fetch(`${workerUrl}/jobs/processar-pedido`, {
    method:  'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${process.env.INTERNAL_API_SECRET}`,
    },
    body: JSON.stringify({ orderId, paymentId }),
  })
}