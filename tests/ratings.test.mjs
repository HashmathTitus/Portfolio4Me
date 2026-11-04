import test from 'node:test'
import assert from 'node:assert/strict'
import { validSubmission } from '../supabase/functions/portfolio-ratings/validation.js'

test('all five whole star values are accepted equally', () => {
  for (let rating = 1; rating <= 5; rating++) assert.equal(validSubmission({ rating, captchaToken: 'fresh-token' }), true)
})
test('reject invalid ratings and malformed payloads', () => {
  for (const rating of [0, 6, 1.5, '5', null, undefined, true, NaN, Infinity]) {
    assert.equal(validSubmission({ rating, captchaToken: 'token' }), false)
  }
  for (const body of [null, [], '5', {}, { rating: 3 }, { rating: 3, captchaToken: '' }, { rating: 3, captchaToken: 'x'.repeat(2049) }]) {
    assert.equal(validSubmission(body), false)
  }
})
test('reject forged identity, scope, and unexpected fields', () => {
  for (const key of ['user_id', 'userId', 'scope', 'average', 'count']) {
    assert.equal(validSubmission({ rating: 3, captchaToken: 'token', [key]: 'forged' }), false)
  }
})
