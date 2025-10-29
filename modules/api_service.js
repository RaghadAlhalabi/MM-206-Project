import { errorHandler } from "./error_handler.js";
import { Category, Product } from "./models.js";
import { sendRequest, createBasicAuthString } from "./utils.js";

const groupkey = "LKJPHY96"; // your groupkey here

// Admin auth storage keys
const AUTH_TOKEN_KEY = "authToken"; // if server returns a bearer token
const AUTH_BASIC_KEY = "authBasic"; // if using Basic auth (email:password)

//--------------------------------------------------------
// Auth helpers (used by admin pages)
export function getAuthHeaders() {
  // Prefer token if present
  const token = safeLocalStorageGet(AUTH_TOKEN_KEY);
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  const basic = safeLocalStorageGet(AUTH_BASIC_KEY);
  if (basic) {
    return { Authorization: basic };
  }
  return {};
}

export function withAuth(cfg = {}) {
  const headers = { ...(cfg.headers || {}), ...getAuthHeaders() };
  return { ...cfg, headers };
}

export function adminLogout() {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_BASIC_KEY);
  } catch {}
}

export async function adminLogin(username, password) {
  try {
    const basic = createBasicAuthString(username, password);
    const url = `https://sukkergris.onrender.com/users/adminlogin?key=${groupkey}`;
    const cfg = {
      method: "POST",
      headers: { Authorization: basic },
    };

    const data = await sendRequest(url, cfg);

    if (data && data.token) {
      try {
        localStorage.setItem(AUTH_TOKEN_KEY, data.token);
      } catch {}
    }

    try {
      localStorage.setItem(AUTH_BASIC_KEY, basic);
    } catch {}

    return { ok: true, token: data && data.token };
  } catch (error) {
    errorHandler(error);
    return { ok: false, error };
  }
}

function safeLocalStorageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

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

  const cfg = withAuth({
    method: "POST",
    body: product, //NB! product as formdata
  });

  try {
    const data = await sendRequest(url, cfg);
    return data;
  } catch (error) {
    errorHandler(error);
  }
}

//--------------------------------------------------------
// Admin product helpers
export async function getAdminProducts() {
  const url = `https://sukkergris.onrender.com/webshop/products?key=${groupkey}`;
  const cfg = withAuth({ method: "GET" });

  try {
    const data = await sendRequest(url, cfg);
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

export async function createProduct(formData) {
  const url = `https://sukkergris.onrender.com/webshop/products?key=${groupkey}`;
  const cfg = withAuth({
    method: "POST",
    body: formData,
  });

  try {
    return await sendRequest(url, cfg);
  } catch (error) {
    errorHandler(error);
  }
}

export async function updateProduct(productId, formData) {
  if (productId != null) {
    formData.set("id", productId);
  }

  const url = `https://sukkergris.onrender.com/webshop/products?key=${groupkey}`;
  const cfg = withAuth({
    method: "PUT",
    body: formData,
  });

  try {
    return await sendRequest(url, cfg);
  } catch (error) {
    errorHandler(error);
  }
}

export async function deleteProduct(productId) {
  const url = `https://sukkergris.onrender.com/webshop/products?id=${encodeURIComponent(
    productId
  )}&key=${groupkey}`;
  const cfg = withAuth({ method: "DELETE" });

  try {
    return await sendRequest(url, cfg);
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
