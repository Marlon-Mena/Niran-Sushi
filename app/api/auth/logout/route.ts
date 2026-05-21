import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'

export async function POST() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Nenhuma sessão ativa' },
        { status: 401 }
      )
    }

    // O logout real é feito no client com signOut()
    return NextResponse.json({ 
      success: true,
      message: 'Pronto para logout'
    })
  } catch (error) {
    console.error('[POST /api/auth/logout]', error)
    return NextResponse.json(
      { error: 'Erro ao fazer logout' },
      { status: 500 }
    )
  }
}