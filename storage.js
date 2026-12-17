import { isValidQuantity } from "./cart.js";

export const STORAGE_KEY = "baram-cart";
export const FAVORITES_KEY = "baram-favorites";

export function saveCart(storage, cart) {
  storage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

export function loadCart(storage, products) {
  let savedCart;
  try {
    savedCart = JSON.parse(storage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return {
      cart: [],
      warning: "저장된 장바구니를 읽지 못해 비웠습니다.",
    };
  }

  if (!Array.isArray(savedCart)) {
    return {
      cart: [],
      warning: "저장된 장바구니 형식이 달라 비웠습니다.",
    };
  }

  let hasInvalidItem = false;
  const cart = savedCart.filter((item) => {
    const isValid =
      products.some((product) => product.id === item?.productId) &&
      isValidQuantity(item?.quantity);
    if (!isValid) {
      hasInvalidItem = true;
    }
    return isValid;
  });

  return {
    cart,
    warning: hasInvalidItem ? "일부 항목이 올바르지 않아 제외했습니다." : null,
  };
}

export function saveFavorites(storage, favorites) {
  storage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export function loadFavorites(storage, products) {
  let savedFavorites;
  try {
    savedFavorites = JSON.parse(storage.getItem(FAVORITES_KEY) || "[]");
  } catch {
    return {
      favorites: [],
      warning: "저장된 찜 목록을 읽지 못했습니다.",
    };
  }

  if (!Array.isArray(savedFavorites)) {
    return {
      favorites: [],
      warning: "저장된 찜 목록 형식이 올바르지 않습니다.",
    };
  }

  const productIds = new Set(products.map((product) => product.id));
  const seenIds = new Set();
  const favorites = [];
  let hasInvalidItem = false;

  for (const productId of savedFavorites) {
    if (
      typeof productId !== "string" ||
      !productIds.has(productId) ||
      seenIds.has(productId)
    ) {
      hasInvalidItem = true;
      continue;
    }

    seenIds.add(productId);
    favorites.push(productId);
  }

  return {
    favorites,
    warning: hasInvalidItem ? "일부 찜 상품이 올바르지 않아 제외했습니다." : null,
  };
}
