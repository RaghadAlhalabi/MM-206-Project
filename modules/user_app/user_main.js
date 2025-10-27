import {
  getCategories,
  getAllProducts,
  getProductsByCategory,
} from "../api_service.js";
import { showMessage } from "../msg_handler.js";
import "./views/category_view.js";
import "./views/product_list_view.js";
import "./views/product_detail_view.js";

const viewContainer = document.getElementById("viewContainer");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const cartButton = document.getElementById("btnCart");
const homeButton = document.getElementById("btnHome");

// Instantiate views
const catView = document.createElement("category-grid");
const listView = document.createElement("product-list");
const detailView = document.createElement("product-detail");

const viewMap = {
  categories: catView,
  list: listView,
  detail: detailView,
};

const cart = [];

function navigateTo(name) {
  viewContainer.innerHTML = "";
  viewContainer.appendChild(viewMap[name]);
}

// --------- Wiring view events ----------
catView.addEventListener("categoryselect", async (evt) => {
  const cat = evt.category;
  const products = await getProductsByCategory(cat.id);
  listView.refresh(products, `Products in “${cat.catName}”`);
  navigateTo("list");
});

listView.addEventListener("productselect", (evt) => {
  detailView.setProduct(evt.product);
  navigateTo("detail");
});

// ---------- Header buttons ----------
searchButton.addEventListener("click", async () => {
  const q = (searchInput.value || "").trim();
  if (!q) {
    const categories = await getCategories();
    catView.refresh(categories);
    navigateTo("categories");
    return;
  }
  const all = await getAllProducts();
  const qLower = q.toLowerCase();
  const matches = all.filter((p) => {
    const name = (p.name || "").toLowerCase();
    const head = (p.heading || "").toLowerCase();
    return name.includes(qLower) || head.includes(qLower);
  });
  listView.refresh(matches, `Search results for “${q}”`);
  navigateTo("list");
});

cartButton.addEventListener("click", () => {
  viewContainer.innerHTML = "";
  const title = document.createElement("h2");
  title.className = "cart-title";
  title.textContent = "Shopping cart";
  const info = document.createElement("p");
  info.className = "cart-info";
  info.textContent = "The shopping cart page will be implemented in part 3.";
  viewContainer.append(title, info);
  showMessage("Opened shopping cart page (placeholder).");
});

homeButton.addEventListener("click", async () => {
  const categories = await getCategories();
  catView.refresh(categories);
  navigateTo("categories");
});

detailView.addEventListener("buy", (e) => {
  const p = e.detail?.product;
  if (p) {
    cart.push({ id: p.id, qty: 1, price: p.price });
    // Optional: persist a placeholder cart for later work
    try {
      localStorage.setItem("cart", JSON.stringify(cart));
    } catch {}
  }
  showMessage("Added to cart (placeholder).");
});

detailView.addEventListener("gocart", () => {
  // Navigate to your existing cart placeholder page
  const title = document.createElement("h2");
  title.textContent = "Shopping cart";
  const info = document.createElement("p");
  info.textContent = "Cart page will be implemented in part 3.";
  viewContainer.innerHTML = "";
  viewContainer.append(title, info);
  navigateTo("list"); // or keep placeholder in the container
});

detailView.addEventListener("home", async () => {
  const categories = await getCategories();
  catView.refresh(categories);
  navigateTo("categories");
});

// ---------- Initial load ----------
(async function init() {
  const categories = await getCategories();
  catView.refresh(categories);
  navigateTo("categories");
})();
