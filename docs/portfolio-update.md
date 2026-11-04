# Portfolio update and ratings setup

## Local changes

The existing React 18 / Vite 5 / Framer Motion stack, section order, copy, portrait,
gradients, themes, services, skills, and animations are retained. Only one Git
commit was available; an earlier animated baseline could not be recovered.
The available design was captured before edits in `artifacts/baseline.png`.

`src/compact.css` scopes density adjustments to the portfolio. Ordinary sections
previously had 96px top and bottom padding, About reserved 600px (450px mobile)
plus internal padding, Contact required a full viewport, and projects combined
48px grid margins with 40px card gaps. Sections now use natural heights and 56px
combined desktop / 36px mobile padding between contents. Heading gaps are 20px;
grids use 16–20px gaps. The hero composition is retained. Sections remain in
their existing order rather than being forced into cramped nested grids.

The native cursor was hidden globally while `mousemove` changed React state
and drove two spring followers. The native cursor is restored. One decorative
ring uses motion values and one pending animation frame, with no pointer-event
state renders. It is hidden for touch, coarse pointers and reduced motion.
Canvas loops now cancel on cleanup, stop when hidden and render a static frame
with reduced motion. Section tracking selects the last section above the header
offset and explicitly handles the document bottom. No section pairing was needed.

Social destinations live in `src/data/site.json` and use `SocialLinks.jsx` in
the existing hero/footer locations. Supplied project repositories are first in
`src/data/projects.json`; filters derive from categories. Show all preserves the
other three projects, while native details disclosure retains complete descriptions
and technologies. Missing project documentation could not be retrieved, so the
two new cards use neutral text and no invented technology or screenshot. Existing
generic GitHub artwork is retained as small decorative symbols where already present; no suitable
project-specific screenshots were identified locally. Original links for other
projects remain unchanged pending verified repository destinations.

## Résumé

The two PDFs were copied unchanged from Downloads into `public/`. Selection is
centralized in `site.json` under `resume.filename`, default `Hashmath_Resume.pdf`;
`Hashmath_AlHazan_Resume.pdf` remains available as the configured alternative.
Replace those files without changing their bytes, or update the selected filename.
`ResumeActions.jsx` prefixes URLs with Vite's `BASE_URL`, so building with a
subdirectory base also works. No résumé content was used to rewrite the biography.
Download and View point to the same selected document in hero and contact areas.

## Connect shared ratings

No Supabase project credentials or deployed backend were provided. The widget
is hidden unless all three public environment values are present. It is not live.
The contact form is unchanged: it currently logs locally and displays an alert;
it does not deliver messages. Ratings do not change contact delivery.

1. Create/select a Supabase project. Install the Supabase CLI separately, then run
   `supabase login` and `supabase link --project-ref YOUR_PROJECT_REF` in this repo.
2. Apply `supabase/migrations/202611040001_portfolio_ratings.sql` with
   `supabase db push`. Keep `portfolio_private` outside the Data API exposed schemas.
   The migration creates private, RLS-enabled tables with no browser policies or
   grants. All RPCs are executable only by `service_role`. Browser requests must
   pass through the Edge Function; never grant direct browser writes or reads.
3. In Supabase Authentication enable anonymous sign-ins. Under Bot and Abuse
   Protection enable CAPTCHA, select Cloudflare Turnstile, and supply its secret.
   Retain/configure Supabase's server-side Auth signup rate limits. Do not disable
   CAPTCHA in production. Ensure other existing RLS policies are suitable for
   anonymous authenticated users before enabling this project-wide setting.
4. Create a managed Turnstile widget for the actual portfolio hostname and local
   development hostname. Use that widget's site key in the frontend and its secret
   in both Supabase Auth configuration and the Edge Function. Auth consumes a
   `portfolio-auth` token; submission obtains a separate `portfolio-rating` token.
   Tokens are never reused. The server requires the rating action and allowed
   hostname. For local development use `http://localhost:4173` or `:5173`, and allow
   `localhost` in Turnstile rather than using an unsupported loopback hostname.
