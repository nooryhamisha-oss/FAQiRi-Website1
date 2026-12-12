# FAQiRi Website

Official website development project for FAQiRi.

## Team Project
A collaborative website development project.

## API and local development

The Contact form and AI Assistant use `/api/contact` and `/api/chat`. Locally, run the existing Node HTTP server with Vite:

```powershell
npm.cmd run dev
```

This starts the API on port `3001` and Vite on port `5173`.

The root `.env` is ignored by Git. For local development, set:

- `GROQ_API_KEY`: private Groq key used by the server.
- `GROQ_MODEL`: optional model id; defaults to `openai/gpt-oss-120b`.
- `RESEND_API_KEY`: private Resend key.
- `RESEND_FROM_EMAIL`: sender address on a domain verified in Resend.
- `CONTACT_RECEIVER_EMAIL`: destination inbox for Contact form messages.
- `PORT`: optional local HTTP server port; defaults to `3001`.

On Netlify, add the four required production secrets/configuration values (`GROQ_API_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_RECEIVER_EMAIL`) with Functions scope. `GROQ_MODEL` is optional; `PORT`, `CONTACT_PORT`, `CONTACT_ALLOWED_ORIGINS`, and the `VITE_*_API_URL` values are not needed when the site and API use the same Netlify domain. Same-origin requests are allowed. The API request never includes a recipient address, and provider keys stay on the server. Contact emails use Resend's idempotency key so retries do not intentionally create duplicates.

Before production email delivery, verify a domain in the Resend dashboard. Add the DNS records Resend displays at your domain's DNS provider, wait for the domain status to show verified, then set `RESEND_FROM_EMAIL` to an address on that domain, for example `FAQiRi Contact <contact@your-domain.com>`. `onboarding@resend.dev` is for testing and is restricted to the Resend account's own email address. This project cannot inspect the verification state of your Resend account.

## AI Assistant

The AI Assistant sends chat requests to the backend at `/api/chat`; the browser never receives the Groq key. The existing Node server handles both chat and Contact endpoints.

- `GROQ_API_KEY` is required on the backend.
- `GROQ_MODEL` optionally selects the model; the default is `openai/gpt-oss-120b`.
- `PORT` optionally selects the local API port (default `3001`).

The development command also starts the API, so the assistant works without opening a second terminal. The deployment reuses this same `server/index.js` logic through `netlify/functions/api.mjs`; Netlify does not run the standalone server process. The backend uses Node's built-in `fetch`, so no provider SDK dependency is required.

Netlify uses `npm run build`, publishes `dist`, and discovers functions in `netlify/functions`. The `/api/chat`, `/api/contact`, and `/api/health` paths are bound directly to the API Function. Other paths use the SPA fallback, which lets React Router serve `/ai-assistant`, `/shop`, `/contact`, and product/order URLs on refresh. Order checkout continues to use WhatsApp; `ORDER_RECEIVER_EMAIL` is not read by the application.

## Store catalog and administration

See [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for the database schema, safe seed import, administrator setup, and Supabase environment variables. The existing Contact and AI backend routes remain unchanged.
