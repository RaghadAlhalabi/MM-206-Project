// FILE: modules/user_app/views/Shopping_Cart_view.js
import { getProductById } from "../../api_service.js";

export class ShoppingCartView extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>
        :host { display:block; }
        h2 { margin: 0 0 8px 0; }
        .actions { display:flex; gap:8px; flex-wrap:wrap; margin: 10px 0 14px 0; }
        button {
          padding:8px 12px; border:1px solid #ccc; border-radius:8px;
          background:#f7f7f7; cursor:pointer;
        }
        button:hover { background:#eee; }
        table { width:100%; border-collapse: collapse; }
        th, td { padding:10px; border-bottom:1px solid #eee; text-align:left; }
        .right { text-align:right; }
        .qty { width:64px; }
        .empty { color:#666; }
        .out { color:#b00020; font-weight:600; }
        .eta { color:#444; font-size:0.95rem; }
        .totals { text-align:right; font-weight:800; }
      </style>

      <h2>Shopping cart</h2>
      <div class="actions">
        <button id="btnHome">Home</button>
        <button id="btnEmpty">Empty shopping cart</button>
        <button id="btnCheckout">Proceed to checkout</button>
      </div>

      <div id="content"></div>
    `;

    this.$ = (sel) => shadow.querySelector(sel);
    this.$content = this.$("#content");

    this.$("#btnHome").addEventListener("click", () =>
      this.dispatchEvent(
        new CustomEvent("home", { bubbles: true, composed: true })
      )
    );
    this.$("#btnEmpty").addEventListener("click", () =>
      this.dispatchEvent(
        new CustomEvent("emptycart", { bubbles: true, composed: true })
      )
    );
    this.$("#btnCheckout").addEventListener("click", () =>
      this.dispatchEvent(
        new CustomEvent("checkout", { bubbles: true, composed: true })
      )
    );
  }

  // Render the cart table
  async refresh(cartItems = []) {
    if (!cartItems.length) {
      this.$content.innerHTML = `<p class="empty">Your shopping cart is empty.</p>`;
      return;
    }

    // Fetch product details by id
    const prods = await Promise.all(
      cartItems.map((it) => getProductById(it.id))
    );

    // Merge qty with product details
    const merged = prods.map((p) => {
      const it = cartItems.find((x) => x.id === p.id) || { qty: 0 };
      return { product: p, qty: Number(it.qty || 0) };
    });

    // Build table
    const table = document.createElement("table");
    table.innerHTML = `
      <thead>
        <tr>
          <th>Product #</th>
          <th>Name</th>
          <th>Qty</th>
          <th class="right">Price / item</th>
          <th class="right">Total</th>
          <th></th>
        </tr>
      </thead>
      <tbody></tbody>
      <tfoot>
        <tr>
          <td colspan="4" class="totals">Total</td>
          <td class="right totals" id="grand"></td>
          <td></td>
        </tr>
      </tfoot>
    `;
    const tbody = table.querySelector("tbody");

    let grand = 0;

    merged.forEach(({ product: p, qty }) => {
      const price = Number(p.price ?? 0);
      const line = price * qty;
      grand += line;

      const tr = document.createElement("tr");

      const tdNum = document.createElement("td");
      tdNum.textContent = p.productNum ?? p.id ?? "";

      const tdName = document.createElement("td");
      const nameDiv = document.createElement("div");
      nameDiv.textContent = p.name ?? "";
      tdName.appendChild(nameDiv);

      // Stock status + expected shipping date
      if ((p.stock ?? 0) <= 0) {
        const etaDiv = document.createElement("div");
        etaDiv.innerHTML =
          `<span class="out">Not in stock</span>` +
          (p.eta || p.expectedShipped
            ? ` <span class="eta">(Expected shipping: ${new Date(
                p.eta || p.expectedShipped
              ).toLocaleDateString()})</span>`
            : "");
        tdName.appendChild(etaDiv);
      }

      const tdQty = document.createElement("td");
      const input = document.createElement("input");
      input.type = "number";
      input.min = "1";
      input.step = "1";
      input.value = String(qty || 1);
      input.className = "qty";
      input.addEventListener("change", () => {
        const newQty = Math.max(1, parseInt(input.value || "1", 10));
        input.value = String(newQty);
        this.dispatchEvent(
          new CustomEvent("qtychange", {
            bubbles: true,
            composed: true,
            detail: { id: p.id, qty: newQty },
          })
        );
      });
      tdQty.appendChild(input);

      const tdPrice = document.createElement("td");
      tdPrice.className = "right";
      tdPrice.textContent = this.#fmt(price);

      const tdSum = document.createElement("td");
      tdSum.className = "right";
      tdSum.textContent = this.#fmt(line);

      const tdDel = document.createElement("td");
      const btnDel = document.createElement("button");
      btnDel.textContent = "Delete";
      btnDel.addEventListener("click", () =>
        this.dispatchEvent(
          new CustomEvent("deleteitem", {
            bubbles: true,
            composed: true,
            detail: { id: p.id },
          })
        )
      );
      tdDel.appendChild(btnDel);

      tr.append(tdNum, tdName, tdQty, tdPrice, tdSum, tdDel);
      tbody.appendChild(tr);
    });

    this.$content.innerHTML = "";
    this.$content.appendChild(table);
    table.querySelector("#grand").textContent = this.#fmt(grand);
  }

  #fmt(n) {
    const v = Math.round(Number(n || 0) * 100) / 100;
    return `${v.toFixed(2)} kr`;
  }
}

customElements.define("shopping-cart", ShoppingCartView);
