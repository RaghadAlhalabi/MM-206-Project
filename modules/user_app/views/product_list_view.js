import { getSmallThumbUrl } from "../../api_service.js";

export class ProductListView extends HTMLElement {
  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: "open" });
    this.shadow.innerHTML = `
      <style>
        :host { display:block; }
        .product-list-title { margin:8px 0 16px 0; }
        .product-list {
          display:grid;
          grid-template-columns:repeat(auto-fill, minmax(220px,1fr));
          gap:12px;
        }
        .product-item {
          border:1px solid #e3e3e3; border-radius:8px; padding:12px; background:#fff;
          display:grid; gap:8px; cursor:pointer;
        }
        .product-thumb {
          width:100%; height:140px; object-fit:cover; border-radius:6px; background:#fafafa;
        }
        .product-name{ font-weight:600; }
        .product-price{ color:#444; }
        .product-empty{ color:#555; }
      </style>
      <h2 class="product-list-title"></h2>
      <div class="product-list"></div>
      <p class="product-empty" hidden>Your search did not match any products</p>
    `;
    this.titleEl = this.shadow.querySelector(".product-list-title");
    this.listEl = this.shadow.querySelector(".product-list");
    this.emptyEl = this.shadow.querySelector(".product-empty");
  }

  refresh(products, titleText = "Products") {
    this.titleEl.textContent = titleText;
    this.listEl.innerHTML = "";
    const has = products && products.length > 0;
    this.emptyEl.hidden = !!has;
    if (!has) return;

    products.forEach((p) => {
      const card = document.createElement("div");
      card.className = "product-item";
      card.addEventListener("click", () => {
        const evt = new CustomEvent("productselect", {
          bubbles: true,
          composed: true,
        });
        evt.product = p;
        this.dispatchEvent(evt);
      });

      const img = document.createElement("img");
      img.className = "product-thumb";
      img.alt = p.name || "Product";
      img.src = getSmallThumbUrl(p.thumb);

      const name = document.createElement("div");
      name.className = "product-name";
      name.textContent = p.name;

      const price = document.createElement("div");
      price.className = "product-price";
      price.textContent = `${p.price} kr`;

      card.append(img, name, price);
      this.listEl.appendChild(card);
    });
  }
}
customElements.define("product-list", ProductListView);
