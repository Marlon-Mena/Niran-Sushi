import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import jwt from 'jsonwebtoken'

export async function POST() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const secret = process.env.JWT_SECRET
    if (!secret) {
      return NextResponse.json(
        { error: 'JWT_SECRET não está definida' },
        { status: 500 }
      )
    }

    const token = jwt.sign({ sub: userId }, secret, { expiresIn: '1h' })

    return NextResponse.json({ token })
  } catch (error) {
    console.error('[POST /api/auth/token]', error)
    return NextResponse.json(
      { error: 'Erro ao gerar JWT' },
      { status: 500 }
    )
  }
}
