// ==========================================
// Check Empty Checkout
// ==========================================

function checkEmptyCheckout() {

    const checkoutContent =
        document.getElementById("checkout-content");

    const emptyCheckout =
        document.getElementById("empty-checkout");

    const checkoutFooter =
        document.getElementById("checkout-footer");


    // Normal grocery cart
    const cart =
        JSON.parse(
            localStorage.getItem("cart")
        ) || [];


    // Print cart
    const printCart =
        JSON.parse(
            localStorage.getItem("printCart")
        ) || [];


    // Total items
    const totalItems =
        cart.length + printCart.length;


    console.log("Grocery Cart:", cart);
    console.log("Print Cart:", printCart);
    console.log("Total Checkout Items:", totalItems);


    // ==========================================
    // EMPTY
    // ==========================================

    if (totalItems === 0) {

        if (checkoutContent) {

            checkoutContent.style.display =
                "none";

        }

        if (emptyCheckout) {

            emptyCheckout.style.display =
                "flex";

        }

        if (checkoutFooter) {

            checkoutFooter.style.display =
                "none";

        }

        return false;

    }


    // ==========================================
    // ITEMS AVAILABLE
    // ==========================================

    if (checkoutContent) {

        checkoutContent.style.display =
            "block";

    }

    if (emptyCheckout) {

        emptyCheckout.style.display =
            "none";

    }

    if (checkoutFooter) {

        checkoutFooter.style.display =
            "flex";

    }

    return true;

}


// Run immediately

document.addEventListener(
    "DOMContentLoaded",
    () => {

        checkEmptyCheckout();

    }
);

// ==========================================
// Orymart Checkout
// ==========================================
function showToast(message) {
    const toast = document.getElementById("toast");

    if (!toast) {
        console.error("Toast element #toast not found!");
        return;
    }

    toast.textContent = message;

    Object.assign(toast.style, {
        display: "block",
        position: "fixed",
        bottom: "100px",
        left: "50%",
        transform: "translateX(-50%)",
        background: "#222",
        color: "#fff",
        padding: "14px 20px",
        borderRadius: "10px",
        fontSize: "14px",
        zIndex: "999999",
        width: "max-content",
        maxWidth: "90%",
        textAlign: "center"
    });

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}
// ==========================================
// Settings
// ==========================================

// ==========================================
// Orymart Settings
// ==========================================

let MINIMUM_ORDER = 99;
let FREE_DELIVERY_LIMIT = 0;
let DELIVERY_CHARGE = 0;
let PLATFORM = 0;

const DELIVERY = () => 0;

// ==========================================
// Load Store Settings
// ==========================================

async function loadStoreSettings() {

    try {

        const response = await fetch(
            "https://snackible-backend.onrender.com/api/settings"
        );

        if (!response.ok) {
            throw new Error("Settings load failed");
        }

        const settings = await response.json();

       MINIMUM_ORDER = 99;

        // Always Free Delivery
        FREE_DELIVERY_LIMIT = 0;
        DELIVERY_CHARGE = 0;
        PLATFORM = 0;

        loadCheckout();

    } catch (error) {

        console.error("Settings Error:", error);

    }

}


// ==========================================
// Elements
// ==========================================

const addressBox = document.getElementById("delivery-address");

const itemsBox = document.getElementById("checkout-items");

const itemsTotal = document.getElementById("items-total");

const deliveryFee = document.getElementById("delivery-fee");

const deliveryMessage = document.getElementById("delivery-message");

const grandTotal = document.getElementById("grand-total");

const footerTotal = document.getElementById("footer-total");

const placeOrderBtn = document.getElementById("place-order");

// ==========================================
// DYNAMIC CHECKOUT BUTTON
// ==========================================

function updateCheckoutAction() {

    const addresses =
        JSON.parse(localStorage.getItem("addresses")) || [];

    if (addresses.length === 0) {
        placeOrderBtn.textContent = "Add Address";
    } else {
        placeOrderBtn.textContent = "Place Order";
    }
}
// ==========================================
// CHECK ORYMART DELIVERY AREA
// ==========================================

