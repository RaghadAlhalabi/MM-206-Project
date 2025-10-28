export class CategoryGridView extends HTMLElement {
  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: "open" });
    this.shadow.innerHTML = `
      <style>
        :host { display:block; }
        .category-list {
          display:grid;
          grid-template-columns:repeat(auto-fill, minmax(160px,1fr));
          gap:12px;
        }
        .category-item {
          padding:14px; border:1px solid #ddd; border-radius:8px;
          background:#fff; cursor:pointer; text-align:center; font-weight:600;
        }
        .category-item:hover { background:#f9f9f9; }
      </style>
      <div class="category-list"></div>
    `;
    this.list = this.shadow.querySelector(".category-list");
  }

  refresh(categories) {
    this.list.innerHTML = "";
    (categories || []).forEach((cat) => {
      const btn = document.createElement("button");
      btn.className = "category-item";
      btn.textContent = cat.catName;
      btn.addEventListener("click", () => {
        const evt = new CustomEvent("categoryselect", {
          bubbles: true,
          composed: true,
        });
        evt.category = cat;
        this.dispatchEvent(evt);
      });
      this.list.appendChild(btn);
    });
  }
}
customElements.define("category-grid", CategoryGridView);
