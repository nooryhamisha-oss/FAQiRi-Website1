# FAQiRi Website

Official website development project for FAQiRi.

## Team Project
A collaborative website development project.

## Contact email backend

The contact form posts to `/api/contact`. Start the Node API and Vite together during development:

```powershell
npm.cmd run dev
```

This starts the API on port `3001` and Vite on port `5173`.

Configure these values in the backend environment (the root `.env` is ignored by Git):

- `CONTACT_RECEIVER_EMAIL`: the private inbox that receives contact messages.
- `RESEND_API_KEY`: a Resend API key with email sending access.
- `RESEND_FROM_EMAIL`: a sender identity verified in Resend.
- `CONTACT_ALLOWED_ORIGINS`: comma-separated exact website origins, including scheme (for example `https://example.com`).
- `CONTACT_PORT`: optional API port; defaults to `3001`.
- `VITE_CONTACT_API_URL`: public API origin for a separately hosted backend (for example `https://api.example.com`); leave unset when the API is served from the website origin.

The Resend key is never exposed to the frontend, and the contact request does not include a recipient address. Configure the same variables in the production backend host, and set `CONTACT_ALLOWED_ORIGINS` to the deployed website origins. The existing public contact email remains in the site's shared contact details. The sender must be verified with Resend before delivery will work. The API uses Resend's email endpoint and `Idempotency-Key` support so a retry uses the same key and does not intentionally create duplicate messages.

## AI Assistant

The AI Assistant sends chat requests to the backend at `/api/chat`; the browser never receives the Groq key. The existing Node server handles both chat and Contact endpoints.

- `GROQ_API_KEY` is required on the backend.
- `GROQ_MODEL` optionally selects the model; the default is `openai/gpt-oss-120b`.
- `PORT` or `CONTACT_PORT` optionally selects the shared backend port (default `3001`).
- `API_PROXY_TARGET` optionally changes the Vite development proxy target.
- `VITE_API_URL` optionally sets a public API origin when frontend and backend are hosted separately.

The development command also starts the chat API, so the assistant works without opening a second terminal. The backend uses Node's built-in `fetch`, so no additional AI SDK or server dependency is required.

## Store catalog and administration

See [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for the database schema, safe seed import, administrator setup, and Supabase environment variables. The existing Contact and AI backend routes remain unchanged.
