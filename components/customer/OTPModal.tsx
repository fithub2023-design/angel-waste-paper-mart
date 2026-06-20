'use client'
import { useState, useEffect, useRef } from 'react'

interface OTPModalProps {
  mobile: string
  onVerified: () => void
  onClose: () => void
}

export default function OTPModal({ mobile, onVerified, onClose }: OTPModalProps) {
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [countdown, setCountdown] = useState(60)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [canResend, setCanResend] = useState(false)
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { setCanResend(true); clearInterval(timer); return 0 }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  function handleChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    if (value && index < 5) inputs.current[index + 1]?.focus()
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
  }

  async function handleVerify() {
    const code = otp.join('')
    if (code.length !== 6) { setError('Enter 6-digit OTP'); return }
    setLoading(true)
    setError('')
    
    const res = await fetch('/api/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile, otp: code })
    })
    
    if (res.ok) {
      onVerified()
    } else {
      setError('Invalid OTP. Please try again.')
    }
    setLoading(false)
  }

  async function handleResend() {
    await fetch('/api/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile })
    })
    setCountdown(60)
    setCanResend(false)
    setOtp(['', '', '', '', '', ''])
    setError('')
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-1">Verify OTP</h2>
        <p className="text-gray-500 text-sm mb-6">
          Enter the 6-digit code sent to <strong>+91 {mobile}</strong>
        </p>
        
        <div className="flex gap-2 justify-center mb-4">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={el => { inputs.current[i] = el }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none"
            />
          ))}
        </div>
        
        {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}
        
        <button
          onClick={handleVerify}
          disabled={loading}
          className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold mb-3 hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Verifying...' : 'Verify & Continue'}
        </button>
        
        <div className="text-center text-sm text-gray-500">
          {canResend ? (
            <button onClick={handleResend} className="text-green-600 font-medium">
              Resend OTP
            </button>
          ) : (
            <span>Resend OTP in {countdown}s</span>
          )}
        </div>
      </div>
    </div>
  )
}