import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { loadTurnstile, ratingClient, ratingsConfigured, ratingSiteKey, ratingsRequest } from '../utils/ratings'
import './PortfolioRating.css'

export default function PortfolioRating() {
  const root = useRef(null)
  const challenge = useRef(null)
  const cleanup = useRef(() => {})
  const busy = useRef(false)
  const [selected, setSelected] = useState(0)
  const [saved, setSaved] = useState(0)
  const [summary, setSummary] = useState(null)
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!ratingsConfigured) return
    let active = true
    const observer = new IntersectionObserver(async entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      try {
        const data = await ratingsRequest()
        if (active) setSummary(data)
        const { data: { session } } = await ratingClient().auth.getSession()
        if (session) {
          const mine = await ratingsRequest({ mine: true, token: session.access_token })
          if (active && mine.rating) { setSelected(mine.rating); setSaved(mine.rating) }
        }
      } catch {
        if (active) { setStatus('Ratings temporarily unavailable. You can retry.'); setFailed(true) }
      }
    }, { rootMargin: '240px' })
    observer.observe(root.current)
    return () => { active = false; observer.disconnect(); cleanup.current() }
  }, [])

  const verify = async action => {
    const api = await loadTurnstile()
    if (!challenge.current) throw new Error('Verification cancelled.')
    return new Promise((resolve, reject) => {
      let widget
      let settled = false
      const finish = (error, token) => {
        if (settled) return
        settled = true
        clearTimeout(timeout)
        if (widget !== undefined) api.remove(widget)
        cleanup.current = () => {}
        if (error) reject(new Error(error)); else resolve(token)
      }
      const timeout = setTimeout(() => finish('Verification timed out. Please retry.'), 120000)
      widget = api.render(challenge.current, {
        sitekey: ratingSiteKey, action, theme: 'auto',
        callback: token => finish(null, token),
        'error-callback': () => finish('Verification failed. Please retry.'),
        'expired-callback': () => finish('Verification expired. Please retry.')
      })
      cleanup.current = () => finish('Verification cancelled.')
    })
  }

  const submit = async event => {
    event.preventDefault()
    if (!selected || busy.current) return
    busy.current = true
    setSaving(true); setFailed(false); setStatus('Verifying your rating…')
    try {
      const client = ratingClient()
      let { data: { session }, error } = await client.auth.getSession()
      if (error) throw error
      if (!session) {
        const captchaToken = await verify('portfolio-auth')
        const result = await client.auth.signInAnonymously({ options: { captchaToken } })
        if (result.error) throw result.error
        session = result.data.session
      }
      if (!session) throw new Error('Session unavailable. Please retry.')
      // Auth consumed its token. Always obtain a new token for the endpoint.
      const captchaToken = await verify('portfolio-rating')
      setStatus('Saving your rating…')
      const data = await ratingsRequest({ rating: selected, captchaToken, token: session.access_token })
      setSummary(data); setSaved(data.rating); setStatus('Your rating has been saved. Thank you!')
    } catch (error) {
      setStatus(error.name === 'AbortError' ? 'Connection timed out. Please retry.' : error.message || 'Unable to save. Please retry.')
      setFailed(true)
    } finally { setSaving(false); busy.current = false }
  }
  const retrySummary = async () => {
    setStatus('Loading ratings…')
    try { setSummary(await ratingsRequest()); setFailed(false); setStatus('') }
    catch { setStatus('Ratings temporarily unavailable. Please retry later.') }
  }
  if (!ratingsConfigured) return null
  return <motion.aside ref={root} className="portfolio-rating" aria-labelledby="rating-heading" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
    <h3 id="rating-heading">Rate my portfolio</h3>
    <p>{summary ? summary.count ? `${Number(summary.average).toFixed(1)} / 5 · ${summary.count} ${summary.count === 1 ? 'rating' : 'ratings'}` : 'No ratings yet. Be the first to rate your visit.' : 'Loading ratings…'}</p>
    <form onSubmit={submit}>
      <fieldset disabled={saving}>
        <legend>How was your portfolio experience?</legend>
        <div className="rating-stars">{[1, 2, 3, 4, 5].map(value => <label key={value} className={value <= selected ? 'chosen' : ''}>
          <input type="radio" name="portfolio-rating" value={value} checked={selected === value} onChange={() => setSelected(value)} aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`} />
          <span aria-hidden="true">★</span>
        </label>)}</div>
      </fieldset>
      <p>{selected ? `${selected} of 5 stars selected${saved === selected ? ' · Your saved rating' : ''}` : 'Choose 1–5 stars, then submit.'}</p>
      <div ref={challenge} className="rating-challenge" />
      <motion.button className="btn-send-message-new" type="submit" disabled={!selected || saving || selected === saved && !failed} whileTap={{ scale: 0.98 }}>{saving ? 'Saving…' : saved ? 'Update rating' : 'Submit rating'}</motion.button>
    </form>
    <p role="status" aria-live="polite">{status}</p>
    {failed && !summary && <button type="button" onClick={retrySummary}>Retry loading ratings</button>}
    <small>One rating per browser identity. Other devices or cleared storage can create a new identity.</small>
  </motion.aside>
}
