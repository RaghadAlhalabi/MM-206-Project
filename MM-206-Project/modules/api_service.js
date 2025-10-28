import { errorHandler } from "./error_handler.js";
import { Category, Product, ShippingInfo } from "./models.js";
import { sendRequest } from "./utils.js";

const groupkey = "LKJPHY96"; // your groupkey here

//--------------------------------------------------------
export async function getCategories() {
  const url = `https://sukkergris.onrender.com/webshop/categories?key=${groupkey}`;

  try {
    const data = await sendRequest(url);

    //convert from server API-data to app model-data
    const modelData = data.map(function (value) {
      const cat = new Category();
      cat.setFromApiData(value);
      return cat;
    });

    return modelData;
  } catch (error) {
    errorHandler(error);
  }
}

//--------------------------------------------------------
export async function getAllProducts() {
  const url = `https://sukkergris.onrender.com/webshop/products?key=${groupkey}`;

  try {
    const data = await sendRequest(url);

    //convert from server API-data to app model-data
    const modelData = data.map(function (value) {
      const prod = new Product();
      prod.setFromApiData(value);
      return prod;
    });

    return modelData;
  } catch (error) {
    errorHandler(error);
  }
}

//--------------------------------------------------------
export async function getProductsByCategory(catId) {
  const id = Number(catId); // ensure it's a number
  const url = `https://sukkergris.onrender.com/webshop/products?category=${id}&key=${groupkey}`;

  try {
    const data = await sendRequest(url);

    const modelData = data.map(function (value) {
      const prod = new Product();
      prod.setFromApiData(value);
      return prod;
    });

    return modelData;
  } catch (error) {
    errorHandler(error);
  }
}

//--------------------------------------------------------
export async function getProductById(id) {
  const url = `https://sukkergris.onrender.com/webshop/products?id=${id}&key=${groupkey}`;

  try {
    const data = await sendRequest(url);

    //convert from server API-data to app model-data
    const modelData = new Product();
    modelData.setFromApiData(data[0]);
    return modelData;
  } catch (error) {
    errorHandler(error);
  }
}

//--------------------------------------------------------
export async function addProduct(product) {
  const url = `https://sukkergris.onrender.com/webshop/products?key=${groupkey}`;

  const cfg = {
    method: "POST",
    body: product, //NB! product as formdata
  };

  try {
    const data = await sendRequest(url, cfg);
    return data;
  } catch (error) {
    errorHandler(error);
  }
}

//---------------------------------------------------------
function resolveImageGroupKey(filename) {
  // Seeded images use the shared GFTPOE21 key (per docs Note 2).
  // Your own uploads will have filenames that don't start with "GFTPOE21-".
  return filename && filename.startsWith("GFTPOE21-") ? "GFTPOE21" : groupkey;
}

export function getLargeThumbUrl(filename) {
  if (!filename) return "";
  const gk = resolveImageGroupKey(filename);
  // Seeded (GFTPOE21) has no /large/ -> fall back to /small/
  return gk === "GFTPOE21"
    ? `https://sukkergris.onrender.com/images/${gk}/small/${filename}`
    : `https://sukkergris.onrender.com/images/${gk}/large/${filename}`;
}

export function getSmallThumbUrl(filename) {
  if (!filename) return "";
  const gk = resolveImageGroupKey(filename);
  return `https://sukkergris.onrender.com/images/${gk}/small/${filename}`;
}
// FILE: modules/api_service.js  (append at the end)

//--------------------------------------------------------
export async function getShippingTypes() {
  const url = `https://sukkergris.onrender.com/logistics/shippingtypes?key=${groupkey}`;
  try {
    const data = await sendRequest(url); // [{id, shipping_type, price}, ...]
    return data.map((row) => {
      const s = new ShippingInfo();
      s.setFromApiData(row);
      return s;
    });
  } catch (error) {
    errorHandler(error);
  }
}

//--------------------------------------------------------
export async function addOrder(orderBody) {
  const url = `https://sukkergris.onrender.com/webshop/orders?key=${groupkey}`;
  const cfg = {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(orderBody),
  };
  try {
    const data = await sendRequest(url, cfg);
    // Server returns created order (e.g., order number, etc.)
    return data;
  } catch (error) {
    errorHandler(error);
  }
}
