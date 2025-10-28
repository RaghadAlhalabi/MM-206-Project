// FILE: modules/user_app/views/Order_Confirmation_view.js
export class OrderConfirmationView extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>
        :host { display:block; }
        h2 { margin:0 0 8px 0; }
        .actions { display:flex; gap:10px; margin: 10px 0 14px 0; }
        button { padding:10px 14px; border:1px solid #ccc; border-radius:10px; background:#f7f7f7; cursor:pointer; }
        button:hover { background:#eee; }
        table { width:100%; border-collapse:collapse; }
        th, td { padding:8px; border-bottom:1px solid #eee; text-align:left; }
        .right { text-align:right; }
        .total { font-weight:900; }
        .muted { color:#666; }
      </style>

      <h2>Order confirmation</h2>
      <div class="actions">
        <button id="btnHome">Home</button>
      </div>

      <p id="ordernum" class="muted"></p>

      <h3>Customer</h3>
      <p id="cust"></p>

      <h3>Items</h3>
      <div id="items"></div>

      <h3>Shipping</h3>
      <p id="ship"></p>

      <h3>Estimated shipping date</h3>
      <p id="shipDate"></p>

      <h3>Total</h3>
      <p class="total" id="total"></p>
    `;

    this.$ = (sel) => shadow.querySelector(sel);
    this.$("#btnHome").addEventListener("click", () =>
      this.dispatchEvent(
        new CustomEvent("home", { bubbles: true, composed: true })
      )
    );
  }

  /**
   * setData({ order, items = [], shippingTypes = [] })
   * - order: created order object from API (expects shipping_id, customer fields, maybe order number)
   * - items: [{ id, name?, productNum?, qty, price }, ...]
   * - shippingTypes: [{ id, shipping_type, price }, ...]
   */
  setData({ order, items = [], shippingTypes = [] }) {
    this.order = order || {};
    this.items = Array.isArray(items) ? items : [];
    this.shippingTypes = Array.isArray(shippingTypes) ? shippingTypes : [];

    // Order number
    const orderNum =
      this.order.order_num ??
      this.order.order_number ??
      this.order.orderNumber ??
      this.order.number ??
      this.order.id ??
      this.order.order_id ??
      this.order.orderId ??
      "(n/a)";

    this.$("#ordernum").textContent = `Order number: ${orderNum}`;
    // Customer block
    const c = this.order || {};
    const phone = c.phone ? ` — ${c.phone}` : "";
    this.$("#cust").textContent =
      `${c.customer_name || ""} — ${c.email || ""}${phone}\n` +
      `${c.street || ""}, ${c.zipcode || ""} ${c.city || ""}, ${
        c.country || ""
      }`;

    // Items table
    const table = document.createElement("table");
    table.innerHTML = `
      <thead><tr>
        <th>Product #</th><th>Name</th><th class="right">Qty</th>
        <th class="right">Price</th><th class="right">Line total</th>
      </tr></thead>
      <tbody></tbody>
    `;
    const tbody = table.querySelector("tbody");
    let subtotal = 0;
    (this.items || []).forEach((it) => {
      const line = Number(it.price || 0) * Number(it.qty || 0);
      subtotal += line;
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${it.productNum ?? it.id ?? ""}</td>
        <td>${it.name ?? ""}</td>
        <td class="right">${it.qty}</td>
        <td class="right">${Number(it.price || 0).toFixed(2)} kr</td>
        <td class="right">${line.toFixed(2)} kr</td>
      `;
      tbody.appendChild(tr);
    });
    this.$("#items").innerHTML = "";
    this.$("#items").appendChild(table);

    // Shipping text + total (robust lookup with fallback)
    let ship = (this.shippingTypes || []).find(
      (s) => Number(s.id) === Number(this.order?.shipping_id)
    );
    if (
      !ship &&
      Array.isArray(this.shippingTypes) &&
      this.shippingTypes.length > 0
    ) {
      ship = this.shippingTypes[0];
    }

    const shipText = ship
      ? `${ship.shipping_type ?? "Shipping"} (${Number(
          ship?.price || 0
        ).toFixed(2)} kr)`
      : "(n/a)";
    this.$("#ship").textContent = shipText;

    const total = subtotal + Number(ship?.price || 0);
    this.$("#total").textContent = `${total.toFixed(2)} kr`;

    // Estimated shipping date (simple logic: +3 days; tweak by method)
    let addDays = 3;
    const method = (ship?.shipping_type || "").toLowerCase();
    if (method.includes("express")) addDays = 1;
    if (method.includes("economy")) addDays = 5;

    const est = new Date();
    est.setDate(est.getDate() + addDays);
    this.$("#shipDate").textContent = est.toDateString();
  }
}

customElements.define("order-confirmation", OrderConfirmationView);
