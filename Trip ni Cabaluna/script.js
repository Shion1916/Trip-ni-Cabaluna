let orders = {};
let ordersBackup = {};
let lastCashPaid = 0;
let lastChange = 0;

// LOAD PRODUCTS FROM JSON
fetch('products.json')
    .then(response => response.json())
    .then(products => {
        const menuList = document.getElementById("menu-list");

        products.forEach(product => {
            menuList.innerHTML += `
                <div class="item">
                    <img class="item-image" src="${product.image}" alt="">
                    <h2>${product.name}</h2>
                    <p>₱${product.price}</p>
                    <button class="button" onclick="addToOrder('${product.name}', ${product.price})">Add</button>
                </div>
            `;
        });
    });

// ADD TO ORDER
function addToOrder(itemName, price) {
    if (orders[itemName]) {
        orders[itemName].quantity++;
    } else {
        orders[itemName] = { price: price, quantity: 1 };
    }

    renderOrder();
}

// INCREASE
function increaseItem(itemName) {
    orders[itemName].quantity++;
    renderOrder();
}

// DECREASE
function decreaseItem(itemName) {
    if (orders[itemName].quantity > 1) {
        orders[itemName].quantity--;
    } else {
        delete orders[itemName];
    }

    renderOrder();
}

// DELETE
function deleteItem(itemName) {
    delete orders[itemName];
    renderOrder();
}

// RENDER ORDER
function renderOrder() {
    const orderList = document.getElementById("orderList");
    const totalDisplay = document.getElementById("total");

    orderList.innerHTML = "";

    let total = 0;

    for (let item in orders) {
        const data = orders[item];

        total += data.price * data.quantity;

        const li = document.createElement("li");

        li.classList.add("order-item");

        li.innerHTML = `
            <span class="item-box">${item} - ₱${data.price} - x${data.quantity}</span>
            <button class="button" onclick="increaseItem('${item}')">+</button>
            <button class="button" onclick="decreaseItem('${item}')">-</button>
            <button class="button" onclick="deleteItem('${item}')">🗑️</button>
        `;

        orderList.appendChild(li);
    }

    totalDisplay.textContent = total;
}

// CANCEL ORDER
function cancelOrder() {
    if (Object.keys(orders).length === 0) {
        showCustomAlert("Your cart is empty.");
        return;
    }

    showCustomConfirm("Are you sure you want to cancel your order?", function(confirmed) {
        if (confirmed) {
            orders = {};
            renderOrder();
            showCustomAlert("Order cancelled.");
        }
    });
}

function showPaymentMethod() {
    if (Object.keys(orders).length === 0) {
        showCustomAlert("Please add items first.");
        return;
    }

    const existing = document.getElementById("paymentChoice");

    if (existing) existing.remove();

    const box = document.createElement("div");

    box.id = "paymentChoice";

    box.innerHTML = `
        <div class="custom-confirm-box">
            <h2>💳 Choose Payment Method</h2>

            <button class="button" id="cashBtn">Cash</button>
            <button class="button" id="cardBtn">Credit Card</button>
        </div>
    `;

    document.body.appendChild(box);

    document.getElementById("cashBtn").onclick = () => {
        box.remove();
        showCashPaymentPage();
    };

    document.getElementById("cardBtn").onclick = () => {
        box.remove();
        showPaymentPage();
    };
}

