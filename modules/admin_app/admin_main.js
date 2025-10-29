import { getCategories, getProductsByCategory, adminLogin, getAuthHeaders, getAdminProducts, createProduct, updateProduct, deleteProduct } from "../api_service.js";
import { CategoryView, ProductForm, ProductView, AdminLoginView, AdminDashboardView, AdminProductsView } from "./views/admin_product_views.js";
import { showMessage } from "../msg_handler.js";
import { errorHandler } from "../error_handler.js";

//init -------------------------------------------
const catView = new CategoryView();
const prodView = new ProductView();
const prodForm = new ProductForm();
const adminProducts = new AdminProductsView();

const viewMap = {
    "catview": catView,
    "prodview": prodView,
    "prodform": prodForm
}
const viewContainer = document.getElementById("viewContainer");
const btnAddProd = document.getElementById('btnAddProd');
const btnHome = document.getElementById('btnHome');

// Instantiate admin-specific views
const loginView = new AdminLoginView();
const dashboardView = new AdminDashboardView();

// add to viewMap so navigateTo can append them
viewMap["login"] = loginView;
viewMap["admindash"] = dashboardView;
viewMap["adminproducts"] = adminProducts;

// Decide startup view based on stored auth
const hasAuth = !!getAuthHeaders().Authorization;
if (hasAuth) {
    navigateTo("admindash");
} else {
    navigateTo("login");
}

//------------------------------------------------
function navigateTo(viewName) {
    viewContainer.innerHTML = "";
    viewContainer.appendChild(viewMap[viewName]);
}

//------------------------------------------------
btnHome.addEventListener('click', function(evt) {
   // If an admin is logged in, go to the admin dashboard; otherwise show the login
   const hasAuthNow = !!getAuthHeaders().Authorization;
   if (hasAuthNow) {
       navigateTo("admindash");
   } else {
       navigateTo("login");
   }
});

//------------------------------------------------
btnAddProd.addEventListener('click', function(evt) {
    prodForm.setMode('create');
    navigateTo("prodform");
});

// ---------- Login handling ----------
loginView.addEventListener('adminlogin', async function(evt) {
    try {
        const res = await adminLogin(evt.username, evt.password);
        if (res && res.ok) {
            showMessage("Logged in");
            navigateTo("admindash");
        } else {
            // if adminLogin returns {ok:false, error}
            errorHandler(res.error || new Error('Login failed'));
        }
    } catch (error) {
        errorHandler(error);
    }
});

// ---------- Dashboard navigation ----------
dashboardView.addEventListener('nav:products', async function() {
    try {
        await refreshAdminProducts();
        navigateTo("adminproducts");
    } catch (error) {
        errorHandler(error);
    }
});

dashboardView.addEventListener('nav:orders', function() {
    viewContainer.innerHTML = '';
    const h = document.createElement('h2');
    h.textContent = 'Orders (not implemented yet)';
    viewContainer.appendChild(h);
});

dashboardView.addEventListener('nav:users', function() {
    viewContainer.innerHTML = '';
    const h = document.createElement('h2');
    h.textContent = 'Users (not implemented yet)';
    viewContainer.appendChild(h);
});

dashboardView.addEventListener('nav:reviews', function() {
    viewContainer.innerHTML = '';
    const h = document.createElement('h2');
    h.textContent = 'User comments/reviews (not implemented yet)';
    viewContainer.appendChild(h);
});

//------------------------------------------------
catView.addEventListener('categoryselect', async function(evt) {
    try {
        const categoryId = evt.categoryData.id;
        const products = await getProductsByCategory(categoryId);
        prodView.refresh(products);
        navigateTo("prodview");
    } catch (error) {
        errorHandler(error);
    }
});

//------------------------------------------------
// ---------- Admin products events ----------
adminProducts.addEventListener('product:new', function() {
    prodForm.setMode('create');
    navigateTo('prodform');
});

adminProducts.addEventListener('product:edit', function(evt) {
    prodForm.setMode('edit', evt.product);
    navigateTo('prodform');
});

adminProducts.addEventListener('product:delete', async function(evt) {
    try {
        const product = evt.product;
        if (!product || product.id == null) {
            return;
        }
        const confirmed = window.confirm('Delete this product?');
        if (!confirmed) {
            return;
        }
        await deleteProduct(product.id);
        showMessage('Product deleted');
        await refreshAdminProducts();
        navigateTo('adminproducts');
    } catch (error) {
        errorHandler(error);
    }
});

prodForm.addEventListener('product:create', async function(evt) {
    try {
        await createProduct(evt.formData);
        showMessage('Product created');
        await refreshAdminProducts();
        navigateTo('adminproducts');
    } catch (error) {
        errorHandler(error);
    }
});

prodForm.addEventListener('product:update', async function(evt) {
    try {
        await updateProduct(evt.productId, evt.formData);
        showMessage('Product updated');
        await refreshAdminProducts();
        navigateTo('adminproducts');
    } catch (error) {
        errorHandler(error);
    }
});

async function refreshAdminProducts() {
    const products = await getAdminProducts();
    adminProducts.refresh(products);
}






