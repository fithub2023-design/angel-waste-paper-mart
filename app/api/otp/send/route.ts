import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: Request) {
  const body = await request.json();
  const mobile = body.mobile;

  if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
    return NextResponse.json({ error: 'Invalid mobile number' }, { status: 400 });
  }

  const otp = generateOTP();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await supabaseAdmin.from('otp_logs').delete().eq('mobile', mobile);

  await supabaseAdmin.from('otp_logs').insert({
    mobile: mobile,
    otp_code: otp,
    expires_at: expiresAt.toISOString(),
  });

  try {
    const smsRes = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: process.env.FAST2SMS_API_KEY as string,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: 'q',
        message: 'Your Angel Waste Paper Mart OTP is ' + otp,
        flash: 0,
        numbers: mobile,
      }),
    });

    const smsData = await smsRes.json();
    console.log('Fast2SMS response:', smsData);

    if (!smsData.return) {
      return NextResponse.json({ error: 'SMS failed: ' + (smsData.message || 'unknown error') }, { status: 500 });
    }
  } catch (err) {
    console.log('Fast2SMS fetch error:', err);
    return NextResponse.json({ error: 'Failed to send SMS' }, { status: 500 });
  }

  return NextResponse.json({ success: true, message: 'OTP sent' });
}