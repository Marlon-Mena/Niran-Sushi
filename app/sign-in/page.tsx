"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import {
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react"

import { useSignIn } from "@clerk/nextjs"

export default function SignInPage() {
  const router = useRouter()

  const {
    isLoaded,
    signIn,
    setActive,
  } = useSignIn()

  const [email, setEmail] =
    useState("")

  const [password, setPassword] =
    useState("")

  const [showPassword, setShowPassword] =
    useState(false)

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState("")

  async function handleLogin(
    e: React.FormEvent
  ) {
    e.preventDefault()

    if (!isLoaded) {
      console.log(
        "❌ Clerk ainda não carregou"
      )
      return
    }

    try {
      setLoading(true)
      setError("")

      console.log("📤 Tentando login...")

      const result =
        await signIn.create({
          identifier: email,
          password,
        })

      console.log(
        "✅ Resultado login:",
        result
      )

      if (
        result.status === "complete"
      ) {
        console.log(
          "✅ Sessão criada"
        )

        await setActive({
          session:
            result.createdSessionId,
        })

        console.log(
          "✅ Usuário autenticado"
        )

        router.push("/perfil")
      }

      await setActive({
        session:
          signIn.createdSessionId,
      })

      const me = await fetch(
        "/api/auth/me"
      )

      const user =
        await me.json()

      console.log("USER", user)

      router.push("/")
    } catch (err: any) {
      console.error(
        "❌ Erro login:",
        err
      )

      setError(
        err.errors?.[0]
          ?.longMessage ||
          "Erro ao fazer login"
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl">
        
        {/* LEFT */}
        <div
          className="
            hidden flex-1 flex-col justify-between
            border-r border-border/50
            bg-gradient-to-br
            from-primary/10
            via-background
            to-background
            p-12
            lg:flex
          "
        >
          <div>
            <h1 className="text-5xl font-black">
              Niran Sushi
            </h1>

            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Delivery premium com experiência moderna.
            </p>
          </div>

          <div className="space-y-5">
            <div className="rounded-3xl bg-card/60 p-6">
              <h2 className="text-xl font-bold">
                ✓ Acompanhe pedidos
              </h2>
            </div>

            <div className="rounded-3xl bg-card/60 p-6">
              <h2 className="text-xl font-bold">
                ✓ Promoções exclusivas
              </h2>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div
          className="
            flex w-full items-center justify-center
            px-4 py-10
            sm:px-6
            lg:w-[520px]
          "
        >
          <div className="w-full max-w-md">
            
            {/* MOBILE */}
            <div className="mb-10 text-center lg:hidden">
              <h1 className="text-4xl font-black">
                Niran Sushi
              </h1>

              <p className="mt-2 text-muted-foreground">
                Faça login para continuar
              </p>
            </div>

            {/* CARD */}
            <div
              className="
                rounded-3xl border border-border/50
                bg-card/60 p-6
                backdrop-blur-xl
                sm:p-8
              "
            >
              <div className="mb-8">
                <h2 className="text-3xl font-bold">
                  Fazer login
                </h2>

                <p className="mt-2 text-muted-foreground">
                  Acesse sua conta.
                </p>
              </div>

              <form
                onSubmit={handleLogin}
                className="space-y-5"
              >
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Email
                  </label>

                  <input
                    type="email"
                    value={email}
                    onChange={(e) =>
                      setEmail(
                        e.target.value
                      )
                    }
                    placeholder="Seu email"
                    className="
                      h-14 w-full rounded-2xl
                      border border-border
                      bg-background px-4
                      outline-none
                      transition-all
                      focus:border-primary
                    "
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Senha
                  </label>

                  <div className="relative">
                    <input
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      value={password}
                      onChange={(e) =>
                        setPassword(
                          e.target.value
                        )
                      }
                      placeholder="Sua senha"
                      className="
                        h-14 w-full rounded-2xl
                        border border-border
                        bg-background px-4 pr-14
                        outline-none
                        transition-all
                        focus:border-primary
                      "
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          !showPassword
                        )
                      }
                      className="
                        absolute right-4 top-1/2
                        -translate-y-1/2
                      "
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    className="
                      rounded-2xl border
                      border-destructive/30
                      bg-destructive/10
                      p-4 text-sm text-destructive
                    "
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="
                    flex h-14 w-full items-center
                    justify-center gap-2
                    rounded-2xl bg-primary
                    font-semibold
                    text-primary-foreground
                  "
                >
                  {loading
                    ? "Entrando..."
                    : "Entrar"}

                  <ArrowRight className="h-5 w-5" />
                </button>
              </form>

              <div className="mt-8 text-center">
                <p className="text-muted-foreground">
                  Não possui conta?
                </p>

                <Link
                  href="/sign-up"
                  className="
                    mt-2 inline-flex font-semibold
                    text-primary
                  "
                >
                  Criar conta
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}