async function checkDeliveryArea(lat, lon, city) {

    try {

        const response = await fetch(
            "https://snackible-backend.onrender.com/api/settings"
        );

        if (!response.ok) {
            throw new Error("Delivery settings failed");
        }

        const settings = await response.json();

        if (settings.deliveryEnabled === false) {
            return false;
        }

        const storeLat = Number(settings.storeLatitude);
        const storeLon = Number(settings.storeLongitude);
        const radius = Number(settings.deliveryRadius);

        if (
            !Number.isFinite(storeLat) ||
            !Number.isFinite(storeLon) ||
            !Number.isFinite(radius) ||
            radius <= 0
        ) {
            throw new Error("Invalid delivery settings");
        }

        const R = 6371;

        const dLat = (storeLat - lat) * Math.PI / 180;
        const dLon = (storeLon - lon) * Math.PI / 180;

        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(lat * Math.PI / 180) *
            Math.cos(storeLat * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;

        const distance =
            2 * R * Math.atan2(
                Math.sqrt(a),
                Math.sqrt(1 - a)
            );

        const available = distance <= radius;

        const userLocation = {
            city: city,
            latitude: lat,
            longitude: lon,
            distance: Number(distance.toFixed(2)),
            deliveryAvailable: available
        };

        localStorage.setItem(
            "userLocation",
            JSON.stringify(userLocation)
        );

        localStorage.setItem("userCity", city);

        console.log("Checkout Delivery Check:", userLocation);

        return available;

    } catch (error) {

        console.error("Delivery Check Error:", error);
        throw error;
    }
}


// ==========================================
// LOAD ADDRESS + AUTO LOCATION
// ==========================================

async function loadAddress() {

    const addresses =
        JSON.parse(localStorage.getItem("addresses")) || [];
updateCheckoutAction();
    // Show saved delivery address
    if (addresses.length > 0) {

        const address = addresses[0];

        addressBox.innerHTML = `
            <strong>${address.name}</strong>
            <p>
                ${address.house || ""},
                ${address.street || ""},
                ${address.city || ""}
                - ${address.pincode || ""}
            </p>
            <small>${address.mobile || ""}</small>
        `;
    } else {
        addressBox.innerHTML = `
            <p>No Address Selected</p>
        `;
    }

  
    // Check saved GPS location
    const savedLocation =
        JSON.parse(localStorage.getItem("userLocation"));

    if (
        savedLocation &&
        typeof savedLocation.latitude === "number" &&
        typeof savedLocation.longitude === "number"
    ) {

        const status = document.createElement("p");

        status.textContent =
            savedLocation.deliveryAvailable
                ? "📍 Location verified: " + savedLocation.city
                : "🚫 Delivery unavailable at this location.";

        addressBox.appendChild(status);

        return;
    }


    // No saved location: detect current location
    if (!navigator.geolocation) {
        addressBox.innerHTML += `
            <p>📍 Location not supported. Please select location.</p>
        `;
        return;
    }

    addressBox.innerHTML += `
        <p id="checkout-location-status">
            📍 Detecting your current location...
        </p>
    `;


navigator.geolocation.getCurrentPosition(

    async (position) => {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        console.log("GPS Coordinates:", lat, lon);

        let city = "Current Location";

        // Reverse geocoding is optional
        try {

            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
            );

            if (response.ok) {

                const data = await response.json();
                const a = data.address || {};

                city =
                    a.city ||
                    a.town ||
                    a.village ||
                    a.suburb ||
                    a.county ||
                    "Current Location";
            }

        } catch (error) {

            console.warn("Address lookup failed:", error);
        }

        // Validate delivery area
        try {

            const available = await checkDeliveryArea(
                lat,
                lon,
                city
            );

            const status = document.getElementById(
                "checkout-location-status"
            );

            if (status) {
                status.textContent = available
                    ? "📍 Location verified: " + city
                    : "🚫 Delivery unavailable at this location.";
            }

        } catch (error) {

            console.error("Delivery Check Error:", error);

            const status = document.getElementById(
                "checkout-location-status"
            );

            if (status) {
                status.textContent = "Unable to verify delivery location.";
            }
        }
    },

    (error) => {

        console.error("GPS Error:", error);

        const status = document.getElementById(
            "checkout-location-status"
        );

        if (status) {
            status.textContent =
                "Location permission needed. Please allow location access.";
        }
    },
    {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
    }

);

} // CLOSE loadAddress FUNCTION



