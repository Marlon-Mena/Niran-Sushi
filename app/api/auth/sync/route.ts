// app/api/auth/sync/route.ts

import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse }      from 'next/server'
import { sql }               from '@/lib/database'

// Chamada uma vez após o login do Clerk
// Garante que o usuário existe na tabela users do banco
export async function POST() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    const clerkUser = await currentUser()

    if (!clerkUser) {
      return NextResponse.json(
        { error: 'Usuário não encontrado no Clerk' },
        { status: 404 }
      )
    }

    // Verifica se o usuário já existe no banco
    const existing = await sql`
      SELECT id FROM users
      WHERE clerk_user_id = ${userId}
      LIMIT 1
    `

    if (existing.length > 0) {
      return NextResponse.json({ synced: true, created: false })
    }

    // Cria o usuário no banco na primeira vez
    // Role padrão 'garcom' — admin promove depois
    await sql`
      INSERT INTO users (
        clerk_user_id,
        name,
        email,
        role
      ) VALUES (
        ${userId},
        ${clerkUser.fullName ?? clerkUser.username ?? 'Usuário'},
        ${clerkUser.emailAddresses[0]?.emailAddress ?? null},
        'garcom'
      )
    `

    return NextResponse.json({ synced: true, created: true })

  } catch (error) {
    console.error('[POST /api/auth/sync]', error)
    return NextResponse.json(
      { error: 'Erro ao sincronizar usuário' },
      { status: 500 }
    )
  }
}