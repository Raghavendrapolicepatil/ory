
const ANALYTICS_URL =
    "https://snackible-backend.onrender.com/api/analytics/overview";

const token = localStorage.getItem("token");

function formatNumber(value) {
    return (Number(value) || 0).toLocaleString("en-IN");
}

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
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
        setText(id, formatNumber(value));
    });

    setText("journeyViews", formatNumber(data.productViews));
    setText("journeyCart", formatNumber(data.addToCart));
    setText("journeyCheckout", formatNumber(data.checkoutStarted));
    setText("journeyOrders", formatNumber(data.orderSuccess));

    setText("checkoutFailedSmall", formatNumber(data.checkoutFailed));
    setText("ordersSmall", formatNumber(data.orderSuccess));

    setText("lastUpdated", new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata"
    }));

    // Today vs Yesterday
    setText("todayEvents", formatNumber(data.today?.totalEvents));
    setText("yesterdayEvents", formatNumber(data.yesterday?.totalEvents));

    setText("todayOrders", formatNumber(data.today?.orderSuccess));
    setText("yesterdayOrders", formatNumber(data.yesterday?.orderSuccess));

    // Daily history
    updateHistory(data.dailyHistory || []);
}

function updateHistory(history) {
    const tbody = document.getElementById("analyticsHistoryBody");

    if (!tbody) return;

    tbody.innerHTML = "";

    if (!history.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center;padding:20px;">
                    No analytics history available
                </td>
            </tr>
        `;
        return;
    }

    history.forEach(day => {
        const row = document.createElement("tr");

        const dateCell = document.createElement("td");
        const eventsCell = document.createElement("td");
        const viewsCell = document.createElement("td");
        const cartCell = document.createElement("td");
        const ordersCell = document.createElement("td");

        dateCell.textContent = day._id || "-";
        eventsCell.textContent = formatNumber(day.totalEvents);
        viewsCell.textContent = formatNumber(day.productViews);
        cartCell.textContent = formatNumber(day.addToCart);
        ordersCell.textContent = formatNumber(day.orderSuccess);

        row.append(
            dateCell,
            eventsCell,
            viewsCell,
            cartCell,
            ordersCell
        );

        tbody.appendChild(row);
    });
}

function showError(message) {
    const errorBox = document.getElementById("errorMessage");

    if (!errorBox) return;

    errorBox.textContent = message;
    errorBox.hidden = false;
}

async function loadAnalytics() {
    const button = document.getElementById("refreshBtn");
    const errorBox = document.getElementById("errorMessage");

    const periodElement = document.getElementById("analyticsPeriod");
    const dateElement = document.getElementById("analyticsDate");

    const period = periodElement?.value || "today";
    const selectedDate = dateElement?.value || "";

    if (period === "custom" && !selectedDate) {
        showError("Please select a date first.");
        return;
    }

    if (button) {
        button.disabled = true;
        button.textContent = "Loading...";
    }

    if (errorBox) {
        errorBox.hidden = true;
    }

    try {
        const params = new URLSearchParams({ period });

        if (period === "custom") {
            params.set("date", selectedDate);
        }

        const response = await fetch(
            `${ANALYTICS_URL}?${params.toString()}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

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
        showError(error.message);

    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = "Refresh";
        }
    }
}

// Apply filter
document.getElementById("applyFilterBtn")
    ?.addEventListener("click", loadAnalytics);

// Refresh overview
document.getElementById("refreshBtn")
    ?.addEventListener("click", loadAnalytics);

// Refresh history
document.getElementById("historyRefreshBtn")
    ?.addEventListener("click", loadAnalytics);

// Show custom date input only for custom period
const periodElement = document.getElementById("analyticsPeriod");
const dateElement = document.getElementById("analyticsDate");

function updateDateInput() {
    if (!periodElement || !dateElement) return;

    const isCustom = periodElement.value === "custom";

    dateElement.style.display = isCustom ? "block" : "none";
    dateElement.disabled = !isCustom;
}

periodElement?.addEventListener("change", updateDateInput);

updateDateInput();

// Initial load
loadAnalytics();