function showCashPaymentPage() {
    const main = document.querySelector("main");
    main.style.display = "none";

    const paymentPage = document.createElement("div");
    paymentPage.id = "paymentPage";

    let grandTotal = 0;

    let receiptHTML = "";

    for (let item in orders) {
        const data = orders[item];
        const subtotal = data.price * data.quantity;

        grandTotal += subtotal;

        receiptHTML += `
            <div class="receipt-item">
                <span>${item}</span>
                <span>x${data.quantity}</span>
                <span>₱${subtotal}</span>
            </div>
        `;
    }

    paymentPage.innerHTML = `
        <div class="payment-container">
            <h1>💵 Cash Payment</h1>

            <div class="receipt-box">
                <h2>🧾 Receipt</h2>
                ${receiptHTML}
                <div class="receipt-total">TOTAL: ₱${grandTotal}</div>
            </div>

            <div class="payment-form">

                <input type="text" id="customerName" placeholder="Customer Name">

                <input type="number" id="cashAmount" placeholder="Cash Payment Amount">

                <div id="changeDisplay" style="margin-top:10px; font-weight:bold;"></div>

                <div class="payment-buttons">
                    <button class="button" onclick="processCashPayment()">Pay Cash</button>
                    <button class="button cancel-btn" onclick="goBackHome()">Back</button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(paymentPage);
}

function processCashPayment() {
    const name = document.getElementById("customerName").value.trim();
    const cash = parseFloat(document.getElementById("cashAmount").value);

    let total = 0;

    for (let item in orders) {
        total += orders[item].price * orders[item].quantity;
    }

    if (!name || isNaN(cash)) {
        showCustomAlert("Please enter customer name and cash amount.");
        return;
    }

    if (cash < total) {
        showCustomAlert("Insufficient payment.");
        return;
    }

    const change = cash - total;

    ordersBackup = { ...orders };
    orders = {};
    renderOrder();

    const orderID = "VT-" + Math.floor(10000 + Math.random() * 90000);

    document.getElementById("paymentPage").remove();
    document.querySelector("main").style.display = "block";

    // ✅ FIXED (PASS CASH DATA)
    showSuccessMessage(orderID, cash, change);
}

// SHOW PAYMENT PAGE
function showPaymentPage() {
    if (Object.keys(orders).length === 0) {
        showCustomAlert("Please add items first.");
        return;
    }

    const main = document.querySelector("main");

    main.style.display = "none";

    let paymentPage = document.getElementById("paymentPage");

    // BUILD RECEIPT
    let receiptHTML = "";
    let grandTotal = 0;

    for (let item in orders) {
        const data = orders[item];
        const subtotal = data.price * data.quantity;

        grandTotal += subtotal;

        receiptHTML += `
            <div class="receipt-item">
                <span>${item}</span>
                <span>x${data.quantity}</span>
                <span>₱${subtotal}</span>
            </div>
        `;
    }

    if (!paymentPage) {
        paymentPage = document.createElement("div");

        paymentPage.id = "paymentPage";

        paymentPage.innerHTML = `
            <div class="payment-container">
                <h1>💳 Credit Card Payment</h1>

                <div class="receipt-box">
                    <h2>🧾 Receipt</h2>

                    ${receiptHTML}

                    <div class="receipt-total">TOTAL: ₱${grandTotal}</div>
                </div>

                <div class="payment-form">
                    <input type="text"
                        id="cardName"
                        placeholder="Card Holder Name">

                    <input type="text"
                        id="cardNumber"
                        placeholder="1234 5678 9012 3456"
                        maxlength="19"
                        oninput="formatCardNumber(this)">

                    <input type="text"
                        id="expiry"
                        placeholder="MM/YY"
                        maxlength="5"
                        oninput="formatExpiry(this)">

                    <input type="text"
                        id="cvv"
                        placeholder="CVV"
                        maxlength="3">

                    <div class="payment-buttons">
                        <button class="button"
                            id="payBtn"
                            onclick="processPayment()">
                            Submit Payment
                        </button>

                        <button class="button cancel-btn"
                            onclick="goBackHome()">
                            Back
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(paymentPage);

    } else {
        paymentPage.style.display = "flex";

        paymentPage.querySelector(".receipt-box").innerHTML = `
            <h2>🧾 Receipt</h2>

            ${receiptHTML}

            <div class="receipt-total">TOTAL: ₱${grandTotal}</div>
        `;
    }
}

// AUTO FORMAT CARD NUMBER
function formatCardNumber(input) {
    let value = input.value.replace(/\D/g, "");

    value = value.substring(0, 16);

    value = value.replace(/(.{4})/g, "$1 ").trim();

    input.value = value;
}

// AUTO FORMAT EXPIRY
function formatExpiry(input) {
    let value = input.value.replace(/\D/g, "");

    value = value.substring(0, 4);

    if (value.length >= 3) {
        value = value.substring(0, 2) + "/" + value.substring(2);
    }

    input.value = value;
}

// BACK BUTTON
function goBackHome() {
    document.querySelector("main").style.display = "block";
    document.getElementById("paymentPage").style.display = "none";

    // RESET FORM
    const fields = ["cardName", "cardNumber", "expiry", "cvv"];

    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
    });

    const payBtn = document.getElementById("payBtn");
    if (payBtn) {
        payBtn.innerText = "Submit Payment";
        payBtn.disabled = false;
    }
}

