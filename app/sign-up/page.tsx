"use client"

import { useState } from "react"
import { useSignUp, useClerk } from "@clerk/nextjs"

export default function SignUpDebugPage() {
  const { signUp } = useSignUp()
  const { setActive } = useClerk()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [step, setStep] = useState<"register" | "verify">(
    "register"
  )

  const logEverything = (
    title: string,
    data: any
  ) => {
    console.log("")
    console.log("================================")
    console.log(title)
    console.log("================================")
    console.log(data)
  }

  async function handleRegister(
    e: React.FormEvent
  ) {
    e.preventDefault()

    try {
      logEverything("SIGNUP OBJECT", signUp)

      logEverything(
        "SIGNUP PROPERTIES",
        Object.getOwnPropertyNames(
          Object.getPrototypeOf(signUp)
        )
      )

      logEverything(
        "VERIFICATIONS",
        signUp.verifications
      )

      logEverything(
        "VERIFICATION KEYS",
        Object.keys(
          signUp.verifications || {}
        )
      )

      const result = await signUp.create({
        emailAddress: email,
        password,
      })

      logEverything(
        "RESULTADO CREATE",
        result
      )

      logEverything(
        "STATUS APÓS CREATE",
        signUp.status
      )

      logEverything(
        "MISSING FIELDS",
        signUp.missingFields
      )

      logEverything(
        "UNVERIFIED FIELDS",
        signUp.unverifiedFields
      )

      logEverything(
        "REQUIRED FIELDS",
        signUp.requiredFields
      )

      logEverything(
        "EMAIL",
        signUp.emailAddress
      )

      logEverything(
        "CREATED SESSION",
        signUp.createdSessionId
      )

      logEverything(
        "CREATED USER",
        signUp.createdUserId
      )

      const verifications =
        signUp.verifications as any

      if (verifications.sendEmailCode) {
        logEverything(
          "ENVIANDO EMAIL CODE",
          "OK"
        )

        const sendResult =
          await verifications.sendEmailCode()

        logEverything(
          "RESULT SEND EMAIL",
          sendResult
        )

        setStep("verify")
      } else {
        console.error(
          "sendEmailCode NÃO EXISTE"
        )
      }
    } catch (err: any) {
      console.error("")
      console.error(
        "================================"
      )
      console.error("ERRO REGISTER")
      console.error(
        "================================"
      )
      console.error(err)

      console.error(
        JSON.stringify(
          err,
          Object.getOwnPropertyNames(
            err
          ),
          2
        )
      )
    }
  }

  async function handleVerify(
    e: React.FormEvent
  ) {
    e.preventDefault()

    try {
      const verifications =
        signUp.verifications as any

      logEverything(
        "INICIANDO VERIFY",
        code
      )

      const verifyResult =
        await verifications.verifyEmailCode({
          code,
        })

      logEverything(
        "VERIFY RESULT",
        verifyResult
      )

      logEverything(
        "STATUS APÓS VERIFY",
        signUp.status
      )

      logEverything(
        "SESSION ID",
        signUp.createdSessionId
      )

      logEverything(
        "USER ID",
        signUp.createdUserId
      )

      if (
        !signUp.createdSessionId
      ) {
        console.error(
          "SEM SESSION ID"
        )
        return
      }

      await setActive({
        session:
          signUp.createdSessionId,
      })

      console.log("")
      console.log(
        "================================"
      )
      console.log(
        "SESSION ATIVADA COM SUCESSO"
      )
      console.log(
        "================================"
      )

      const syncResponse =
        await fetch(
          "/api/auth/sync",
          {
            method: "POST",
          }
        )

      console.log("")
      console.log(
        "================================"
      )
      console.log("SYNC STATUS")
      console.log(
        "================================"
      )
      console.log(
        syncResponse.status
      )

      const syncText =
        await syncResponse.text()

      console.log("")
      console.log(
        "================================"
      )
      console.log("SYNC RESPONSE")
      console.log(
        "================================"
      )
      console.log(syncText)

      alert(
        `SYNC STATUS: ${syncResponse.status}

${syncText}`
      )
    } catch (err: any) {
      console.error("")
      console.error(
        "================================"
      )
      console.error("ERRO VERIFY")
      console.error(
        "================================"
      )
      console.error(err)

      console.error(
        JSON.stringify(
          err,
          Object.getOwnPropertyNames(
            err
          ),
          2
        )
      )
    }
  }

  return (
    <div
      style={{
        maxWidth: 500,
        margin: "50px auto",
      }}
    >
      <h1>DEBUG CLERK</h1>

      {step === "register" && (
        <form
          onSubmit={
            handleRegister
          }
        >
          <input
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(
                e.target.value
              )
            }
          />

          <br />
          <br />

          <input
            placeholder="Senha"
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(
                e.target.value
              )
            }
          />

          <br />
          <br />

          <div id="clerk-captcha" />

          <br />

          <button
            type="submit"
          >
            Criar Conta
          </button>
        </form>
      )}

      {step === "verify" && (
        <form
          onSubmit={
            handleVerify
          }
        >
          <input
            placeholder="Código"
            value={code}
            onChange={(e) =>
              setCode(
                e.target.value
              )
            }
          />

          <br />
          <br />

          <button
            type="submit"
          >
            Verificar
          </button>
        </form>
      )}
    </div>
  )
}