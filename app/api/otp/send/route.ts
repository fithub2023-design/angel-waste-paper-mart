import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function POST(request: Request) {
  const { mobile } = await request.json()

  // Validate mobile number
  if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
    return NextResponse.json({ error: 'Invalid mobile number' }, { status: 400 })
  }

  const otp = generateOTP()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

  // Delete old OTPs for this number
  await supabaseAdmin.from('otp_logs').delete().eq('mobile', mobile)

  // Save new OTP
  await supabaseAdmin.from('otp_logs').insert({
    mobile,
    otp_code: otp,
    expires_at: expiresAt.toISOString()
  })

  // Send OTP via Fast2SMS
  await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: {
      authorization: process.env.FAST2SMS_API_KEY!,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      route: 'otp',
      variables_values: otp,
      flash: 0,
      numbers: mobile
    })
  })

  return NextResponse.json({ success: true, message: 'OTP sent' })
}