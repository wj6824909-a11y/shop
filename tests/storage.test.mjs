import test from "node:test";
import assert from "node:assert/strict";
import {
  FAVORITES_KEY,
  loadCart,
  loadFavorites,
  saveCart,
  saveFavorites,
  STORAGE_KEY,
} from "../storage.js";

const products = [
  { id: "P01", name: "머그컵", price: 12000 },
  { id: "P02", name: "에코백", price: 18000 },
  { id: "P03", name: "노트", price: 5000 },
];

function fakeStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
  };
}

test("저장한 장바구니를 그대로 복원", () => {
  const storage = fakeStorage();
  const cart = [{ productId: "P01", quantity: 2 }];

  saveCart(storage, cart);

  assert.deepEqual(loadCart(storage, products), {
    cart,
    warning: null,
  });
  assert.equal(typeof storage.getItem(STORAGE_KEY), "string");
});

test("저장값이 없으면 빈 장바구니", () => {
  assert.deepEqual(loadCart(fakeStorage(), products), {
    cart: [],
    warning: null,
  });
});

test("깨진 JSON은 빈 장바구니로 복구", () => {
  const storage = fakeStorage();
  storage.setItem(STORAGE_KEY, '[{"productId":');

  assert.deepEqual(loadCart(storage, products).cart, []);
});

test("배열이 아니면 빈 장바구니로 복구", () => {
  const storage = fakeStorage();
  storage.setItem(STORAGE_KEY, '{"total":1}');

  assert.deepEqual(loadCart(storage, products).cart, []);
});

test("없는 상품 ID와 잘못된 수량만 빼고 복원", () => {
  const storage = fakeStorage();
  saveCart(storage, [
    { productId: "P01", quantity: 2 },
    { productId: "P99", quantity: 1 },
    { productId: "P02", quantity: -5 },
  ]);

  assert.deepEqual(loadCart(storage, products), {
    cart: [{ productId: "P01", quantity: 2 }],
    warning: "일부 항목이 올바르지 않아 제외했습니다.",
  });
});

test("찜 목록을 저장하고 복원", () => {
  const storage = fakeStorage();
  const favorites = ["P01", "P03"];

  saveFavorites(storage, favorites);

  assert.deepEqual(loadFavorites(storage, products), {
    favorites,
    warning: null,
  });
  assert.equal(typeof storage.getItem(FAVORITES_KEY), "string");
});

test("없는 상품과 중복된 찜 항목은 제외", () => {
  const storage = fakeStorage();
  storage.setItem(FAVORITES_KEY, JSON.stringify(["P01", "P99", "P01", 3]));

  assert.deepEqual(loadFavorites(storage, products), {
    favorites: ["P01"],
    warning: "일부 찜 상품이 올바르지 않아 제외했습니다.",
  });
});