5. Set Edge Function secrets (substitute your exact origins/hosts):

   ```sh
   supabase secrets set ALLOWED_ORIGINS="http://localhost:5173,http://localhost:4173,https://YOUR_HOST" TURNSTILE_HOSTNAMES="localhost,YOUR_HOST"
   supabase secrets set TURNSTILE_SECRET_KEY="YOUR_SERVER_SECRET" RATE_LIMIT_SECRET="YOUR_RANDOM_SECRET_AT_LEAST_32_BYTES"
   supabase functions deploy portfolio-ratings
   ```

   Hosted Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the
   function. Never put service-role keys, Turnstile secrets or HMAC secrets in a
   `VITE_` variable. `verify_jwt = false` is intentional for the public summary;
   POST and private GET explicitly verify bearer tokens with `auth.getUser` and
   derive the identity from that result, ignoring no client identity fields.
6. Confirm the trusted hosted ingress overwrites `X-Forwarded-For` before launch.
   If adding another reverse proxy, configure that proxy to strip client-supplied
   forwarding headers and supply the trusted visitor address. The function fails
   closed without an address. IPs are HMAC-hashed using the secret, with short-lived
   counters; raw IP addresses are not stored by this implementation. These are
   abuse counters, not device fingerprints. Database counters are shared across
   function instances: up to 6 submission attempts per authenticated user per
   minute, and 12 POST / 60 GET attempts per IP per fixed minute. GET/POST share
   the IP counter, so prior reads can reduce the remaining submission allowance.
   Minute boundaries permit a short burst; Auth CAPTCHA and Auth limits also apply.
7. Copy `.env.example` to `.env.local`. Set `VITE_SUPABASE_URL`,
   `VITE_SUPABASE_PUBLISHABLE_KEY` (the public publishable key, not a secret), and
   `VITE_TURNSTILE_SITE_KEY`. Rebuild/redeploy the frontend after setting these.
   Add each deployment/preview origin explicitly to server CORS configuration.
   CORS is not authentication; the JWT and server checks protect private actions.
8. Test against a non-production Supabase project first. Run the SQL regression
   checks using `psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/ratings.sql`.
   The SQL transaction rolls back fixtures. Do not run this on a live portfolio.
   Run Edge type checks with `deno check supabase/functions/portfolio-ratings/index.ts`.

The public GET returns only `{count, average}`; `GET ?mine=1` requires a bearer
session and returns only that user's rating. POST accepts only integer `rating`
and a fresh `captchaToken`, verifies the session and CAPTCHA, then calls an atomic
upsert protected by `(user_id, scope)` uniqueness. A successful response contains
the new aggregate and saved rating. All star values contribute equally. No seed
votes, raw visitor IDs or text reviews are exposed. Frontend summary retrieval
starts near the viewport and caches for 30 seconds; saves replace that cache
from the successful server response. No polling or realtime subscriptions run.

An anonymous session is created only on first submission. Existing sessions are
reused and refreshed by the SDK. One browser can update its vote without adding
a record. Cleared storage, private browsing, and another device can create another
identity: this cannot guarantee one vote per human. Do not claim that guarantee.

## Validation and release checklist

Run `npm run lint`, `npm run build`, and `node --test tests/ratings.test.mjs`.
All three input-validation tests pass. A separate ignored build with mocked
Supabase/Turnstile services also passed: no account creation on visit, no autosave,
duplicate submission prevention, separate fresh Auth/submission tokens, session
reuse after refresh, failed-save draft/average preservation, updating without a
count increase, and keyboard radio operation. Its `/portfolio/` base returned
real PDF bytes at `/portfolio/Hashmath_Resume.pdf`. This verifies frontend behavior
only; it does not verify deployed database or provider behavior. Mocked test
configuration is confined to `artifacts/configured`; the main `dist/` build
remains unconfigured and hides ratings.
Lint has one existing Fast Refresh warning for the mixed exports in ThemeContext.
An existing missing children prop-validation error was annotated locally so lint
can complete without adding a dependency. Package installation reported existing
dependency audit findings; no unrelated upgrades were applied.

