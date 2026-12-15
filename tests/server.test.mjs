import test from "node:test";
import assert from "node:assert/strict";
import { createAppServer } from "../server.js";

async function withServer(run) {
  const server = await createAppServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();

  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test("서버는 상품 ID와 수량으로 자기 가격표를 사용해 계산", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/cart/summary`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [
          { productId: "P01", quantity: 2 },
          { productId: "P03", quantity: 1 },
        ],
      }),
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      subtotal: 29000,
      discount: 0,
      shipping: 3000,
      payable: 32000,
    });
  });
});

test("서버는 없는 상품 ID를 거절", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/cart/summary`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ productId: "UNKNOWN", quantity: 1 }],
      }),
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      error: "상품을 찾을 수 없습니다: UNKNOWN",
    });
  });
});
