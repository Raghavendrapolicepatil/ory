// ==========================================
// Orymart Admin Dashboard
// ==========================================

const API = "https://snackible-backend.onrender.com/api";

const productsCount = document.getElementById("products-count");
const ordersCount = document.getElementById("orders-count");
const usersCount = document.getElementById("users-count");
const revenue = document.getElementById("revenue");

const recentOrders = document.getElementById("recent-orders");
const lowStock = document.getElementById("low-stock");

const topProducts = document.getElementById("top-products");
const latestUsers = document.getElementById("latest-users");

// ==========================================
// Load Dashboard
// ==========================================

async function loadDashboard() {

    try {

        // Products

        const productRes = await fetch(`${API}/products`);
        const products = await productRes.json();

        productsCount.textContent = products.length;

        // Orders

        const token = localStorage.getItem("token");

const orderRes = await fetch(`${API}/admin/orders`, {
    headers: {
        "Authorization": `Bearer ${token}`
    }
});

const orders = await orderRes.json();
        ordersCount.textContent = orders.length;

        // Users

        const userRes = await fetch(`${API}/users`);
        const users = await userRes.json();

        usersCount.textContent = users.length;

      // ==========================================
// Revenue - Delivered Orders Only
// ==========================================

let totalRevenue = 0;

orders.forEach(order => {

    if (order.status?.toLowerCase() === "delivered") {

        totalRevenue += Number(order.totalAmount) || 0;

    }

});

revenue.textContent = "₹" + totalRevenue.toFixed(2);
        // Recent Orders

        loadRecentOrders(orders);

        // Low Stock

        loadLowStock(products);

        //top selling products

        loadTopProducts(products);

        //letest users

        loadLatestUsers(users);


    }

    catch (error) {

        console.log(error);

    }

}

// ==========================================
// Recent Orders
// ==========================================

function loadRecentOrders(orders) {

    recentOrders.innerHTML = "";

    if (orders.length === 0) {

        recentOrders.innerHTML = "<p>No Orders Found</p>";

        return;

    }

    orders.slice(0, 5).forEach(order => {

        recentOrders.innerHTML += `

        <div class="dashboard-item">

            <strong>#${order._id.slice(-6)}</strong>

            <span>

                ₹${order.totalAmount}

            </span>

        </div>

        `;

    });

}

// ==========================================
// Low Stock Products
// ==========================================

function loadLowStock(products) {

    lowStock.innerHTML = "";

    const low = products.filter(product => product.stock <= 5);

    if (low.length === 0) {

        lowStock.innerHTML = "<p>No Low Stock Products</p>";

        return;

    }

    low.forEach(product => {

        lowStock.innerHTML += `

        <div class="dashboard-item">

            <strong>

                ${product.name}

            </strong>

            <span>

                ${product.stock} Left

            </span>

        </div>

        `;

    });

}

// ==========================================
// Top Selling Products
// ==========================================

function loadTopProducts(products) {

    topProducts.innerHTML = "";

    products
        .sort((a, b) => (b.sold || 0) - (a.sold || 0))
        .slice(0, 5)
        .forEach(product => {

            topProducts.innerHTML += `

            <div class="dashboard-item">

                <strong>${product.name}</strong>

                <span>${product.sold || 0} Sold</span>

            </div>

            `;

        });

}

// ==========================================
// Latest Users
// ==========================================

function loadLatestUsers(users) {

    latestUsers.innerHTML = "";

    users
        .slice(-5)
        .reverse()
        .forEach(user => {

            latestUsers.innerHTML += `

            <div class="dashboard-item">

                <strong>${user.name}</strong>

                <span>${user.email}</span>

            </div>

            `;

        });

}


// ==========================================
// Refresh Every 10 Seconds
// ==========================================

loadDashboard();

setInterval(loadDashboard, 10000);



// ==========================================
// Orymart Push Notifications
// ==========================================

const VAPID_PUBLIC_KEY = "BFF1GMB6g0_Orkvcj_zMVUZwD43csELvik0T76Lcc2qF1SO5t5yAwxdnvihjvpPCSL16wqi0a8vn0ZGVQEKCxfY";
const notificationButton = document.getElementById("enable-notifications");
const notificationStatus = document.getElementById("notification-status");