// ==========================================
// Load Checkout
// ==========================================

function loadCheckout() {

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const printCart = JSON.parse(localStorage.getItem("printCart")) || [];

    itemsBox.innerHTML = "";

    if (cart.length === 0 && printCart.length === 0) {

        itemsBox.innerHTML = `
            <p>Your Shopping Bag is Empty.</p>
        `;

        itemsTotal.textContent = "₹0";
        deliveryFee.textContent = "₹0";
        grandTotal.textContent = "₹0";
        footerTotal.textContent = "₹0";
        deliveryMessage.textContent = "";

        return;

    }

    let total = 0;

    cart.forEach((item, index) => {

        total += item.price * item.qty;

        itemsBox.innerHTML += `

        <div class="checkout-item">

            <img src="${item.image}" alt="${item.name}">

            <div class="checkout-info">

                <h4>${item.name}</h4>

                <p>₹${item.price}</p>

                <div class="qty-box">

                    <button class="qty-btn"
                        onclick="decreaseQtyCheckout(${index})">

                        -

                    </button>

                    <span class="qty-value">

                        ${item.qty}

                    </span>

                    ${item.isTodayDeal === true ? "" : `
    <button class="qty-btn"
        onclick="increaseQtyCheckout(${index})">
        +
    </button>
`}

                </div>

                <button class="remove-btn"
                    onclick="removeItemCheckout(${index})">

                    Remove

                </button>

            </div>

            <strong>

                ₹${item.price * item.qty}

            </strong>

        </div>

        `;

    });

printCart.forEach((cartItem, cartIndex) => {

    const order = cartItem.order;

    if (!order) return;

    order.items.forEach((file) => {

        itemsBox.innerHTML += `

        <div class="checkout-item">

            <img src="${file.thumbnail}" alt="${file.fileName}">

            <div class="checkout-info">

                <h4>${file.fileName}</h4>

                <p>${file.paperSize} • ${file.printType === "bw" ? "B&W" : "Colour"}</p>

                <p>${file.pages} Pages • ${file.copies} Copies</p>


                <button class="edit-btn"
    onclick="editPrintItem(${cartIndex})">

    <i class="fa-solid fa-pen"></i>

    Edit

</button>

                <button class="remove-btn"
                    onclick="removePrintItem(${cartIndex})">

                    Remove

                </button>

            </div>

            <strong>₹${file.price}</strong>

        </div>

        `;

    });

    total += Number(order.totalPrice);

});

    const deliveryCharge = DELIVERY(total);

    deliveryFee.textContent =
        deliveryCharge === 0
            ? "FREE"
            : "₹" + deliveryCharge;

    if (deliveryCharge === 0) {

        deliveryMessage.textContent =
            "🎉 Congratulations! FREE Delivery Applied";

    } else {

        deliveryMessage.textContent =
            `Add ₹${FREE_DELIVERY_LIMIT - total} more for FREE Delivery`;

    }

    const finalTotal =
        total + deliveryCharge + PLATFORM;

    itemsTotal.textContent = "₹" + total;

    grandTotal.textContent = "₹" + finalTotal;

    footerTotal.textContent = "₹" + finalTotal;

}
// ==========================================
// Increase Quantity
// ==========================================

function increaseQtyCheckout(index) {

    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (!cart[index]) return;

    // Today's Deal: Maximum 1 quantity
    if (cart[index].isTodayDeal === true) {

        cart[index].qty = 1;

        localStorage.setItem("cart", JSON.stringify(cart));

        loadCheckout();
        return;
    }

    // Normal product
    cart[index].qty++;

    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );

    loadCheckout();

    checkEmptyCheckout();

}

// ==========================================
// Decrease Quantity
// ==========================================

function decreaseQtyCheckout(index) {

    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart[index].qty > 1) {

        cart[index].qty--;

    } else {

        cart.splice(index, 1);

    }

    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );

    loadCheckout();

}