The local production browser check and screenshots are in ignored `artifacts/`.
The ten width/theme combinations passed without document overflow or runtime
exceptions, with one/two project columns at the intended breakpoints. The mobile
theme button stays inside the viewport; the navigation list scrolls horizontally
to preserve touch targets. Project filters, Show all, full-description disclosure,
certificate Escape/focus return, touch/reduced-motion cursor behavior, and real
PDF bytes (`200 application/pdf`, `%PDF-`) passed local production checks. Both
copied PDFs match their original SHA-256 hashes. The first source lint after QA
encountered generated Chrome extension files; `artifacts/**` is now explicitly
excluded from lint along with `dist`, and lint passes with the warning above.
Public external profile/repository destinations could not be verified by the
browsing tool; their supplied exact URLs were retained. No hosted production URL
was provided, so hosted résumé bytes must still be checked after deployment.

After connection, verify the following using real services (currently unverified):

- First vote, refresh, second browser's aggregate, update with unchanged count.
- Concurrent submissions create one row per identity; public figures reflect
  stored votes, including low values. Direct SQL/RPC access with anon or user keys
  is denied; invalid/expired JWTs, fractional/out-of-range values and identity
  injection fail. Different user sessions cannot read each other's saved vote.
- Persistent limits return 429 across concurrent instances; missing, replayed,
  expired, wrong-host and wrong-action CAPTCHA tokens fail. Verify recovery after
  network outages and rate-limit expiry without losing the selected stars.
- Keyboard radio operation, selection without autosaving, duplicate-submit
  suppression, status announcements, both themes, and fresh tokens for both Auth
  and submission. A failed save must not change the displayed aggregate.
- Test SQL permissions and Edge authorization against the actual deployment,
  not just frontend validation. Supabase CLI, Deno and Postgres were unavailable
  locally, so database/Edge runtime checks require the configured environment.

Provider references: [Supabase anonymous Auth](https://supabase.com/docs/guides/auth/auth-anonymous),
[Auth CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha),
[Edge authentication](https://supabase.com/docs/guides/functions/auth), and
[Turnstile server verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

## Changed file map

- Layout, navigation and motion: `src/compact.css`, `src/index.css`, `src/main.jsx`,
  `src/App.jsx`, `src/components/Navigation.jsx`, `src/components/CustomCursor.jsx`,
  `src/components/CustomCursor.css`, `src/components/StarryBackground.jsx`,
  `src/components/WaterAnimation.jsx`, `src/components/Certificates.jsx`.
- Links, projects and résumé: `src/data/site.json`, `src/data/projects.json`,
  `src/components/SocialLinks.jsx`, `src/components/ResumeActions.jsx`,
  `src/components/Projects.jsx`, `src/components/Hero.jsx`,
  `src/components/Contact.jsx`, and the two PDFs under `public/`.
- Ratings: `src/components/PortfolioRating.jsx`, `src/components/PortfolioRating.css`,
  `src/utils/ratings.js`, `.env.example`, `supabase/config.toml`,
  `supabase/migrations/202611040001_portfolio_ratings.sql`,
  `supabase/functions/portfolio-ratings/index.ts`,
  `supabase/functions/portfolio-ratings/validation.js`,
  `supabase/tests/ratings.sql`, `tests/ratings.test.mjs`.
- Supporting changes: `package.json`/`package-lock.json` (Supabase SDK),
  `eslint.config.js` and `.gitignore` (exclude generated artifacts/secrets),
  `src/context/ThemeContext.jsx` (scoped lint annotation), `README.md`, and this file.
