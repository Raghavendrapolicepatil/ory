// ==========================================
// ORYMART CUSTOMER ANALYTICS
// ==========================================

const ANALYTICS_API =
    "https://snackible-backend.onrender.com/api/analytics/track";

// Create or reuse customer session
function getAnalyticsSession() {
    let sessionId = localStorage.getItem("orymart_session");

    if (!sessionId) {
        sessionId =
            window.crypto?.randomUUID?.() ||
            "ory-" + Date.now() + "-" + Math.random().toString(36).slice(2);

        localStorage.setItem("orymart_session", sessionId);
    }

    return sessionId;
}

// Track customer event
async function trackEvent(event, details = {}) {
    try {
        const response = await fetch(ANALYTICS_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                event,
                sessionId: getAnalyticsSession(),
                details,
                page: window.location.pathname
            }),
            keepalive: true
        });

        if (!response.ok) {
            console.warn("Analytics event failed:", event);
        }

    } catch (error) {
        // Analytics must never interrupt shopping
        console.warn("Analytics unavailable:", error.message);
    }
}

// Product viewed
function trackProductView(product) {
    trackEvent("product_view", {
        productId: String(product.id || product._id || ""),
        productName: String(product.name || "").slice(0, 100)
    });
}

// Add to cart
function trackAddToCart(product, quantity = 1) {
    trackEvent("add_to_cart", {
        productId: String(product.id || product._id || ""),
        productName: String(product.name || "").slice(0, 100),
        quantity: Number(quantity) || 1
    });
}

// Remove from cart
function trackRemoveFromCart(product, quantity = 1) {
    trackEvent("remove_from_cart", {
        productId: String(product.id || product._id || ""),
        quantity: Number(quantity) || 1
    });
}

// Quantity changes
function trackQuantityChange(product, action, quantity) {
    trackEvent(
        action === "increase"
            ? "quantity_increased"
            : "quantity_decreased",
        {
            productId: String(product.id || product._id || ""),
            quantity: Number(quantity) || 1
        }
    );
}

// Checkout started
function trackCheckoutStarted() {
    trackEvent("checkout_started");
}

// Checkout failed
function trackCheckoutFailed(reason) {
    trackEvent("checkout_failed", {
        reason: String(reason || "unknown").slice(0, 100)
    });
}

// Order successful — call only after server confirms order
function trackOrderSuccess(orderId) {
    trackEvent("order_success", {
        orderId: String(orderId || "")
    });
}