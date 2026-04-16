'use client'
import React from 'react'
import { useSignIn } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

export default function ForgotPassword() {
  const { signIn, isLoaded } = useSignIn()
  const router = useRouter()

  const [emailAddress, setEmailAddress] = React.useState('')
  const [code, setCode] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [codeSent, setCodeSent] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [loading, setLoading] = React.useState(false)

  function clerkErrorsToMap(err: unknown): Record<string, string> {
    if (
      err &&
      typeof err === 'object' &&
      'errors' in err &&
      Array.isArray((err as any).errors)
    ) {
      return Object.fromEntries(
        (err as any).errors.map((e: any) => [e.meta?.paramName ?? 'general', e.longMessage ?? e.message])
      )
    }
    return { general: String(err) }
  }

  async function sendCode(e: React.FormEvent) {
    e.preventDefault()
    if (!isLoaded) return
    setErrors({})
    setLoading(true)

    try {
      await signIn.create({ identifier: emailAddress })
      await signIn.prepareFirstFactor({ strategy: 'reset_password_email_code', emailAddressId: signIn.supportedFirstFactors!.find(f => f.strategy === 'reset_password_email_code')!.emailAddressId })
      setCodeSent(true)
    } catch (err) {
      setErrors(clerkErrorsToMap(err))
    } finally {
      setLoading(false)
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault()
    if (!isLoaded) return
    setErrors({})
    setLoading(true)

    try {
      await signIn.attemptFirstFactor({ strategy: 'reset_password_email_code', code })
    } catch (err) {
      setErrors(clerkErrorsToMap(err))
    } finally {
      setLoading(false)
    }
  }

  async function submitNewPassword(e: React.FormEvent) {
    e.preventDefault()
    if (!isLoaded) return
    setErrors({})
    setLoading(true)

    try {
      const result = await signIn.resetPassword({ password })

      if (result.status === 'complete') {
        router.push('/')
      } else if (result.status === 'needs_second_factor') {
        // handle MFA
      } else {
        setErrors({ general: `Unexpected status: ${result.status}` })
      }
    } catch (err) {
      setErrors(clerkErrorsToMap(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>Forgot Password?</h1>

      {errors.general && <p style={{ color: 'red' }}>{errors.general}</p>}

      {!codeSent && (
        <form onSubmit={sendCode}>
          <label htmlFor="emailAddress">Provide your email address</label>
          <input
            id="emailAddress"
            type="email"
            placeholder="e.g john@doe.com"
            value={emailAddress}
            onChange={(e) => setEmailAddress(e.target.value)}
          />
          {errors.email_address && <p>{errors.email_address}</p>}
          {errors.identifier && <p>{errors.identifier}</p>}
          <button type="submit" disabled={loading}>
            Send password reset code
          </button>
        </form>
      )}

      {codeSent && signIn?.status !== 'needs_new_password' && (
        <form onSubmit={verifyCode}>
          <label htmlFor="code">Enter the password reset code sent to your email</label>
          <input id="code" type="text" value={code} onChange={(e) => setCode(e.target.value)} />
          {errors.code && <p>{errors.code}</p>}
          <button type="submit" disabled={loading}>
            Verify code
          </button>
        </form>
      )}

      {signIn?.status === 'needs_new_password' && (
        <form onSubmit={submitNewPassword}>
          <label htmlFor="password">Enter your new password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errors.password && <p>{errors.password}</p>}
          <button type="submit" disabled={loading}>
            Set new password
          </button>
        </form>
      )}
    </div>
  )
}