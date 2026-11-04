import { createClient } from 'npm:@supabase/supabase-js@2'
import { validSubmission } from './validation.js'

const env = (name: string) => Deno.env.get(name) || ''
const origins = env('ALLOWED_ORIGINS').split(',').map(x => x.trim()).filter(Boolean)
const hosts = env('TURNSTILE_HOSTNAMES').split(',').map(x => x.trim()).filter(Boolean)
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } })

Deno.serve(async req => {
  const origin = req.headers.get('origin') || ''
  const headers = {
    'Access-Control-Allow-Origin': origins.includes(origin) ? origin : '',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Vary': 'Origin', 'Content-Type': 'application/json', 'Cache-Control': 'no-store'
  }
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers })
  if (origin && !origins.includes(origin)) return reply({ error: 'Origin not allowed' }, 403)
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (!['GET', 'POST'].includes(req.method)) return reply({ error: 'Method not allowed' }, 405)
  if (!env('TURNSTILE_SECRET_KEY') || env('RATE_LIMIT_SECRET').length < 32 || !hosts.length || !origins.length) return reply({ error: 'Ratings temporarily unavailable' }, 503)
  const rpc = async (name: string, args = {}) => {
    const { data, error } = await admin.rpc(name, args)
    if (error) throw new Error('Storage unavailable')
    return data
  }
  try {
    // Supabase's hosted ingress must overwrite X-Forwarded-For. Verify this before deploying behind another proxy.
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    if (!ip) return reply({ error: 'Ratings temporarily unavailable' }, 503)
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey('raw', encoder.encode(env('RATE_LIMIT_SECRET')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(ip))
    const ipKey = Array.from(new Uint8Array(signature), b => b.toString(16).padStart(2, '0')).join('')
    const allowed = await rpc('portfolio_rate_limit', { p_key: `ip:${ipKey}`, p_limit: req.method === 'GET' ? 60 : 12 })
    if (!allowed) return reply({ error: 'Too many requests. Retry in a minute.' }, 429)
    const mine = new URL(req.url).searchParams.get('mine') === '1'
    if (req.method === 'GET' && !mine) return reply(await rpc('portfolio_summary'))
    const bearer = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
    if (!bearer) return reply({ error: 'Authentication required' }, 401)
    const { data: { user }, error } = await admin.auth.getUser(bearer)
    if (error || !user) return reply({ error: 'Session expired. Please retry.' }, 401)
    if (req.method === 'GET') return reply({ rating: await rpc('portfolio_my_rating', { p_user: user.id }) })
    if (!await rpc('portfolio_rate_limit', { p_key: `user:${user.id}`, p_limit: 6 })) return reply({ error: 'Too many requests. Retry in a minute.' }, 429)
    const raw = await req.text()
    if (raw.length > 4096) return reply({ error: 'Request too large' }, 413)
    let body
    try { body = JSON.parse(raw) } catch { return reply({ error: 'Invalid JSON' }, 400) }
    if (!validSubmission(body)) return reply({ error: 'Choose a whole rating from 1 to 5' }, 400)
    const captchaResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', body: new URLSearchParams({ secret: env('TURNSTILE_SECRET_KEY'), response: body.captchaToken })
    })
    if (!captchaResponse.ok) return reply({ error: 'Verification unavailable. Please retry.' }, 503)
    const captcha = await captchaResponse.json()
    if (!captcha.success || captcha.action !== 'portfolio-rating' || !hosts.includes(captcha.hostname)) return reply({ error: 'Verification failed. Please retry.' }, 403)
    return reply(await rpc('portfolio_submit', { p_user: user.id, p_rating: body.rating }))
  } catch {
    return reply({ error: 'Ratings temporarily unavailable. Please retry.' }, 503)
  }
})
