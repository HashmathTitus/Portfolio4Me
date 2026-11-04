export function validSubmission(body) {
  return body !== null && typeof body === 'object' && !Array.isArray(body) &&
    Object.keys(body).every(key => ['rating', 'captchaToken'].includes(key)) &&
    Number.isInteger(body.rating) && body.rating >= 1 && body.rating <= 5 &&
    typeof body.captchaToken === 'string' && body.captchaToken.length > 0 && body.captchaToken.length <= 2048
}
