import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { sql } from '@/lib/database'

export async function POST() {
  try {
    console.log('================================')
    console.log('SYNC INICIADO')
    console.log('================================')

    const { userId } = await auth()

    console.log('USER ID:', userId)

    if (!userId) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    const clerkUser = await currentUser()

    console.log('CLERK USER:', {
      id: clerkUser?.id,
      fullName: clerkUser?.fullName,
      username: clerkUser?.username,
      emails: clerkUser?.emailAddresses,
    })

    if (!clerkUser) {
      return NextResponse.json(
        { error: 'Usuário não encontrado no Clerk' },
        { status: 404 }
      )
    }

    console.log('VERIFICANDO EXISTÊNCIA')

    const existing = await sql`
      SELECT id
      FROM users
      WHERE clerk_user_id = ${userId}
      LIMIT 1
    `

    console.log('RESULTADO SELECT:', existing)

    if (existing.length > 0) {
      console.log('USUÁRIO JÁ EXISTE')

      return NextResponse.json({
        synced: true,
        created: false,
      })
    }

    console.log('VAI INSERIR NO BANCO')

    const email =
      clerkUser.emailAddresses?.[0]?.emailAddress ??
      null

    const name =
      clerkUser.fullName ??
      clerkUser.username ??
      'Usuário'

    console.log({
      clerk_user_id: userId,
      name,
      email,
    })

    await sql`
      INSERT INTO users (
        clerk_user_id,
        name,
        email,
        role,
        is_active
      )
      VALUES (
        ${userId},
        ${name},
        ${email},
        'garcom',
        true
      )
    `

    console.log('INSERIU NO BANCO')

    return NextResponse.json({
      synced: true,
      created: true,
    })
  } catch (error) {
    console.error(
      '[POST /api/auth/sync]',
      error
    )

    return NextResponse.json(
      {
        error: 'Erro ao sincronizar usuário',
        details:
          error instanceof Error
            ? error.message
            : String(error),
        raw: String(error),
      },
      { status: 500 }
    )
  }
}