// PROCESS PAYMENT
function processPayment() {
    const cardName = document.getElementById("cardName").value.trim();
    const cardNumber = document.getElementById("cardNumber").value.replace(/\s/g, "").trim();
    const expiry = document.getElementById("expiry").value.trim();
    const cvv = document.getElementById("cvv").value.trim();
    const payBtn = document.getElementById("payBtn");

    if (!cardName || !cardNumber || !expiry || !cvv) {
        showCustomAlert("Please fill all fields.");
        return;
    }

    const cardRegex = /^\d{16}$/;
    if (!cardRegex.test(cardNumber)) {
        showCustomAlert("Card Number must be exactly 16 digits.");
        return;
    }

    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!expiryRegex.test(expiry)) {
        showCustomAlert("Expiry must be in MM/YY format.");
        return;
    }

    const cvvRegex = /^\d{3}$/;
    if (!cvvRegex.test(cvv)) {
        showCustomAlert("CVV must be exactly 3 digits.");
        return;
    }

    payBtn.innerText = "Processing...";
    payBtn.disabled = true;

    setTimeout(() => {
        ordersBackup = { ...orders };
        orders = {};
        renderOrder();

        const orderID = "VT-" + Math.floor(10000 + Math.random() * 90000);

        document.getElementById("paymentPage").style.display = "none";

        showSuccessMessage(orderID, null, null);
    }, 2000);
}

// SUCCESS MESSAGE WITH RECEIPT
function showSuccessMessage(orderID, cashPaid, changeAmount) {
    let receiptHTML = "";
    let grandTotal = 0;

    for (let item in ordersBackup) {
        const data = ordersBackup[item];
        const subtotal = data.price * data.quantity;

        grandTotal += subtotal;

        receiptHTML += `
            <div class="receipt-item">
                <span>${item}</span>
                <span>x${data.quantity}</span>
                <span>₱${subtotal}</span>
            </div>
        `;
    }

    const successOverlay = document.createElement("div");

    successOverlay.id = "successOverlay";

    successOverlay.innerHTML = `
        <div class="success-box">
            <h1>✅ Payment Successful!</h1>
            <p>Your order has been confirmed.</p>
            <h2>${orderID}</h2>

            <div class="receipt-box">
                <h2>🧾 Official Receipt</h2>

                ${receiptHTML}

                <div class="receipt-total">TOTAL PAID: ₱${grandTotal}</div>

                ${cashPaid != null ? `
                    <div class="receipt-total">CASH: ₱${cashPaid}</div>
                    <div class="receipt-total">CHANGE: ₱${changeAmount.toFixed(2)}</div>
                ` : ""}
            </div>

            <button class="button" onclick="newOrder()">New Order</button>
        </div>
    `;

    document.body.appendChild(successOverlay);
}

// NEW ORDER
function newOrder() {
    const overlay = document.getElementById("successOverlay");

    if (overlay) {
        overlay.remove();
    }

    document.querySelector("main").style.display = "block";

    window.location.href = "#home";
}

// CUSTOM ALERT
function showCustomAlert(message) {
    const existing = document.getElementById("customAlert");

    if (existing) {
        existing.remove();
    }

    const alertBox = document.createElement("div");

    alertBox.id = "customAlert";

    alertBox.innerHTML = `
        <div class="custom-alert-box">
            <h2>🧋 Veluna Tea</h2>
            <p>${message}</p>
            <button class="button" onclick="closeCustomAlert()">OK</button>
        </div>
    `;

    document.body.appendChild(alertBox);
}

// CLOSE ALERT
function closeCustomAlert() {
    const alertBox = document.getElementById("customAlert");

    if (alertBox) {
        alertBox.remove();
    }
}

// CUSTOM CONFIRM
function showCustomConfirm(message, callback) {
    const existing = document.getElementById("customConfirm");

    if (existing) {
        existing.remove();
    }

    const confirmBox = document.createElement("div");

    confirmBox.id = "customConfirm";

    confirmBox.innerHTML = `
        <div class="custom-confirm-box">
            <h2>⚠️ Confirm Action</h2>
            <p>${message}</p>

            <div class="confirm-buttons">
                <button class="button" id="confirmYes">Yes</button>
                <button class="button cancel-btn" id="confirmNo">No</button>
            </div>
        </div>
    `;

    document.body.appendChild(confirmBox);

    document.getElementById("confirmYes").onclick = () => {
        callback(true);
        confirmBox.remove();
    };

    document.getElementById("confirmNo").onclick = () => {
        callback(false);
        confirmBox.remove();
    };
}