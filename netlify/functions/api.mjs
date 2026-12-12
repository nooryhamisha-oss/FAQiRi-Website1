import { Readable } from "node:stream";
import { handleApiRequest } from "../../server/index.js";

export const config = {
  path: ["/api/chat", "/api/contact", "/api/health"],
};

export default async function api(request) {
  const body = Buffer.from(await request.arrayBuffer());
  const headers = Object.fromEntries(request.headers.entries());
  const nodeRequest = Readable.from(body.length ? [body] : []);
  nodeRequest.method = request.method;
  nodeRequest.url = `${new URL(request.url).pathname}${new URL(request.url).search}`;
  nodeRequest.headers = headers;
  nodeRequest.socket = {
    remoteAddress: headers["x-nf-client-connection-ip"] || headers["x-forwarded-for"]?.split(",")[0]?.trim() || "unknown",
  };

  let statusCode = 200;
  let responseHeaders = {};
  let responseBody = "";
  const nodeResponse = {
    headersSent: false,
    destroyed: false,
    writeHead(status, nextHeaders = {}) {
      statusCode = status;
      responseHeaders = nextHeaders;
      this.headersSent = true;
      return this;
    },
    end(value = "") {
      responseBody = value;
    },
  };

  await handleApiRequest(nodeRequest, nodeResponse);
  return new Response(statusCode === 204 ? null : responseBody, {
    status: statusCode,
    headers: responseHeaders,
  });
}
