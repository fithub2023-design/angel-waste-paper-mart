import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: Request) {
  const { mobile, otp } = await request.json()

  const { data } = await supabaseAdmin
    .from('otp_logs')
    .select('*')
    .eq('mobile', mobile)
    .eq('otp_code', otp)
    .eq('is_verified', false)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (!data) {
    return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 })
  }

  // Mark as verified
  await supabaseAdmin
    .from('otp_logs')
    .update({ is_verified: true, verified_at: new Date().toISOString() })
    .eq('id', data.id)

  return NextResponse.json({ success: true, verified: true })
}