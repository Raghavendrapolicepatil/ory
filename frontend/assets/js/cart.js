
// ======================================
// Orymart Cart Manager V3 + Analytics
// ======================================

// Load Latest Cart
function getLatestCart() {
    try {
        return JSON.parse(localStorage.getItem("cart")) || [];
    } catch (error) {
        return [];
    }
}

// Global Cart
let cart = getLatestCart();

// ======================================
// Analytics Tracker
// ======================================

function getAnalyticsSession() {
    let sessionId = localStorage.getItem("orymart_session");

    if (!sessionId) {
        sessionId = window.crypto?.randomUUID?.() ||
            "ory-" + Date.now() + "-" +
            Math.random().toString(36).slice(2);

        localStorage.setItem("orymart_session", sessionId);
    }

    return sessionId;
}

function trackEvent(eventName, details = {}) {
    try {
        fetch("https://snackible-backend.onrender.com/api/analytics/track", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                event: eventName,
                sessionId: getAnalyticsSession(),
                details,
                page: window.location.pathname
            }),
            keepalive: true
        }).catch(error => {
            console.warn("Analytics error:", error);
        });
    } catch (error) {
        console.warn("Analytics error:", error);
    }
}

// ======================================
// Save Cart
// ======================================

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));

    window.dispatchEvent(new Event("cartUpdated"));

    updateCartCount();

    if (typeof refreshFloatingCart === "function") {
        refreshFloatingCart();
    }

    if (typeof updateFloatingCart === "function") {
        updateFloatingCart();
    }
}

// ======================================
// Add Product
// ======================================

function addToCart(id, name, price, image, weight, isTodayDeal = false) {

    cart = getLatestCart();

    const product = cart.find(item => item.id === id);

    if (product) {

        if (isTodayDeal === true || product.isTodayDeal === true) {

            product.isTodayDeal = true;
            product.qty = 1;

        } else {

            product.qty++;

        }

    } else {

        cart.push({
            id,
            name,
            price,
            image,
            weight,
            qty: 1,
            isTodayDeal: isTodayDeal === true
        });

    }

    const updatedProduct = cart.find(item => item.id === id);

    trackEvent("add_to_cart", {
        productId: String(id),
        productName: String(name || "").slice(0, 100),
        price: Number(price) || 0,
        quantity: updatedProduct?.qty || 1
    });

    saveCart();

}

// ======================================
// Increase Quantity
// ======================================

function increaseQty(id) {
    cart = getLatestCart();

    const product = cart.find(item => item.id === id);
    if (!product) return;

    if (product.isTodayDeal === true) {
        product.qty = 1;
        saveCart();
        return;
    }

    product.qty++;

    trackEvent("quantity_increased", {
        productId: String(id),
        productName: product.name,
        quantity: product.qty
    });

    saveCart();
}

// ======================================
// Decrease Quantity
// ======================================

function decreaseQty(id) {
    cart = getLatestCart();

    const product = cart.find(item => item.id === id);
    if (!product) return;

    if (product.qty <= 1) {
        removeFromCart(id);
        return;
    }

    product.qty--;

    trackEvent("quantity_decreased", {
        productId: String(id),
        productName: product.name,
        quantity: product.qty
    });

    saveCart();
}

// ======================================
// Remove Product
// ======================================

function removeFromCart(id) {
    cart = getLatestCart();

    const product = cart.find(item => item.id === id);

    if (!product) return;

    trackEvent("remove_from_cart", {
        productId: String(id),
        productName: product.name,
        quantity: product.qty
    });

    cart = cart.filter(item => item.id !== id);

    saveCart();
}

// ======================================
// Clear Cart
// ======================================

function clearCart() {
    cart = [];
    saveCart();
}

// ======================================
// Get Cart Items
// ======================================

function getCartItems() {
    cart = getLatestCart();
    return cart;
}

// ======================================
// Get Product Qty
// ======================================

function getProductQty(id) {
    cart = getLatestCart();

    const product = cart.find(item => item.id === id);

    return product ? product.qty : 0;
}

// ======================================
// Check In Cart
// ======================================

function isInCart(id) {
    cart = getLatestCart();
    return cart.some(item => item.id === id);
}

// ======================================
// Get Total Price
// ======================================

function getCartTotal() {
    cart = getLatestCart();

    return cart.reduce((total, item) => {
        return total + (item.price * item.qty);
    }, 0);
}

// ======================================
// Update Cart Badge
// ======================================

function updateCartCount() {
    cart = getLatestCart();

    const badge = document.getElementById("cart-count");
    if (!badge) return;

    const totalItems = cart.reduce((sum, item) => {
        return sum + item.qty;
    }, 0);

    badge.textContent = totalItems;

    badge.style.display = totalItems > 0 ? "flex" : "none";
}

// ======================================
// Auto Sync
// ======================================

document.addEventListener("DOMContentLoaded", () => {
    cart = getLatestCart();
    updateCartCount();
});

window.addEventListener("pageshow", () => {
    cart = getLatestCart();
    updateCartCount();

    if (typeof refreshFloatingCart === "function") {
        refreshFloatingCart();
    }

    if (typeof updateFloatingCart === "function") {
        updateFloatingCart();
    }

    if (
        typeof refreshProduct === "function" &&
        typeof allProducts !== "undefined" &&
        Array.isArray(allProducts)
    ) {
        allProducts.forEach(product => {
            refreshProduct(product.id);
        });
    }
});

// Same Tab Sync
window.addEventListener("cartUpdated", () => {
    cart = getLatestCart();
    updateCartCount();
});

// Other Tabs Sync
window.addEventListener("storage", () => {
    cart = getLatestCart();
    updateCartCount();
});
