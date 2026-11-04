import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const ratingSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY
export const ratingsConfigured = Boolean(url && key && ratingSiteKey)
let client
export const ratingClient = () => client ||= createClient(url, key)
let summaryCache
export async function ratingsRequest({ mine = false, rating, captchaToken, token } = {}) {
  if (!mine && rating === undefined && summaryCache && Date.now() - summaryCache.at < 30000) return summaryCache.data
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(`${url}/functions/v1/portfolio-ratings${mine ? '?mine=1' : ''}`, {
      method: rating === undefined ? 'GET' : 'POST', signal: controller.signal,
      headers: { apikey: key, ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(rating !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      body: rating === undefined ? undefined : JSON.stringify({ rating, captchaToken })
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Ratings temporarily unavailable. Please retry.')
    if (!mine) summaryCache = { at: Date.now(), data }
    return data
  } finally { clearTimeout(timeout) }
}

let turnstileReady
export function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (!turnstileReady) turnstileReady = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    const timeout = setTimeout(() => { script.remove(); reject(new Error('Verification timed out. Please retry.')) }, 20000)
    script.onload = () => { clearTimeout(timeout); resolve(window.turnstile) }
    script.onerror = () => { clearTimeout(timeout); script.remove(); reject(new Error('Verification could not load. Please retry.')) }
    document.head.append(script)
  }).catch(error => { turnstileReady = undefined; throw error })
  return turnstileReady
}
