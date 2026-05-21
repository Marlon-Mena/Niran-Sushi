// app/api/pedidos/route.ts
import { NextResponse } from 'next/server'
import { getCustomerById } from '@/lib/database/queries/customer'
import {
  getAllOrders,
  getOrdersByCustomerId,
  createOrder,
} from '@/lib/database/queries/orders'
import { validateCustomerAndAddress } from '@/lib/database/validate-order-deps'
import type { CreateOrderInput } from '@/types/database'

// GET /api/pedidos
// Query param ?customer_id=uuid filtra por cliente
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const customerId = searchParams.get('customer_id')

    if (customerId) {
      const customer = await getCustomerById(customerId)
      if (!customer) {
        return NextResponse.json(
          { error: 'Cliente não encontrado' },
          { status: 404 }
        )
      }

      const orders = await getOrdersByCustomerId(customerId)
      return NextResponse.json(orders)
    }

    const orders = await getAllOrders()
    return NextResponse.json(orders)
  } catch (error) {
    console.error('[GET /api/pedidos]', error)
    return NextResponse.json(
      { error: 'Erro ao buscar pedidos' },
      { status: 500 }
    )
  }
}

// POST /api/pedidos
export async function POST(req: Request) {
  try {
    const body: CreateOrderInput = await req.json()

    if (!body.customer_id || !body.address_id) {
      return NextResponse.json(
        { error: 'Cliente e endereço são obrigatórios' },
        { status: 400 }
      )
    }

    if (body.subtotal === undefined || body.subtotal < 0) {
      return NextResponse.json(
        { error: 'Subtotal é obrigatório e deve ser maior ou igual a zero' },
        { status: 400 }
      )
    }

    if (body.delivery_fee !== undefined && body.delivery_fee < 0) {
      return NextResponse.json(
        { error: 'Taxa de entrega deve ser maior ou igual a zero' },
        { status: 400 }
      )
    }

    const deps = await validateCustomerAndAddress(
      body.customer_id,
      body.address_id
    )
    if (!deps.ok) {
      return NextResponse.json(
        { error: deps.error },
        { status: deps.status }
      )
    }

    const order = await createOrder(body)
    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('[POST /api/pedidos]', error)
    return NextResponse.json(
      { error: 'Erro ao criar pedido' },
      { status: 500 }
    )
  }
}
