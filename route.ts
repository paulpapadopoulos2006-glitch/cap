import { NextResponse } from 'next/server'
import { isAdmin }      from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

// Diagnostic endpoint — shows which env vars are set (never shows values)
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const vars = {
    NEXT_PUBLIC_SUPABASE_URL:          !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY:     !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY:         !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    ADMIN_PASSWORD:                    !!process.env.ADMIN_PASSWORD,
    ADMIN_SESSION_SECRET:              !!process.env.ADMIN_SESSION_SECRET,
    STRIPE_SECRET_KEY:                 !!process.env.STRIPE_SECRET_KEY,
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:!!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    STRIPE_WEBHOOK_SECRET:             !!process.env.STRIPE_WEBHOOK_SECRET,
    NEXT_PUBLIC_SITE_URL:              !!process.env.NEXT_PUBLIC_SITE_URL,
    RESEND_API_KEY:                    !!process.env.RESEND_API_KEY,
    CRON_SECRET:                       !!process.env.CRON_SECRET,
  }

  // Also test Supabase connection
  let supabaseOk = false
  let supabaseError = ''
  try {
    const { createAdminClient } = await import('@/lib/supabase/server')
    const supabase = createAdminClient()
    const { error } = await supabase.from('pricing_config').select('key').limit(1)
    supabaseOk = !error
    if (error) supabaseError = error.message
  } catch (e) {
    supabaseError = e instanceof Error ? e.message : 'Unknown error'
  }

  return NextResponse.json({ vars, supabaseOk, supabaseError })
}
