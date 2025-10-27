// modules/user_app/views/product_detail_view.js
import { getSmallThumbUrl, getLargeThumbUrl } from "../../api_service.js";

export class ProductDetailView extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>
        :host { display:block; }
        .detail {
          display:grid; gap:12px; max-width:800px;
        }
        .media {
          position:relative; width:fit-content;
        }
        .img {
          width:320px; height:320px; object-fit:cover; border-radius:12px; background:#fafafa;
        }
        .badge {
          position:absolute; top:8px; left:8px;
          padding:6px 10px; border-radius:999px;
          background:#d00000; color:#fff; font-weight:700; font-size:0.9rem;
          display:none;
        }
        .name { font-size:1.1rem; font-weight:700; }
        .heading { font-size:1.6rem; font-weight:900; }
        .meta { color:#555; }
        .price { display:flex; gap:12px; align-items:baseline; }
        .price-now { font-size:1.25rem; font-weight:800; }
        .price-was { text-decoration:line-through; color:#999; }
        .stock { font-weight:600; }
        .stock.out { color:#b00020; }
        .eta { color:#444; }
        .rating { display:flex; gap:2px; align-items:center; }
        .star { font-size:1.2rem; line-height:1; }
        .star.dim { opacity:0.3; }
        .actions { display:flex; gap:12px; flex-wrap:wrap; margin-top:4px; }
        button {
          padding:10px 14px; border:1px solid #ccc; border-radius:10px;
          background:#f7f7f7; cursor:pointer;
        }
        button:hover { background:#eee; }
      </style>
      <section class="detail">
        <div class="media">
          <span class="badge" id="discountBadge"></span>
          <img class="img" id="img" alt="Product image" />
        </div>
        <div class="name" id="heading"></div>
        <div class="name" id="name"></div>
        <div class="meta" id="category"></div>

        <div class="price">
          <span class="price-now" id="priceNow"></span>
          <span class="price-was" id="priceWas" hidden></span>
        </div>

        <div class="stock" id="stock"></div>
        <div class="eta" id="eta" hidden></div>

        <div class="rating" id="rating" hidden></div>

        <p class="descr" id="descr"></p>

        <div class="actions">
          <button id="btnBuy">Buy this item</button>
          <button id="btnGoCart">Go to shopping cart</button>
          <button id="btnHome">Home</button>
        </div>
      </section>
    `;

    this.$ = (sel) => shadow.querySelector(sel);
    this.$img = this.$("#img");
    this.$badge = this.$("#discountBadge");
    this.$name = this.$("#name");
    this.$heading = this.$("#heading");
    this.$category = this.$("#category");
    this.$priceNow = this.$("#priceNow");
    this.$priceWas = this.$("#priceWas");
    this.$stock = this.$("#stock");
    this.$eta = this.$("#eta");
    this.$rating = this.$("#rating");
    this.$descr = this.$("#descr");

    // Forward button clicks to outer controller
    this.$("#btnBuy").addEventListener("click", () =>
      this.dispatchEvent(
        new CustomEvent("buy", {
          bubbles: true,
          composed: true,
          detail: { product: this.product },
        })
      )
    );
    this.$("#btnGoCart").addEventListener("click", () =>
      this.dispatchEvent(
        new CustomEvent("gocart", { bubbles: true, composed: true })
      )
    );
    this.$("#btnHome").addEventListener("click", () =>
      this.dispatchEvent(
        new CustomEvent("home", { bubbles: true, composed: true })
      )
    );
  }
  formatPrice(kr) {
    const n = Number(kr ?? 0);
    // Keep it simple: “xx.xx kr”
    return `${(Math.round(n * 100) / 100).toFixed(2)} kr`;
  }
  formatEta(etaLike) {
    if (!etaLike) return null;
    // If it looks like an ISO date, present a nice local date
    const d = new Date(etaLike);
    if (!isNaN(d)) {
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }
    // Otherwise just show what we got
    return String(etaLike);
  }
  setProduct(p) {
    this.product = p;

    // Image
    this.$img.src = getLargeThumbUrl(p.thumb);
    this.$img.onerror = () => {
      this.$img.src = getSmallThumbUrl(p.thumb);
    };

    // Heading/name + category
    this.$heading.textContent = p.heading ?? "";
    this.$name.textContent = p.name ?? "";
    this.$category.textContent = p.categoryName
      ? `Category: ${p.categoryName}`
      : "";

    // Price + discount
    const price = Number(p.price ?? 0);
    const discount = Number(p.discountPercent ?? p.discount ?? 0);
    if (discount > 0) {
      const discounted = Math.max(0, price * (1 - discount / 100)); // FIXED
      this.$badge.textContent = `-${discount}%`;
      this.$badge.style.display = "inline-block";
      this.$priceNow.textContent = this.formatPrice(discounted);
      this.$priceWas.hidden = false;
      this.$priceWas.textContent = this.formatPrice(price);
    } else {
      this.$badge.style.display = "none";
      this.$priceNow.textContent = this.formatPrice(price);
      this.$priceWas.hidden = true;
    }

    // Stock + ETA
    const stock = Number(p.stock ?? 0);
    const etaLike = p.eta ?? p.expectedShipped ?? p.estimatedDelivery ?? null;
    const etaText = this.formatEta(etaLike);

    if (stock > 0) {
      this.$stock.classList.remove("out");
      this.$stock.textContent = `In stock: ${stock}`;
      this.$eta.hidden = true;
    } else {
      this.$stock.classList.add("out");
      this.$stock.textContent = "Not in stock";
      this.$eta.hidden = false;
      this.$eta.textContent = `Estimated delivery: ${
        etaText ?? "to be confirmed"
      }`;
    }

    // Rating -> stars (1–5)
    const rating = Math.max(0, Math.min(5, Number(p.rating ?? 0)));
    const ratingCount = Number(p.numberOfRatings ?? p.number_of_ratings ?? 0);
    if (rating > 0) {
      this.$rating.hidden = false;
      this.$rating.innerHTML = "";
      for (let i = 1; i <= 5; i++) {
        const span = document.createElement("span");
        span.className = `star${i <= rating ? "" : " dim"}`;
        span.textContent = "★";
        this.$rating.appendChild(span);
      }
      const sr = document.createElement("span");
      sr.style.marginLeft = "6px";
      sr.textContent = `(${rating}/5${
        ratingCount ? `, ${ratingCount} ratings` : ""
      })`;
      this.$rating.appendChild(sr);
    } else {
      this.$rating.hidden = true;
      this.$rating.innerHTML = "";
    }

    // Description
    this.$descr.textContent = p.descr ?? "";
  }
}
customElements.define("product-detail", ProductDetailView);
