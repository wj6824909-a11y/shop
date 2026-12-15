const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const cartCount = document.querySelector("#cart-count");
const productImages = {
  P01: "./image/mug.jpg",
  P02: "./image/eco-bag.jpg",
  P03: "./image/notebook.jpg",
};

function formatPrice(price) {
  return `${new Intl.NumberFormat("ko-KR").format(price)}원`;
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
    cartCount.textContent = String(Number(cartCount.textContent) + 1);
  });

  info.append(text, addButton);
  article.append(art, info);
  card.append(article);
  return card;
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

    const validProducts = products.filter(
      (product) => Number.isInteger(product?.price) && product.price >= 0,
    );
    if (validProducts.length === 0) {
      message.textContent = "등록된 상품이 없습니다.";
      return;
    }

    message.textContent = "";
    productList.replaceChildren(...validProducts.map(createProductCard));
  } catch (error) {
    console.error("상품 데이터를 불러오는 중 오류가 발생했습니다.", error);
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
  }
}

showProducts();
