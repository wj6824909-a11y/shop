import { filterProducts } from "./search.js";
import {
  addItem,
  isValidQuantity,
  MAX_QTY,
  removeItem,
  setQuantity,
  summarize,
} from "./cart.js";
import {
  loadCart,
  loadFavorites,
  saveCart,
  saveFavorites,
} from "./storage.js";

const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const cartCount = document.querySelector("#cart-count");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const summary = document.querySelector("#summary");
const isQuantityFaultDemo = window.location.port === "8766";
const versionBanner = document.querySelector("#version-banner");
versionBanner.textContent = isQuantityFaultDemo
  ? "장애 재현 버전 · 수량 1.5가 경고 없이 1로 처리됩니다"
  : "정상 버전 · 수량은 1~99 사이의 정수만 입력할 수 있습니다";
versionBanner.classList.add(
  isQuantityFaultDemo ? "version-banner--fault" : "version-banner--normal",
);
const state = {
  cart: [],
  favorites: [],
  products: [],
};
const productImages = {
  P01: "./image/mug_photo.png",
  P02: "./image/pouch_photo.png",
  P03: "./image/desk_scene.png",
};

function formatPrice(price) {
  return `${new Intl.NumberFormat("ko-KR").format(price)}원`;
}

function update(change) {
  try {
    const nextCart = change();
    state.cart = nextCart;
    saveCart(localStorage, state.cart);
    message.textContent = "";
    renderCart();
  } catch (error) {
    if (error instanceof RangeError) {
      message.textContent = `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
      return;
    }
    throw error;
  }
}

function createCartItem(item) {
  const product = state.products.find(
    (candidate) => candidate.id === item.productId,
  );
  if (!product) {
    return null;
  }

  const row = document.createElement("li");
  row.className = "cart-item";

  const image = document.createElement("img");
  image.className = "cart-product-image";
  image.src = productImages[item.productId] ?? "";
  image.alt = "";

  const details = document.createElement("div");
  details.className = "cart-product-details";
  const name = document.createElement("span");
  name.className = "cart-product-name";
  name.textContent = product.name;
  const price = document.createElement("span");
  price.className = "cart-product-price";
  price.textContent = formatPrice(product.price);
  details.append(name, price);

  const quantityLabel = document.createElement("label");
  quantityLabel.className = "sr-only";
  const quantityInput = document.createElement("input");
  const inputId = `quantity-${item.productId}`;
  quantityLabel.htmlFor = inputId;
  quantityLabel.textContent = `${product.name} 수량`;
  quantityInput.id = inputId;
  quantityInput.type = "number";
  quantityInput.min = "1";
  quantityInput.max = "99";
  quantityInput.step = "1";
  quantityInput.value = String(item.quantity);
  quantityInput.addEventListener("change", () => {
    if (isQuantityFaultDemo) {
      const quantity = parseInt(quantityInput.value, 10);
      update(() =>
        state.cart.map((cartItem) =>
          cartItem.productId === item.productId
            ? { ...cartItem, quantity }
            : { ...cartItem },
        ),
      );
      return;
    }

    const quantity = quantityInput.valueAsNumber;
    if (!isValidQuantity(quantity)) {
      quantityInput.value = String(item.quantity);
      message.textContent = "수량은 1~99 사이의 정수만 입력할 수 있습니다.";
      return;
    }

    update(() => setQuantity(state.cart, item.productId, quantity));
  });

  const quantityControls = document.createElement("div");
  quantityControls.className = "quantity-controls";

  const decreaseButton = document.createElement("button");
  decreaseButton.className = "quantity-button";
  decreaseButton.type = "button";
  decreaseButton.textContent = "-";
  decreaseButton.setAttribute("aria-label", `${product.name} 수량 줄이기`);
  decreaseButton.disabled = item.quantity <= 1;
  decreaseButton.addEventListener("click", () => {
    update(() =>
      setQuantity(state.cart, item.productId, item.quantity - 1),
    );
  });

  const increaseButton = document.createElement("button");
  increaseButton.className = "quantity-button";
  increaseButton.type = "button";
  increaseButton.textContent = "+";
  increaseButton.setAttribute("aria-label", `${product.name} 수량 늘리기`);
  increaseButton.disabled = item.quantity >= MAX_QTY;
  increaseButton.addEventListener("click", () => {
    update(() =>
      setQuantity(state.cart, item.productId, item.quantity + 1),
    );
  });

  quantityControls.append(decreaseButton, quantityInput, increaseButton);

  const removeButton = document.createElement("button");
  removeButton.className = "remove-button";
  removeButton.type = "button";
  removeButton.textContent = `${product.name} 삭제`;
  removeButton.setAttribute("aria-label", `${product.name} 삭제`);
  removeButton.addEventListener("click", () => {
    update(() => removeItem(state.cart, item.productId));
  });

  row.append(
    image,
    details,
    quantityLabel,
    quantityControls,
    removeButton,
  );
  return row;
}

function renderSummary() {
  const result = summarize(state.cart, state.products);
  summary.replaceChildren();
  if (state.cart.length === 0) {
    const emptyMessage = document.createElement("span");
    emptyMessage.textContent = "장바구니가 비어 있습니다.";
    summary.append(emptyMessage);
  }

  const totals = document.createElement("span");
  totals.className = "summary-totals";
  totals.textContent =
    `소계 ${formatPrice(result.subtotal)} · ` +
    `배송비 ${formatPrice(result.shipping)} · ` +
    `합계 ${formatPrice(result.payable)}`;
  summary.append(totals);
}

function renderCart() {
  const cartItems = state.cart
    .map(createCartItem)
    .filter((item) => item !== null);
  cartList.replaceChildren(...cartItems);

  const totalQuantity = state.cart.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  cartCount.textContent = String(totalQuantity);
  renderSummary();
}

function createFavoriteButton(product) {
  const button = document.createElement("button");
  button.className = "favorite-button";
  button.type = "button";

  function renderButton() {
    const isFavorite = state.favorites.includes(product.id);
    button.textContent = isFavorite ? "♥" : "♡";
    button.setAttribute("aria-label", `${product.name} ${isFavorite ? "찜 해제" : "찜하기"}`);
    button.setAttribute("aria-pressed", String(isFavorite));
    button.title = isFavorite ? "찜 해제" : "찜하기";
  }

  renderButton();
  button.addEventListener("click", () => {
    const nextFavorites = state.favorites.includes(product.id)
      ? state.favorites.filter((productId) => productId !== product.id)
      : [...state.favorites, product.id];
    saveFavorites(localStorage, nextFavorites);
    state.favorites = nextFavorites;
    renderButton();
  });

  return button;
}

function createProductCard(product) {
  const card = document.createElement("li");
  card.className = "product-card";

  const article = document.createElement("article");
  const art = document.createElement("div");
  art.className = "product-art";
  art.setAttribute("aria-hidden", "true");

  const tag = document.createElement("span");
  tag.className = "product-tag";
  tag.textContent = "WIND PICK";

  const image = document.createElement("img");
  image.className = "product-image";
  image.src = productImages[product.id] ?? "";
  image.alt = "";
  image.loading = "lazy";
  art.append(image, tag);

  const info = document.createElement("div");
  info.className = "product-info";

  const text = document.createElement("div");
  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.name;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = formatPrice(product.price);
  text.append(name, price);

  const addButton = document.createElement("button");
  addButton.className = "add-button";
  addButton.type = "button";
  addButton.textContent = `${product.name} 담기`;
  addButton.setAttribute("aria-label", `${product.name} 장바구니에 담기`);
  addButton.addEventListener("click", () => {
    update(() => addItem(state.cart, product.id));
  });

  const actions = document.createElement("div");
  actions.className = "product-actions";
  if (!isQuantityFaultDemo) {
    actions.append(createFavoriteButton(product));
  }
  actions.append(addButton);

  info.append(text, actions);
  article.append(art, info);
  card.append(article);
  return card;
}

function renderProducts(products) {
  productList.replaceChildren(...products.map(createProductCard));
  count.textContent = `상품 ${products.length}개`;
}

async function showProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      message.textContent = `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      message.textContent = "상품 데이터 형식이 올바르지 않습니다.";
      return;
    }

    const originalProducts = products.filter(
      (product) => Number.isInteger(product?.price) && product.price >= 0,
    );
    state.products = originalProducts;
    const restoredCart = loadCart(localStorage, originalProducts);
    state.cart = restoredCart.cart;
    const restoredFavorites = isQuantityFaultDemo
      ? { favorites: [], warning: null }
      : loadFavorites(localStorage, originalProducts);
    state.favorites = restoredFavorites.favorites;

    function showSearchResults() {
      const results = filterProducts(originalProducts, searchInput.value);
      renderProducts(results);
      message.textContent =
        results.length === 0
          ? "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요."
          : "";
    }

    searchInput.addEventListener("input", showSearchResults);
    resetButton.addEventListener("click", () => {
      searchInput.value = "";
      message.textContent = "";
      renderProducts(originalProducts);
      renderCart();
    });

    if (originalProducts.length === 0) {
      message.textContent = restoredCart.warning ?? "등록된 상품이 없습니다.";
      renderCart();
      return;
    }

    message.textContent = [
      restoredCart.warning,
      restoredFavorites.warning,
    ].filter(Boolean).join(" ");
    renderProducts(originalProducts);
    renderCart();
  } catch (error) {
    console.error("상품 데이터를 불러오는 중 오류가 발생했습니다.", error);
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
  }
}

renderCart();
showProducts();
