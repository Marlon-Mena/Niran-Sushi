// app/api/auth/me/route.ts
import { auth }       from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { sql }          from '@/lib/database'

export async function GET() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    const rows = await sql`
      SELECT id, name, email, role, is_active
      FROM users
      WHERE clerk_user_id = ${userId}
      LIMIT 1
    `

    if (!rows[0]) {
      return NextResponse.json(
        { error: 'Usuário não sincronizado' },
        { status: 404 }
      )
    }

    return NextResponse.json(rows[0])

  } catch (error) {
    console.error('[GET /api/auth/me]', error)
    return NextResponse.json(
      { error: 'Erro ao buscar usuário' },
      { status: 500 }
    )
  }
}