// ==========================================
// Remove Grocery Product
// ==========================================

function removeItemCheckout(index) {

    const cart =
        JSON.parse(localStorage.getItem("cart")) || [];

    if (!cart[index]) return;

    cart.splice(index, 1);

    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );

    loadCheckout();

    checkEmptyCheckout();

}

// ==========================================
// Remove Product
// ==========================================

function removePrintItem(index) {

    const printCart =
        JSON.parse(localStorage.getItem("printCart")) || [];

    printCart.splice(index, 1);

    localStorage.setItem(
        "printCart",
        JSON.stringify(printCart)
    );

    loadCheckout();
    checkEmptyCheckout();

}


function editPrintItem(index) {

    localStorage.setItem(
        "editingPrintIndex",
        index
    );

    window.location.href = "print.html";

}

// ==========================================
// BACKGROUND GPS
// ==========================================

let latestLiveLocation = null;
let latestLocationTime = 0;
let gpsWatchId = null;

function startBackgroundGPS() {

    if (!navigator.geolocation) return;

    gpsWatchId = navigator.geolocation.watchPosition(

        (position) => {

            latestLiveLocation = {
                city: "Current Location",
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy
            };

            latestLocationTime = Date.now();

            console.log(
                "BACKGROUND GPS UPDATED:",
                latestLiveLocation
            );

        },

        (error) => {
            console.log("Background GPS:", error.message);
        },

        {
            enableHighAccuracy: true,
maximumAge: 0,
timeout: 20000
        }

    );
}

// Start GPS when checkout loads
startBackgroundGPS();

// ==========================================
// GET FRESH CURRENT GPS LOCATION
// ==========================================
function getFreshCurrentLocation() {

    return new Promise((resolve, reject) => {

        // Use a recent live GPS reading (maximum 5 seconds old)
        if (
            latestLiveLocation &&
            Date.now() - latestLocationTime <= 5000
        ) {

            console.log(
                "USING RECENT LIVE GPS:",
                latestLiveLocation
            );

            resolve(latestLiveLocation);
            return;
        }

        if (!navigator.geolocation) {
            reject(new Error("GPS is not supported."));
            return;
        }

        navigator.geolocation.getCurrentPosition(

            (position) => {

                const location = {
                    city: "Current Location",
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy
                };

                console.log("FRESH GPS LOCATION:", location);

                resolve(location);
            },

            (error) => {

                reject(
                    new Error(
                        "Current location nahi mil payi. GPS permission allow karein."
                    )
                );

            },

            {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 0
            }
        );

    });
}

// ==========================================
// PREVENT DOUBLE ORDER
// ==========================================

let isPlacingOrder = false;

