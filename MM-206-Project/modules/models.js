//======================================
export class Product {
  // ...
  setFromApiData(apiData) {
    // helpers
    const toNum = (v) =>
      v === "" || v === null || v === undefined ? null : Number(v);
    const toInt = (v) =>
      v === "" || v === null || v === undefined ? null : parseInt(v, 10);

    // Core identity / naming
    this.id = apiData.id ?? null;
    this.catId = apiData.category_id ?? null;
    this.categoryName = apiData.category_name ?? apiData.categoryName ?? null;

    this.name = apiData.name ?? "";
    this.heading = apiData.heading ?? null; // short headline
    this.descr = apiData.description ?? "";

    // Media
    this.thumb = apiData.thumb ?? "";

    // Pricing / discount (normalize to numbers)
    this.price = toNum(apiData.price) ?? 0;
    this.discountPercent = toNum(apiData.discount) ?? 0; // API uses "discount" as percent

    // Inventory
    this.stock = toInt(apiData.stock) ?? 0;

    // Shipping ETA (API uses expected_shipped ISO string)
    this.expectedShipped = apiData.expected_shipped ?? null; // keep the raw ISO
    this.eta = this.expectedShipped; // alias used by views

    // Ratings
    const r = toNum(apiData.rating);
    this.rating = r == null ? 0 : Math.max(0, Math.min(5, r)); // clamp 0–5
    this.numberOfRatings = toInt(apiData.number_of_ratings) ?? 0;

    // Nutrition (numbers-as-strings → numbers)
    this.carbohydrates = toNum(apiData.carbohydrates);
    this.fat = toNum(apiData.fat);
    this.protein = toNum(apiData.protein);
    this.energy = toInt(apiData.energy);

    // Flags / misc
    this.reservedMembers = !!apiData.reserved_members;
    this.static = !!apiData.static;
    this.productNum = apiData.product_num ?? null;

    // Extras (optional)
    this.extra1 = apiData.extra_1 ?? null;
    this.extra2 = apiData.extra_2 ?? null;
  }

  // (Optional) handy computed fields for your views:
  get hasDiscount() {
    return (this.discountPercent ?? 0) > 0;
  }
  get priceNow() {
    const d = this.discountPercent ?? 0;
    return d > 0 ? Math.round(this.price * (100 - d)) / 100 : this.price;
  }
}

//======================================
export class ShippingInfo {
  setFromApiData(apiData) {
    this.id = apiData.id;
    this.shipping_type = apiData.shipping_type ?? apiData.type ?? "";
    this.price = Number(apiData.price ?? 0);
  }
  get label() {
    return `${this.shipping_type} (${this.price.toFixed(2)} kr)`;
  }
}

//======================================
export class Category {
  //----------------------
  setFromApiData(apiData) {
    this.id = apiData.id;
    this.catName = apiData.category_name;
    this.catDescr = apiData.description;

    //if needed, add more properties
  }
}

//======================================

// Add more model-classes below, e.g.:
// Order, User, Comment...
