
const ANALYTICS_URL =
    "https://snackible-backend.onrender.com/api/analytics/overview";

const token = localStorage.getItem("token");

let admin = null;

try {
    admin = JSON.parse(localStorage.getItem("admin") || "null");
} catch (error) {
    admin = null;
}

// Admin Protection
if (!token || !admin || admin.role !== "admin") {
    window.location.href = "login.html";
}

function formatNumber(value) {
    return (Number(value) || 0).toLocaleString("en-IN");
}

function updateAnalytics(data) {
    const values = {
        totalEvents: data.totalEvents,
        totalSessions: data.totalSessions,
        productViews: data.productViews,
        addToCart: data.addToCart,
        checkoutFailed: data.checkoutFailed,
        orderSuccess: data.orderSuccess,
        checkoutStarted: data.checkoutStarted
    };

    Object.entries(values).forEach(([id, value]) => {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = formatNumber(value);
        }
    });

    document.getElementById("journeyViews").textContent =
        formatNumber(data.productViews);

    document.getElementById("journeyCart").textContent =
        formatNumber(data.addToCart);

    document.getElementById("journeyCheckout").textContent =
        formatNumber(data.checkoutStarted);

    document.getElementById("journeyOrders").textContent =
        formatNumber(data.orderSuccess);

    document.getElementById("checkoutFailedSmall").textContent =
        formatNumber(data.checkoutFailed);

    document.getElementById("ordersSmall").textContent =
        formatNumber(data.orderSuccess);

    document.getElementById("lastUpdated").textContent =
        new Date().toLocaleString("en-IN");
}

async function loadAnalytics() {
    const button = document.getElementById("refreshBtn");
    const errorBox = document.getElementById("errorMessage");

    button.disabled = true;
    button.innerHTML = '<i class="ri-loader-4-line"></i> Loading...';
    errorBox.hidden = true;

    try {
        const response = await fetch(ANALYTICS_URL, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("token");
            localStorage.removeItem("admin");
            window.location.href = "login.html";
            return;
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load analytics");
        }

        updateAnalytics(data);

        console.log("ORYMART ANALYTICS:", data);

    } catch (error) {
        console.error("Analytics Error:", error);

        errorBox.textContent = error.message;
        errorBox.hidden = false;

    } finally {
        button.disabled = false;
        button.innerHTML = '<i class="ri-refresh-line"></i> Refresh';
    }
}

document.getElementById("refreshBtn")
    .addEventListener("click", loadAnalytics);

loadAnalytics();
