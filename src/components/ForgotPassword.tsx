'use client'
import React from 'react'
import { useSignIn } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

interface ForgotPasswordProps {
  onCodeSent?: (sent: boolean) => void
}

export default function ForgotPassword({ onCodeSent }: ForgotPasswordProps) {
  const { signIn, isLoaded } = useSignIn()
  const router = useRouter()

  const [emailAddress, setEmailAddress] = React.useState('')
  const [code, setCode] = React.useState(['', '', '', '', '', ''])
  const inputsRef = React.useRef<(HTMLInputElement | null)[]>([])
  const [password, setPassword] = React.useState('')
  const [confirm, setConfirm] = React.useState('')
  const [codeSent, setCodeSent] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [loading, setLoading] = React.useState(false)
  const [resendMessage, setResendMessage] = React.useState('')

  function setCodeSentState(val: boolean) {
    setCodeSent(val)
    onCodeSent?.(val)
  }

  function clerkErrorsToMap(err: unknown): Record<string, string> {
    if (
      err &&
      typeof err === 'object' &&
      'errors' in err &&
      Array.isArray((err as { errors: unknown[] }).errors)
    ) {
      const entries = (err as { errors: { meta?: { paramName?: string }; longMessage?: string; message?: string }[] }).errors
      return Object.fromEntries(
        entries.map((e) => {
          const key = e.meta?.paramName ?? 'general'
          let message = e.longMessage ?? e.message ?? ''
          if (key === 'identifier') {
            message = 'No account found with that email address.'
          }
          return [key, message] as const
        })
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
      await signIn.prepareFirstFactor({
        strategy: 'reset_password_email_code',
        emailAddressId: signIn.supportedFirstFactors!.find(
          f => f.strategy === 'reset_password_email_code'
        )!.emailAddressId
      })
      setCodeSentState(true)
    } catch (err) {
      setErrors(clerkErrorsToMap(err))
    } finally {
      setLoading(false)
    }
  }

  async function resendCode() {
    if (!isLoaded) return
    setErrors({})
    setResendMessage('')
    setLoading(true)

    try {
      await signIn.create({ identifier: emailAddress })
      await signIn.prepareFirstFactor({
        strategy: 'reset_password_email_code',
        emailAddressId: signIn.supportedFirstFactors!.find(
          f => f.strategy === 'reset_password_email_code'
        )!.emailAddressId
      })
      setResendMessage('A new code has been sent to your email.')
    } catch (err) {
      setErrors(clerkErrorsToMap(err))
    } finally {
      setLoading(false)
    }
  }

  function handleCodeChange(value: string, index: number) {
    if (!/^\d?$/.test(value)) return

    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return

    e.preventDefault()
    const newCode = pasted.split('')
    setCode([...newCode, ...Array(6 - newCode.length).fill('')] as string[])
  }

  React.useEffect(() => {
    if (codeSent) inputsRef.current[0]?.focus()
  }, [codeSent])

  async function verifyAndReset(e: React.FormEvent) {
    e.preventDefault()
    if (!isLoaded) return

    if (password !== confirm) {
      setErrors({ confirm: 'Passwords do not match.' })
      return
    }

    setErrors({})
    setLoading(true)

    try {
      const fullCode = code.join('')

      await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: fullCode,
      })

      const result = await signIn.resetPassword({ password })

      if (result.status === 'complete') {
        router.push('/')
      } else if (result.status === 'needs_second_factor') {
        // handle MFA if needed
      } else {
        setErrors({ general: `Unexpected status: ${result.status}` })
      }
    } catch (err) {
      setErrors(clerkErrorsToMap(err))
    } finally {
      setLoading(false)
    }
  }

  const emailHasError = !!(errors.email_address || errors.identifier)

  return (
    <div>
      {errors.general && <p style={{ color: 'red' }}>{errors.general}</p>}

      {!codeSent && (
        <form onSubmit={sendCode} className='flex flex-col'>
          <label htmlFor="emailAddress" className='font-display'>Email address</label>
          <input
            id="emailAddress"
            type="email"
            placeholder="e.g john@doe.com"
            value={emailAddress}
            onChange={(e) => {
              setEmailAddress(e.target.value)
              if (errors.identifier || errors.email_address) setErrors({})
            }}
            className={`rounded-md border-2 ${
              emailHasError ? 'border-[#CC3D30] bg-white' : 'border-(--primary)'
            }`}
          />
          {emailHasError && (
            <p style={{ color: '#CC3D30', fontFamily: 'Lexend', fontSize: '15px', marginTop: '4px' }}>
              {errors.email_address || errors.identifier}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className='text-[32px] w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px] mt-4'
            style={{ boxShadow: "4px 4px 0px 0px #08455A" }}
          >
            Send code
          </button>
        </form>
      )}

      {codeSent && (
        <form onSubmit={verifyAndReset} className='flex flex-col gap-3'>
          <label htmlFor="password" className='font-display'>New password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`rounded-md border-2 ${
              errors.password ? 'border-[#CC3D30]' : 'border-(--primary)'
            }`}
          />

          <label htmlFor="confirm" className='font-display'>Confirm new password</label>
          <input
            id="confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={`rounded-md border-2 ${
              errors.confirm ? 'border-[#CC3D30]' : 'border-(--primary)'
            }`}
          />
          {errors.confirm && (
            <p style={{ color: '#CC3D30', fontFamily: 'Lexend', fontSize: '15px' }}>
              {errors.confirm}
            </p>
          )}

          <label className='font-display'>Reset code</label>
          <div className="flex gap-5 w-[650px]" onPaste={handlePaste}>
            {code.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputsRef.current[i] = el
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleCodeChange(e.target.value, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                className={`h-[90px] w-[calc(100%/6)] text-center text-2xl font-bold rounded-md border-2 ${
                  errors.code ? 'border-[#CC3D30]' : 'border-(--primary)'
                }`}
              />
            ))}
          </div>
          {errors.code && (
            <p style={{ color: '#CC3D30', fontFamily: 'Lexend', fontSize: '15px' }}>
              {errors.code}
            </p>
          )}

          <div className='flex items-center gap-3'>
            <button
              type="button"
              onClick={resendCode}
              disabled={loading}
              className='underline text-[16px] font-sans text-primary disabled:opacity-50'
            >
              Send new code
            </button>
            {resendMessage && (
              <span style={{ color: 'green', fontFamily: 'Lexend', fontSize: '14px' }}>
                {resendMessage}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className='text-[32px] w-[650px] h-[60px] bg-secondary text-surface rounded-lg hover:bg-[#026445] text-btn font-display pt-[8px] mt-4'
            style={{ boxShadow: "4px 4px 0px 0px #08455A" }}
          >
            Reset password
          </button>
        </form>
      )}
    </div>
  )
}