// ==========================================
// ORYMART CUSTOMER MANAGEMENT
// ==========================================

const API = "https://snackible-backend.onrender.com/api";

const usersBox = document.getElementById("users-list");
const searchInput = document.getElementById("searchUser");
const filterSelect = document.getElementById("customerFilter");

const totalUsers = document.getElementById("totalUsers");
const orderedCustomers = document.getElementById("orderedCustomers");
const totalOrders = document.getElementById("totalOrders");
const repeatCustomers = document.getElementById("repeatCustomers");

const customerCount = document.getElementById("customerCount");

const refreshBtn = document.getElementById("refreshBtn");
const exportBtn = document.getElementById("exportBtn");

let customers = [];

// ==========================================
// HELPERS
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function formatDate(date) {

    if (!date) return "Never";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "N/A";

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function formatMoney(amount) {

    return Number(amount || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });

}

// ==========================================
// LOAD CUSTOMERS
// ==========================================

async function loadCustomers() {

    const token = localStorage.getItem("token");

    if (!token) {

        usersBox.innerHTML = `
            <div class="error-state">
                Admin login required. Please login again.
            </div>
        `;

        return;
    }

    usersBox.innerHTML = `
        <div class="loading-state">
            <i class="ri-loader-4-line"></i>
            Loading customers...
        </div>
    `;

    refreshBtn.disabled = true;

    try {

        const response = await fetch(
            `${API}/admin/customers`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            throw new Error("Session expired. Please login again.");
        }

        if (response.status === 403) {
            throw new Error("Admin access required.");
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to load customers.");
        }

        customers = Array.isArray(data.customers)
            ? data.customers
            : [];

        updateStats(data.stats || {});

        displayCustomers();

    } catch (error) {

        console.error("Customer Load Error:", error);

        usersBox.innerHTML = `
            <div class="error-state">
                ${escapeHTML(error.message)}
            </div>
        `;

        customerCount.textContent = "Unable to load customers";

    } finally {

        refreshBtn.disabled = false;

    }

}

// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateStats(stats) {

    totalUsers.textContent = stats.totalUsers ?? 0;

    orderedCustomers.textContent =
        stats.orderedCustomers ?? 0;

    totalOrders.textContent =
        stats.totalOrders ?? 0;

    repeatCustomers.textContent =
        stats.repeatCustomers ?? 0;

}

// ==========================================
// CUSTOMER FILTER
// ==========================================

function getFilteredCustomers() {

    const searchValue =
        searchInput.value.trim().toLowerCase();

    const filterValue = filterSelect.value;

    return customers.filter(customer => {

        const name = String(customer.name || "").toLowerCase();
        const phone = String(customer.phone || "").toLowerCase();

        const matchesSearch =
            name.includes(searchValue) ||
            phone.includes(searchValue);

        let matchesFilter = true;

        if (filterValue === "ordered") {
            matchesFilter = customer.totalOrders >= 1;
        }

        if (filterValue === "repeat") {
            matchesFilter = customer.totalOrders >= 2;
        }

        if (filterValue === "new") {
            matchesFilter = customer.totalOrders === 0;
        }

        return matchesSearch && matchesFilter;

    });

}

// ==========================================
// DISPLAY CUSTOMERS
// ==========================================

function displayCustomers() {

    const filtered = getFilteredCustomers();

    customerCount.textContent =
        `${filtered.length} customers found`;

    if (filtered.length === 0) {

        usersBox.innerHTML = `
            <div class="empty-state">
                <i class="ri-user-search-line"></i>
                <h3>No Customers Found</h3>
                <p>Try another search or filter.</p>
            </div>
        `;

        return;
    }

    usersBox.innerHTML = filtered.map(customer => {

        const orderCount = Number(customer.totalOrders || 0);

        let badgeClass = "new";
        let badgeText = "No Orders Yet";

        if (orderCount >= 2) {
            badgeClass = "repeat";
            badgeText = "Repeat Customer";
        } else if (orderCount === 1) {
            badgeClass = "ordered";
            badgeText = "Ordered";
        }

        return `
            <div class="customer-card">

                <div class="customer-main">

                    <div class="customer-name">
                        ${escapeHTML(customer.name || "Orymart Customer")}
                    </div>

                    <div class="customer-phone">
                        <i class="ri-phone-line"></i>
                        ${escapeHTML(customer.phone || "Not Available")}
                    </div>

                    <div class="customer-date">
                        <i class="ri-calendar-line"></i>
                        Joined: ${formatDate(customer.joinedAt)}
                    </div>

                    <div class="customer-address">
                        <i class="ri-map-pin-line"></i>
                        ${escapeHTML(customer.address || "No delivery address yet")}
                    </div>

                    <span class="customer-badge ${badgeClass}">
                        ${badgeText}
                    </span>

                </div>

                <div class="customer-meta">

                    <div class="customer-meta-item">
                        <span>Total Orders</span>
                        <strong>${orderCount}</strong>
                    </div>

                    <div class="customer-meta-item">
                        <span>Total Spent</span>
                        <strong>${formatMoney(customer.totalSpent)}</strong>
                    </div>

                    <div class="customer-meta-item">
                        <span>Last Order</span>
                        <strong>${formatDate(customer.lastOrderDate)}</strong>
                    </div>

                </div>

            </div>
        `;

    }).join("");

}

// ==========================================
// SEARCH
// ==========================================

searchInput.addEventListener("input", displayCustomers);

// ==========================================
// FILTER
// ==========================================

filterSelect.addEventListener("change", displayCustomers);

// ==========================================
// REFRESH
// ==========================================

refreshBtn.addEventListener("click", loadCustomers);

// ==========================================
// CSV EXPORT
// ==========================================

function csvSafe(value) {

    let text = String(value ?? "");

    // Prevent spreadsheet formula injection.
    if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;

}

exportBtn.addEventListener("click", () => {

    if (customers.length === 0) {
        alert("No customers available to export.");
        return;
    }

    const headers = [
        "Name",
        "Phone",
        "Joined Date",
        "Total Orders",
        "Total Spent",
        "Last Order",
        "Last Delivery Address"
    ];

    const rows = customers.map(customer => [

        customer.name || "Orymart Customer",

        customer.phone || "",

        formatDate(customer.joinedAt),

        customer.totalOrders || 0,

        customer.totalSpent || 0,

        formatDate(customer.lastOrderDate),

        customer.address || ""

    ]);

    const csv = [
        headers.map(csvSafe).join(","),
        ...rows.map(row => row.map(csvSafe).join(","))
    ].join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "orymart-customers.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

});

// ==========================================
// INITIAL LOAD
// ==========================================

loadCustomers();