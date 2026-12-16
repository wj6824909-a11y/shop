import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { summarize } from "./cart.js";

const ROOT_DIRECTORY = fileURLToPath(new URL(".", import.meta.url));
const PRODUCTS_PATH = join(ROOT_DIRECTORY, "products.json");
const MAX_REQUEST_BYTES = 100_000;

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
};

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(body));
}

async function readJsonBody(request) {
  const chunks = [];
  let receivedBytes = 0;

  for await (const chunk of request) {
    receivedBytes += chunk.length;
    if (receivedBytes > MAX_REQUEST_BYTES) {
      throw new RangeError("요청 본문이 너무 큽니다.");
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new SyntaxError("요청 본문이 올바른 JSON 형식이 아닙니다.");
  }
}

function isValidCartPayload(body) {
  return (
    body !== null &&
    typeof body === "object" &&
    Array.isArray(body.items) &&
    body.items.every(
      (item) =>
        item !== null &&
        typeof item === "object" &&
        typeof item.productId === "string" &&
        Number.isInteger(item.quantity),
    )
  );
}

async function handleSummary(request, response, products) {
  if (request.headers["content-type"]?.split(";")[0] !== "application/json") {
    sendJson(response, 415, { error: "JSON 요청이 필요합니다." });
    return;
  }

  let body;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    if (error instanceof RangeError || error instanceof SyntaxError) {
      sendJson(response, 400, { error: error.message });
      return;
    }
    throw error;
  }

  if (!isValidCartPayload(body)) {
    sendJson(response, 400, {
      error: "items는 productId와 quantity를 가진 배열이어야 합니다.",
    });
    return;
  }

  const cart = body.items.map(({ productId, quantity }) => ({
    productId,
    quantity,
  }));

  try {
    sendJson(response, 200, summarize(cart, products));
  } catch (error) {
    if (error instanceof RangeError) {
      sendJson(response, 400, { error: error.message });
      return;
    }
    if (error instanceof Error && error.message.startsWith("상품을 찾을 수 없습니다")) {
      sendJson(response, 400, { error: error.message });
      return;
    }
    throw error;
  }
}

async function serveStatic(request, response) {
  const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  const relativePath = pathname === "/" ? "index.html" : pathname.slice(1);
  const safePath = normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, "");
  const filePath = join(ROOT_DIRECTORY, safePath);

  if (!filePath.startsWith(ROOT_DIRECTORY)) {
    sendJson(response, 403, { error: "접근할 수 없는 경로입니다." });
    return;
  }

  try {
    const content = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[extname(filePath)] ?? "application/octet-stream",
    });
    response.end(content);
  } catch (error) {
    if (error?.code === "ENOENT" || error?.code === "EISDIR") {
      sendJson(response, 404, { error: "파일을 찾을 수 없습니다." });
      return;
    }
    throw error;
  }
}

export async function createAppServer() {
  const products = JSON.parse(await readFile(PRODUCTS_PATH, "utf8"));

  return createServer(async (request, response) => {
    try {
      if (
        request.method === "POST" &&
        new URL(request.url, "http://localhost").pathname === "/api/cart/summary"
      ) {
        await handleSummary(request, response, products);
        return;
      }

      if (request.method === "GET" || request.method === "HEAD") {
        await serveStatic(request, response);
        return;
      }

      sendJson(response, 405, { error: "지원하지 않는 HTTP 메서드입니다." });
    } catch (error) {
      console.error("요청 처리 중 오류가 발생했습니다.", error);
      if (!response.headersSent) {
        sendJson(response, 500, { error: "서버 오류가 발생했습니다." });
      } else {
        response.end();
      }
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const host = "127.0.0.1";
  const port = 8765;
  const server = await createAppServer();
  server.listen(port, host, () => {
    console.log(`바람상점 서버가 http://${host}:${port}/ 에서 실행 중입니다.`);
  });
}
