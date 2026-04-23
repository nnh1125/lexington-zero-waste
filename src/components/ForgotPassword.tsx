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
  const [confirm, setConfirm] = React.useState('')
  const [codeSent, setCodeSent] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [loading, setLoading] = React.useState(false)

  function clerkErrorsToMap(err: unknown): Record<string, string> {
    if (
      err &&
      typeof err === 'object' &&
      'errors' in err &&
      Array.isArray((err as { errors: unknown[] }).errors)
    ) {
      const entries = (err as { errors: { meta?: { paramName?: string }; longMessage?: string; message?: string }[] }).errors
      return Object.fromEntries(
        entries.map((e) => [e.meta?.paramName ?? 'general', e.longMessage ?? e.message ?? ''])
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
      {errors.general && <p style={{ color: 'red' }}>{errors.general}</p>}

      {!codeSent && (
        <form onSubmit={sendCode}
          className='flex flex-col'>
          <label htmlFor="emailAddress" className='font-display'>Email address</label>
          <input
            id="emailAddress"
            type="email"
            placeholder="e.g john@doe.com"
            value={emailAddress}
            onChange={(e) => setEmailAddress(e.target.value)}
            className='rounded-md border-(--primary) border-2'
          />
          {errors.email_address && <p>{errors.email_address}</p>}
          {errors.identifier && <p>{errors.identifier}</p>}
          <button type="submit" disabled={loading}
            className='text-[32px] w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px] mt-4'
            style={{ boxShadow: "4px 4px 0px 0px #08455A"}}>
            Send code
          </button>
        </form>
      )}

      {codeSent && signIn?.status !== 'needs_new_password' && (
        <form onSubmit={verifyCode}
          className='flex flex-col'>
          <label htmlFor="code" className='font-display'>Enter the password reset code sent to your email</label>
          <input id="code" type="text" value={code} onChange={(e) => setCode(e.target.value)}
            className='rounded-md border-(--primary) border-2'/>
          {errors.code && <p>{errors.code}</p>}
          <button type="submit" disabled={loading}
            className='text-[32px] w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px] mt-4'
            style={{ boxShadow: "4px 4px 0px 0px #08455A"}}>
            Verify code
          </button>
        </form>
      )}

      {signIn?.status === 'needs_new_password' && (
        <form onSubmit={submitNewPassword}
          className='flex flex-col'>
          <label htmlFor="password" className='font-display'>Enter your new password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className='rounded-md border-(--primary) border-2 mb-2'
          />

          <label htmlFor="confirm" className='font-display'>Confirm your new password</label>
          <input
            id="confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className='rounded-md border-(--primary) border-2'
          />

          {errors.password && <p>{errors.password}</p>}
          <button type="submit" disabled={loading || password != confirm}
            className='text-[32px] w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px] mt-4'
            style={{ boxShadow: "4px 4px 0px 0px #08455A"}}>
            Set new password
          </button>
        </form>
      )}
    </div>
  )
}