// ==========================================
// Place Order
// ==========================================
placeOrderBtn.addEventListener("click", async () => {

    // Prevent multiple clicks
    if (isPlacingOrder) {
        console.log("Order already processing. Duplicate click blocked.");
        return;
    }

    isPlacingOrder = true;

    const originalButtonText = placeOrderBtn.textContent;

    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = "Placing Order...";

    console.time("TOTAL ORDER TIME");

    try {

        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        const printCart = JSON.parse(localStorage.getItem("printCart")) || [];

        if (cart.length === 0 && printCart.length === 0) {
            alert("Your Shopping Bag is Empty.");
            return;
        }

       const addresses =
    JSON.parse(localStorage.getItem("addresses")) || [];

if (addresses.length === 0) {

    sessionStorage.setItem("returnToCheckout", "true");

    window.location.href = "address.html?redirect=checkout.html";
    return;
}

        const user =
            JSON.parse(localStorage.getItem("user"));

        if (!user) {
            alert("Please login first.");
            window.location.href = "login.html";
            return;
        }

        const paymentOption =
            document.querySelector('input[name="payment"]:checked');

        if (!paymentOption) {
            alert("Please select a payment method.");
            return;
        }

        const payment = paymentOption.value;

        console.log("Selected Payment:", payment);

        if (payment === "UPI" || payment === "Card") {
            alert("🚧 Online Payment Coming Soon!");
            return;
        }

// ==========================================
// MINIMUM ORDER VALIDATION
// ==========================================

const cartTotal = cart.reduce((sum, item) => {
    return sum + (Number(item.price) * Number(item.qty));
}, 0);

console.log("Minimum Order:", 99);
console.log("Cart Total:", cartTotal);

if (cart.length > 0 && cartTotal < 99) {

    const remaining = (99 - cartTotal).toFixed(2);

    alert(
        `Minimum order ₹99 hai. ₹${remaining} aur products add karein.`
    );

    return;
}

console.log("Minimum Order Validation Passed");

// ==========================================
// GET FRESH GPS BEFORE PLACING ORDER
// ==========================================

let userLocation;

try {

    placeOrderBtn.disabled = true;

    console.time("GPS TIME");

userLocation = await getFreshCurrentLocation();

console.timeEnd("GPS TIME");

} catch (error) {

    alert(error.message);
    return;

}

       // -----------------------------
// Print Order
// -----------------------------

if (printCart.length > 0) {

    const printOrder = printCart[0].order;

    console.log("PRINT USER LOCATION:", userLocation);

    const printResponse = await fetch(
        "https://snackible-backend.onrender.com/api/print-orders",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({

                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone || ""
                },

address: addresses[0],

location: userLocation,

paymentMethod: payment,

items: printOrder.items.map(item => ({
    id: item.id,
    fileName: item.fileName,
    fileType: item.fileType,
    fileUrl: item.fileUrl,   
    paperSize: item.paperSize,
    printType: item.printType,
    side: item.side,
    pages: item.pages,
    copies: item.copies,
    price: item.price
})),

totalFiles: printOrder.totalFiles,

totalPages: printOrder.totalPages,

totalSheets: printOrder.totalSheets,

totalPrice: printOrder.totalPrice,

status: "Pending"
            })
        }
    );
if (!printResponse.ok) {
    const error = await printResponse.json();

    alert(error.message || "Print order failed.");

    return;
}

const data = await printResponse.json();

console.log(data);

alert("✅ Print order placed successfully!");
}
        // -----------------------------
        // Grocery Order
        // -----------------------------

        if (cart.length > 0) {

            const total = cart.reduce((sum, item) => {
                return sum + item.price * item.qty;
            }, 0);

            const deliveryCharge = DELIVERY(total);

            const finalTotal =
                total + deliveryCharge + PLATFORM;

 

console.log("Going to place order...");

          console.log("Going to place order...");

const token = localStorage.getItem("token");

if (!token) {

    alert("Please login first.");

    window.location.href = "login.html";

    return;

}

console.time("BACKEND TIME");

const response = await fetch(
    "https://snackible-backend.onrender.com/api/orders",
    {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },

        body: JSON.stringify({

            products: cart.map(item => ({

                productId: Number(
                    String(item.id).split("-")[0]
                ),

                variant: item.variant,

                weight: item.weight,

                name: item.name,

                image: item.image,

                quantity: item.qty,

                price: item.price

            })),

            totalAmount: finalTotal,

            address: addressBox.innerText,

            location: userLocation,

            paymentMethod: payment

        })

    }
);

console.timeEnd("BACKEND TIME");

const data = await response.json();

console.log("Status:", response.status);
console.log("Backend Error:", data);

if (!response.ok) {
    alert(data.message || "Order Failed");
    return;
}

localStorage.removeItem("cart");
localStorage.removeItem("printCart");

console.timeEnd("TOTAL ORDER TIME");

alert("Order Placed Successfully");

window.location.href = "order-success.html";
}



} catch (err) {

    console.error(err);

    showToast(err.message || "Something went wrong");

} finally {

    // Unlock button after request finishes
    isPlacingOrder = false;

    placeOrderBtn.disabled = false;
    placeOrderBtn.textContent = originalButtonText;

}

});

//=======================
// ==========================================
// CHECK LOGIN BEFORE CHECKOUT
// ==========================================

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

if (!token || !user) {

    window.location.href = "login.html?redirect=checkout.html";

} else {

    loadAddress();
    loadStoreSettings();

}