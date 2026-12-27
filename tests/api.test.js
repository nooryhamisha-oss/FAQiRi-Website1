import test from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { randomUUID } from "node:crypto";

// Set dummy values before importing the server so local .env values are never used by tests.
process.env.GROQ_API_KEY = "test-groq-key";
process.env.GROQ_MODEL = "test-model";
process.env.RESEND_API_KEY = "test-resend-key";
process.env.RESEND_FROM_EMAIL = "FAQiRi <contact@example.test>";
process.env.CONTACT_RECEIVER_EMAIL = "receiver@example.test";
process.env.VITE_SUPABASE_URL = "https://faqiri-test.supabase.co";
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = "test-public-key";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-server-service-key";

const { handleApiRequest } = await import("../server/index.js");
const netlifyApi = await import("../netlify/functions/api.mjs");

async function callApi(path, { method = "POST", body, headers = {}, ip = randomUUID() } = {}) {
  const rawBody = body === undefined ? "" : JSON.stringify(body);
  const requestHeaders = {
    host: "faqiri-website.netlify.app",
    "content-type": "application/json",
    "content-length": String(Buffer.byteLength(rawBody)),
    "x-nf-client-connection-ip": ip,
    ...headers,
  };
  const request = Readable.from(rawBody ? [Buffer.from(rawBody)] : []);
  request.method = method;
  request.url = path;
  request.headers = requestHeaders;
  request.socket = { remoteAddress: ip };

  let status = 200;
  let responseHeaders = {};
  let responseBody = "";
  const response = {
    headersSent: false,
    destroyed: false,
    writeHead(nextStatus, nextHeaders = {}) {
      status = nextStatus;
      responseHeaders = nextHeaders;
      this.headersSent = true;
      return this;
    },
    end(value = "") {
      responseBody = value;
    },
  };
  await handleApiRequest(request, response);
  return { status, headers: responseHeaders, body: responseBody ? JSON.parse(responseBody) : null };
}

test("POST /api/chat sends selected model to Groq and returns the assistant reply", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let sentRequest;
  globalThis.fetch = async (url, options) => {
    if (url === "https://faqiri-test.supabase.co/rest/v1/rpc/faqiri_public_catalog") {
      assert.equal(options.method, "POST");
      assert.equal(options.headers.apikey, "test-public-key");
      assert.equal(options.headers.Authorization, undefined);
      return new Response(JSON.stringify({
        categories: [{ id: "live-category", name_en: "Live category", name_fa: "دستهٔ زنده" }],
        products: [{ id: "live-product", legacy_id: 17, category_id: "live-category", name_en: "Live Supabase product", name_fa: "محصول زنده", price: 125, currency: "AFN", status: "published", in_stock: true }],
        settings: { currency: "AFN", whatsapp: "93700000000" },
      }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
    sentRequest = { headers: options.headers, body: JSON.parse(options.body) };
    return new Response(JSON.stringify({ choices: [{ message: { content: "Hello from the assistant." } }] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const result = await callApi("/api/chat", {
    body: { messages: [{ role: "user", content: "Hello" }] },
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { reply: "Hello from the assistant." });
  assert.equal(sentRequest.body.model, "test-model");
  assert.equal(sentRequest.headers.Authorization, "Bearer test-groq-key");
  assert.match(sentRequest.body.messages[0].content, /Live Supabase product/);
});

test("POST /api/chat rejects malformed conversations before calling Groq", async () => {
  const result = await callApi("/api/chat", { body: { messages: [] } });
  assert.equal(result.status, 400);
  assert.equal(typeof result.body.error, "string");
});

test("POST /api/orders sends validated order data to the server-only Supabase RPC", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let rpcRequest;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://faqiri-test.supabase.co/rest/v1/rpc/faqiri_create_order");
    rpcRequest = { headers: options.headers, body: JSON.parse(options.body) };
    return new Response(JSON.stringify({ id: randomUUID(), order_number: 42 }), { status: 200 });
  };
  const result = await callApi("/api/orders", { body: { order: {
    idempotency_key: randomUUID(),
    items: [{ product_id: randomUUID(), quantity: 1 }],
    customer: { name: "Test Buyer", phone: "93700000000", province: "Kabul", address: "Test address" },
  } } });
  assert.equal(result.status, 201);
  assert.equal(rpcRequest.headers.apikey, "test-server-service-key");
  assert.equal(rpcRequest.headers.Authorization, "Bearer test-server-service-key");
  assert.equal(rpcRequest.body.order_input.customer.name, "Test Buyer");
});

test("Netlify Function binds API paths and adapts a chat request to the existing backend", async (t) => {
  assert.deepEqual(netlifyApi.config.path, ["/api/chat", "/api/contact", "/api/orders", "/api/health"]);
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: "Function adapter works." } }] }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

  const response = await netlifyApi.default(new Request("https://faqiri-website.netlify.app/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "Hello" }] }),
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { reply: "Function adapter works." });
});

test("POST /api/contact validates input and sends to the configured recipient", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let sentRequest;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://api.resend.com/emails");
    sentRequest = { headers: options.headers, body: JSON.parse(options.body) };
    return new Response(JSON.stringify({ id: "test-email-id" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const invalid = await callApi("/api/contact", { body: { name: "", email: "nope" } });
  assert.equal(invalid.status, 400);

  const result = await callApi("/api/contact", {
    headers: { "idempotency-key": randomUUID() },
    body: { name: "Test Customer", email: "customer@example.test", subject: "Question", message: "Please tell me about this product." },
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { ok: true });
  assert.deepEqual(sentRequest.body.to, ["receiver@example.test"]);
  assert.equal(sentRequest.body.from, "FAQiRi <contact@example.test>");
  assert.equal(sentRequest.body.reply_to, "customer@example.test");
  assert.equal(sentRequest.headers.Authorization, "Bearer test-resend-key");
});

test("POST /api/contact returns a useful, retryable error when Resend fails", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async () => new Response("provider details are private", { status: 403 });

  const result = await callApi("/api/contact", {
    headers: { "idempotency-key": randomUUID() },
    body: { name: "Test Customer", email: "customer@example.test", subject: "Question", message: "Please tell me about this product." },
  });
  assert.equal(result.status, 502);
  assert.equal(result.body.code, "email_delivery_failed");
  assert.equal(result.body.retryable, true);
  assert.equal(JSON.stringify(result.body).includes("provider details"), false);
});
