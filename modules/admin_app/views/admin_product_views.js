import { sanitizeString } from "../../utils.js";

//===============================================
export class CategoryView extends HTMLElement {
  //-----------------------------
  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: "open" });
  }

  //-----------------------------
  refresh(data) {
    if (!data) {
      return;
    } //if an error is catched in api_service

    this.shadow.innerHTML = "";
    for (let value of data) {
      const div = document.createElement("div");
      div.innerHTML = `
                <h2>${sanitizeString(value.catName)}</h2>
                <p>${sanitizeString(value.catDescr)}</p><hr>
            `;
      this.shadow.appendChild(div);

      div.addEventListener("click", (evt) => {
        const catEvt = new CustomEvent("categoryselect", {
          composed: true,
          bubbles: true,
        });
        catEvt.categoryData = value;
        this.shadow.dispatchEvent(catEvt);
      });
    }
  }
}

//===============================================
export class ProductView extends HTMLElement {
  //-----------------------------
  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: "open" });
  }

  //-----------------------------
  refresh(data) {
    if (!data) {
      return;
    } //if an error is catched in api_service

    this.shadow.innerHTML = "";
    for (let value of data) {
      const div = document.createElement("div");
      div.innerHTML = `
                <h2>${sanitizeString(value.name)}</h2>
                <p>${sanitizeString(value.descr)}</p><hr>
                <p>kr ${sanitizeString(value.price)},-</p>
            `;
      this.shadow.appendChild(div);
    }
  }
}

//===============================================
export class ProductForm extends HTMLElement {
  //-----------------------------
  constructor() {
    super();

    this.mode = "create";
    this.editingProduct = null;

    this.shadow = this.attachShadow({ mode: "open" });
    this.shadow.innerHTML = `
            <style>
                form { display:grid; gap:10px; max-width:520px; }
                input, textarea { padding:8px; border:1px solid #ccc; border-radius:8px; }
                textarea { min-height: 80px; }
                .row { display:grid; grid-template-columns: repeat(auto-fit,minmax(160px,1fr)); gap:10px; }
                button { padding:10px 14px; border:1px solid #ccc; border-radius:10px; background:#f7f7f7; cursor:pointer; }
                button:hover { background:#eee; }
            </style>
            <h2 id="formTitle">Add product</h2>
            <hr>
            <form id="theForm">
                <input name="heading" placeholder="Heading" required>
                <textarea name="details" placeholder="Details"></textarea>
                <div class="row">
                    <input name="catid" type="number" placeholder="Category ID" required>
                    <input name="productno" placeholder="Product No">
                </div>
                <div class="row">
                    <input name="price" type="number" step="0.01" placeholder="Price" required>
                    <input name="discount" type="number" step="1" placeholder="Discount %">
                </div>
                <input name="img_file" type="file" accept="image/*">
                <div>
                    <button type="submit" id="btnSave">Save</button>
                </div>
            </form>
        `;
    const theForm = this.shadow.querySelector("#theForm");

    theForm.addEventListener("submit", (evt) => {
      evt.preventDefault();
      const fd = new FormData(theForm);

      if (this.mode === "edit") {
        const updateEvt = new CustomEvent("product:update", {
          composed: true,
          bubbles: true,
        });
        updateEvt.productId = this.editingProduct ? this.editingProduct.id : null;
        updateEvt.formData = fd;
        this.shadow.dispatchEvent(updateEvt);
      } else {
        const createEvt = new CustomEvent("product:create", {
          composed: true,
          bubbles: true,
        });
        createEvt.formData = fd;
        this.shadow.dispatchEvent(createEvt);

        // legacy event name for compatibility
        const legacyEvt = new CustomEvent("addproduct", {
          composed: true,
          bubbles: true,
        });
        legacyEvt.productForm = fd;
        this.shadow.dispatchEvent(legacyEvt);
      }
    });
  }

  setMode(mode, product = null) {
    this.mode = mode === "edit" ? "edit" : "create";
    this.editingProduct = product;

    const title = this.shadow.querySelector("#formTitle");
    const form = this.shadow.querySelector("#theForm");

    const setField = (name, value) => {
      const field = form.querySelector(`[name="${name}"]`);
      if (!field) return;
      if (field.type === "file") {
        field.value = "";
      } else {
        field.value = value == null ? "" : String(value);
      }
    };

    if (this.mode === "edit" && product) {
      title.textContent = "Edit product";
      setField("heading", product.heading ?? product.name ?? "");
      setField("details", product.descr ?? "");
      setField("catid", product.catId ?? "");
      setField("productno", product.productNum ?? "");
      setField("price", product.price ?? "");
      setField("discount", product.discountPercent ?? "");
    } else {
      title.textContent = "Add product";
      setField("heading", "");
      setField("details", "");
      setField("catid", "");
      setField("productno", "");
      setField("price", "");
      setField("discount", "");
    }
  }
}

