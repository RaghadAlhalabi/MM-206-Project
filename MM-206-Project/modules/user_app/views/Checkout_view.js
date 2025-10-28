// FILE: modules/user_app/views/Checkout_view.js
export class CheckoutView extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>
        :host { display:block; }
        h2 { margin:0 0 10px 0; }
        .steps { display:grid; gap:14px; max-width:900px; }
        fieldset { border:1px solid #ddd; border-radius:8px; padding:12px; }
        legend { padding:0 6px; font-weight:800; }
        .row { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
        .row > label { display:grid; gap:6px; }
        input, select { padding:8px; border:1px solid #ccc; border-radius:8px; }
        table { width:100%; border-collapse:collapse; }
        th, td { padding:8px; border-bottom:1px solid #eee; text-align:left; }
        .right { text-align:right; }
        .actions { display:flex; gap:10px; flex-wrap:wrap; }
        button { padding:10px 14px; border:1px solid #ccc; border-radius:10px; background:#f7f7f7; cursor:pointer; }
        button:hover { background:#eee; }
        .total { font-weight:900; }
      </style>

      <h2>Checkout</h2>
      <div class="actions">
        <button id="btnHome">Home</button>
      </div>

      <div class="steps">
        <fieldset>
          <legend>1) Customer information</legend>
          <div class="row">
            <label>Full name<input id="name" required /></label>
            <label>Email<input id="email" type="email" required /></label>
          </div>
          <div class="row">
            <label>Phone<input id="phone" type="tel" /></label>
            <span></span>
          </div>
          <div class="row">
            <label>Street<input id="street" required /></label>
            <label>City<input id="city" required /></label>
          </div>
          <div class="row">
            <label>Zip code<input id="zipcode" required /></label>
            <label>Country<input id="country" required /></label>
          </div>
        </fieldset>

        <fieldset>
          <legend>2) Shipping method</legend>
          <label>Shipping<select id="shipping"></select></label>
          <p id="shipNote"></p>
        </fieldset>

        <fieldset>
          <legend>3) Summary</legend>
          <div id="summary"></div>
          <p class="right total">Grand total: <span id="grand"></span></p>
          <div class="actions">
            <button id="btnPlace">Place order</button>
          </div>
        </fieldset>
      </div>
    `;

    this.$ = (sel) => shadow.querySelector(sel);
    this.$summary = this.$("#summary");
    this.$grand = this.$("#grand");
    this.$shipping = this.$("#shipping");

    this.$("#btnHome").addEventListener("click", () =>
      this.dispatchEvent(
        new CustomEvent("home", { bubbles: true, composed: true })
      )
    );
    this.$("#btnPlace").addEventListener("click", () => this.#emitOrder());
  }

  /**
   * Provide data from controller:
   * setData({ cart: Array<{id, name?, productNum?, qty, price}>, shippingTypes: Array<{id, shipping_type, price}> })
   */
  setData({ cart = [], shippingTypes = [] } = {}) {
    this.cart = Array.isArray(cart) ? cart : [];
    this.shippingTypes = Array.isArray(shippingTypes) ? shippingTypes : [];

    // Fill shipping select
    this.$shipping.innerHTML = "";
    this.shippingTypes.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = String(s.id);
      opt.textContent = s.label
        ? s.label
        : `${s.shipping_type} (${Number(s.price).toFixed(2)} kr)`;
      this.$shipping.appendChild(opt);
    });

    // Build summary table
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

    this.cart.forEach((it) => {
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

    this.subtotal = subtotal;
    table.querySelector("tbody").replaceWith(tbody);
    this.$summary.innerHTML = "";
    this.$summary.appendChild(table);

    this.#updateGrand();
    this.$shipping.addEventListener("change", () => this.#updateGrand());
  }

  #currentShippingPrice() {
    const id = Number(this.$shipping.value || 0);
    const found = (this.shippingTypes || []).find((x) => Number(x.id) === id);
    return Number(found?.price || 0);
  }

  #updateGrand() {
    const ship = this.#currentShippingPrice();
    const grand = Number(this.subtotal || 0) + ship;
    this.$grand.textContent = `${grand.toFixed(2)} kr`;
  }

  #emitOrder() {
    const payload = {
      customer_name: this.$("#name").value.trim(),
      email: this.$("#email").value.trim(),
      phone: this.$("#phone").value.trim(),
      street: this.$("#street").value.trim(),
      city: this.$("#city").value.trim(),
      zipcode: this.$("#zipcode").value.trim(),
      country: this.$("#country").value.trim(),
      shipping_id: Number(this.$("#shipping").value || 0),
      // "content" will be added by controller before sending to API
    };

    // Basic validation
    if (
      !payload.customer_name ||
      !payload.email ||
      !payload.street ||
      !payload.city ||
      !payload.zipcode ||
      !payload.country
    ) {
      alert("Please fill all required fields.");
      return;
    }

    this.dispatchEvent(
      new CustomEvent("submitorder", {
        bubbles: true,
        composed: true,
        detail: { payload },
      })
    );
  }
}
customElements.define("checkout-view", CheckoutView);
