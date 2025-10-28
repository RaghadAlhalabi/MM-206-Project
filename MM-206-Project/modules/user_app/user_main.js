// FILE: modules/user_app/user_main.js
import {
  getCategories,
  getAllProducts,
  getProductsByCategory,
  getShippingTypes,
  addOrder,
} from "../api_service.js";
import { showMessage } from "../msg_handler.js";

import "./views/category_view.js";
import "./views/product_list_view.js";
import "./views/product_detail_view.js";
import "./views/Shopping_Cart_view.js";
import "./views/Checkout_view.js";
import "./views/Order_Confirmation_view.js";

const viewContainer = document.getElementById("viewContainer");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const cartButton = document.getElementById("btnCart");
const homeButton = document.getElementById("btnHome");

// Instantiate views
const catView = document.createElement("category-grid");
const listView = document.createElement("product-list");
const detailView = document.createElement("product-detail");
const cartView = document.createElement("shopping-cart");
const checkoutView = document.createElement("checkout-view");
const confirmView = document.createElement("order-confirmation");

const viewMap = {
  categories: catView,
  list: listView,
  detail: detailView,
  cart: cartView,
  checkout: checkoutView,
  confirm: confirmView,
};

function navigateTo(name) {
  viewContainer.innerHTML = "";
  const el = viewMap[name];
  if (!el) {
    console.warn(`Unknown view "${name}" — falling back to categories`);
    viewContainer.appendChild(catView);
    return;
  }
  viewContainer.appendChild(el);
}

// ---- Cart state with localStorage ----
const LS_KEY = "cart";
let cart = loadCart();

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || [];
  } catch {
    return [];
  }
}
function saveCart() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(cart));
  } catch {}
}
function addOne(id, price, extra = {}) {
  const found = cart.find((x) => x.id === id);
  if (found) {
    found.qty += 1;
    if (extra.name && !found.name) found.name = extra.name;
    if (extra.productNum && !found.productNum)
      found.productNum = extra.productNum;
  } else {
    cart.push({ id, qty: 1, price, ...extra });
  }
  saveCart();
}
function setQty(id, qty) {
  const i = cart.findIndex((x) => x.id === id);
  if (i >= 0) cart[i].qty = qty;
  saveCart();
}
function removeItem(id) {
  cart = cart.filter((x) => x.id !== id);
  saveCart();
}
function emptyCart() {
  cart = [];
  saveCart();
}

// --------- Wiring view events ----------

// Categories -> Product list
catView.addEventListener("categoryselect", async (evt) => {
  const cat = evt.category;
  const products = await getProductsByCategory(cat.id);
  listView.refresh(products, `Products in “${cat.catName}”`);
  navigateTo("list");
});

// Product list -> Product detail
listView.addEventListener("productselect", (evt) => {
  detailView.setProduct(evt.product);
  navigateTo("detail");
});

// Shopping cart view events
cartView.addEventListener("qtychange", (e) => {
  const { id, qty } = e.detail || {};
  if (id && qty) {
    setQty(id, qty);
    cartView.refresh(cart);
  }
});

cartView.addEventListener("deleteitem", (e) => {
  const { id } = e.detail || {};
  if (id) {
    removeItem(id);
    cartView.refresh(cart);
  }
});

cartView.addEventListener("emptycart", () => {
  emptyCart();
  cartView.refresh(cart);
});

cartView.addEventListener("home", async () => {
  const categories = await getCategories();
  catView.refresh(categories);
  navigateTo("categories");
});

// Proceed to checkout from the cart
cartView.addEventListener("checkout", async () => {
  if (!cart.length) {
    showMessage("Your shopping cart is empty.");
    return;
  }
  const shipping = await getShippingTypes();
  checkoutView.setData({ cart, shippingTypes: shipping });
  navigateTo("checkout");
});

// Checkout view events
checkoutView.addEventListener("home", async () => {
  const categories = await getCategories();
  catView.refresh(categories);
  navigateTo("categories");
});

checkoutView.addEventListener("submitorder", async (e) => {
  const p = e.detail?.payload;
  if (!p) return;

  // Build the "content" array expected by the API
  const contentArr = cart.map((x) => ({
    product_id: x.id,
    qty: x.qty,
    price: x.price,
  }));

  // Single, clean request body
  const body = {
    customer_name: (p.customer_name || "").trim(),
    email: (p.email || "").trim(),
    phone: (p.phone || "").trim(),
    street: (p.street || "").trim(),
    city: (p.city || "").trim(),
    zipcode: (p.zipcode || "").trim(),
    country: (p.country || "").trim(),
    shipping_id: Number(p.shipping_id || 0),
    content: JSON.stringify(contentArr),
  };

  // Optional: debug
  console.log("ORDER BODY SENT TO API:", body);

  // Create order
  const created = await addOrder(body);
  console.log("Created order from API:", created);
  if (!created) return;

  // If API doesn't echo fields back, fill from body (helps confirmation view)
  created.customer_name = created.customer_name ?? body.customer_name;
  created.email = created.email ?? body.email;
  created.phone = created.phone ?? body.phone;
  created.street = created.street ?? body.street;
  created.city = created.city ?? body.city;
  created.zipcode = created.zipcode ?? body.zipcode;
  created.country = created.country ?? body.country;
  created.shipping_id = created.shipping_id ?? body.shipping_id;

  // Refetch shipping (or use cached list)
  const shipping = await getShippingTypes();

  // Prepare items for confirmation
  const itemsForConfirm = cart.map((x) => ({ ...x }));

  // Clear cart after success
  emptyCart();

  // Show confirmation screen
  confirmView.setData({
    order: created,
    items: itemsForConfirm,
    shippingTypes: shipping,
  });
  navigateTo("confirm");
});

// Confirmation view events
confirmView.addEventListener("home", async () => {
  const categories = await getCategories();
  catView.refresh(categories);
  navigateTo("categories");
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

cartButton.addEventListener("click", async () => {
  await cartView.refresh(cart);
  navigateTo("cart");
});

homeButton.addEventListener("click", async () => {
  const categories = await getCategories();
  catView.refresh(categories);
  navigateTo("categories");
});

// Detail view events
detailView.addEventListener("buy", (e) => {
  const p = e.detail?.product;
  if (p) {
    addOne(p.id, p.price, {
      name: p.name,
      productNum: p.productNum ?? p.id,
    });
    showMessage("Product added to cart.");
  }
});

detailView.addEventListener("gocart", async () => {
  await cartView.refresh(cart);
  navigateTo("cart");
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