//===============================================
export class AdminLoginView extends HTMLElement {
  //-----------------------------
  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: "open" });
    this.shadow.innerHTML = `
            <style>
                :host { display:block; }
                .wrap { max-width: 360px; padding: 16px; border: 1px solid #ddd; border-radius: 10px; }
                h2 { margin: 0 0 12px 0; }
                form { display: grid; gap: 10px; }
                input[type="email"], input[type="password"] {
                    padding: 10px; border: 1px solid #ccc; border-radius: 8px;
                }
                button {
                    padding: 10px 14px; border: 1px solid #ccc; border-radius: 10px; background:#f7f7f7; cursor:pointer;
                }
                button:hover { background:#eee; }
                .msg { color: #b00020; min-height: 1em; }
            </style>
            <div class="wrap">
                <h2>Admin login</h2>
                <form id="loginForm">
                    <input name="username" type="email" placeholder="Email" required>
                    <input name="password" type="password" placeholder="Password" required>
                    <button type="submit">Login</button>
                    <div class="msg" id="msg"></div>
                </form>
            </div>
        `;

    const loginForm = this.shadow.querySelector("#loginForm");
    const msg = this.shadow.querySelector("#msg");

    loginForm.addEventListener("submit", (evt) => {
      evt.preventDefault();
      // simple guard – avoid nested/long logic
      const fd = new FormData(loginForm);
      const username = fd.get("username");
      const password = fd.get("password");
      if (!username || !password) {
        msg.textContent = "Please fill in both fields.";
        return;
      }

      // follow existing pattern: attach data directly on the event object
      const loginEvt = new CustomEvent("adminlogin", {
        composed: true,
        bubbles: true,
      });
      loginEvt.username = String(username);
      loginEvt.password = String(password);
      this.shadow.dispatchEvent(loginEvt);
    });
  }
}

//===============================================
export class AdminDashboardView extends HTMLElement {
  //-----------------------------
  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: "open" });
    this.shadow.innerHTML = `
            <style>
                :host { display:block; }
                .wrap { display:grid; gap:12px; max-width: 520px; }
                .btns { display:flex; flex-wrap:wrap; gap:10px; }
                button { padding:10px 14px; border:1px solid #ccc; border-radius:10px; background:#f7f7f7; cursor:pointer; }
                button:hover { background:#eee; }
                h2 { margin: 0 0 8px 0; }
            </style>
            <div class="wrap">
                <h2>Administration</h2>
                <div class="btns">
                    <button id="btnProducts">Products</button>
                    <button id="btnOrders">Orders</button>
                    <button id="btnUsers">Users</button>
                    <button id="btnReviews">User comments/reviews</button>
                </div>
            </div>
        `;

    // one small helper to reduce duplication
    const on = (id, type, name) => {
      this.shadow.querySelector(id).addEventListener(type, () => {
        const evt = new CustomEvent(name, { composed: true, bubbles: true });
        this.shadow.dispatchEvent(evt);
      });
    };

    on("#btnProducts", "click", "nav:products");
    on("#btnOrders", "click", "nav:orders");
    on("#btnUsers", "click", "nav:users");
    on("#btnReviews", "click", "nav:reviews");
  }
}

//===============================================
export class AdminProductsView extends HTMLElement {
  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: "open" });
    this.shadow.innerHTML = `
      <style>
        :host { display:block; }
        .wrap { max-width: 960px; }
        .toolbar { display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
        button { padding:8px 12px; border:1px solid #ccc; border-radius:10px; background:#f7f7f7; cursor:pointer; }
        button:hover { background:#eee; }
        table { width:100%; border-collapse:collapse; }
        th, td { padding:8px; border-bottom:1px solid #eee; text-align:left; }
        th { background:#fafafa; }
        .empty { color:#666; padding:20px 0; }
      </style>
      <div class="wrap">
        <div class="toolbar">
          <h2>Products</h2>
          <button id="btnNew">New product</button>
        </div>
        <div id="content"></div>
      </div>
    `;

    this.shadow.querySelector("#btnNew").addEventListener("click", () => {
      const evt = new CustomEvent("product:new", { composed: true, bubbles: true });
      this.shadow.dispatchEvent(evt);
    });
  }

  refresh(products) {
    const list = Array.isArray(products) ? products : [];
    const content = this.shadow.querySelector("#content");
    content.innerHTML = "";

    if (!list.length) {
      const p = document.createElement("p");
      p.className = "empty";
      p.textContent = "No products found.";
      content.appendChild(p);
      return;
    }

    const table = document.createElement("table");
    table.innerHTML = `
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          <th>Price</th>
          <th>Product No</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");

    for (const product of list) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${sanitizeString(String(product.id ?? ""))}</td>
        <td>${sanitizeString(product.name ?? product.heading ?? "")}</td>
        <td>${sanitizeString(String(product.price ?? ""))}</td>
        <td>${sanitizeString(product.productNum ?? "")}</td>
        <td>
          <button class="btnEdit">Edit</button>
          <button class="btnDelete">Delete</button>
        </td>
      `;

      tr.querySelector(".btnEdit").addEventListener("click", () => {
        const evt = new CustomEvent("product:edit", { composed: true, bubbles: true });
        evt.product = product;
        this.shadow.dispatchEvent(evt);
      });

      tr.querySelector(".btnDelete").addEventListener("click", () => {
        const evt = new CustomEvent("product:delete", { composed: true, bubbles: true });
        evt.product = product;
        this.shadow.dispatchEvent(evt);
      });

      tbody.appendChild(tr);
    }

    content.appendChild(table);
  }
}

//===============================================
customElements.define("category-view", CategoryView);
customElements.define("product-view", ProductView);
customElements.define("product-form", ProductForm);
customElements.define("admin-login-view", AdminLoginView);
customElements.define("admin-dashboard", AdminDashboardView);
customElements.define("admin-products", AdminProductsView);