function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = window.atob(base64);

    return Uint8Array.from(
        [...rawData].map(char => char.charCodeAt(0))
    );
}

async function enablePushNotifications() {
    try {
        notificationButton.disabled = true;
        notificationStatus.textContent = "Enabling notifications...";

        if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
            throw new Error("Push notifications are not supported.");
        }

        const token = localStorage.getItem("token");

        if (!token) {
            throw new Error("Admin login required.");
        }

        // Permission must be granted
        if (Notification.permission !== "granted") {
            const permission = await Notification.requestPermission();

            if (permission !== "granted") {
                throw new Error("Please allow notification permission.");
            }
        }

        // Register and wait for Service Worker
        const registration = await navigator.serviceWorker.register(
            "/service-worker.js"
        );

        await navigator.serviceWorker.ready;

      
// Check existing subscription
let subscription = await registration.pushManager.getSubscription();

// Current VAPID public key
const newApplicationServerKey =
    urlBase64ToUint8Array(VAPID_PUBLIC_KEY);

// Compare existing subscription key with current key
if (subscription) {
    const oldKey = subscription.options.applicationServerKey;

    const oldKeyArray = oldKey
        ? Array.from(new Uint8Array(oldKey))
        : [];

    const newKeyArray = Array.from(newApplicationServerKey);

    const sameKey =
        oldKeyArray.length === newKeyArray.length &&
        oldKeyArray.every((byte, index) => byte === newKeyArray[index]);

    // Remove old subscription if keys do not match
    if (!sameKey) {
        await subscription.unsubscribe();
        subscription = null;
        console.log("Old VAPID subscription removed.");
    }
}

// Create fresh subscription if needed
if (!subscription) {
    subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: newApplicationServerKey
    });

    console.log("Fresh VAPID subscription created.");
}


        // Save subscription
        const response = await fetch(`${API}/push/subscribe`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(subscription)
        });

        const result = await response.json();

console.log("PUSH STATUS:", response.status);
console.log("PUSH RESPONSE:", result);

console.log("Push API Status:", response.status);
console.log("Push API Response:", result);
console.log("Subscription Endpoint:", subscription.endpoint);

        if (!response.ok) {
            throw new Error(result.message || "Subscription save failed.");
        }

        notificationStatus.textContent = "Notifications enabled successfully!";
        notificationButton.innerHTML =
            '<i class="ri-check-line"></i> Notifications Enabled';

        alert("Orymart notifications enabled successfully!");

    } catch (error) {
        console.error("Push notification error:", error);
        notificationStatus.textContent = error.message;
        alert(error.message);

    } finally {
        notificationButton.disabled = false;
    }
}


async function checkPushSubscription() {
    try {
        if (!("serviceWorker" in navigator)) return;

        const registration = await navigator.serviceWorker.ready;
        const subscription =
            await registration.pushManager.getSubscription();

        if (subscription && Notification.permission === "granted") {
            notificationStatus.textContent =
                "Notifications enabled successfully!";

            notificationButton.innerHTML =
                '<i class="ri-check-line"></i> Notifications Enabled';
        } else {
            notificationStatus.textContent =
                "Enable notifications to receive new order alerts.";

            notificationButton.innerHTML =
                '<i class="ri-notification-3-line"></i> Enable Notifications';
        }
    } catch (error) {
        console.error("Subscription status error:", error);
    }
}

if (notificationButton) {
    checkPushSubscription();
}


if (notificationButton) {
    notificationButton.addEventListener("click", enablePushNotifications);
}


// ==========================================
// ORYMART ANALYTICS
// ==========================================

async function loadAnalytics() {

    const token = localStorage.getItem("token");

    if (!token) {
        console.log("Admin token not found");
        return;
    }

    try {
        const response = await fetch(
            "https://snackible-backend.onrender.com/api/analytics/overview",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Analytics loading failed");
        }

        console.log("ORYMART ANALYTICS:", data);

    } catch (error) {
        console.error("Analytics Error:", error);
    }
}

loadAnalytics();
