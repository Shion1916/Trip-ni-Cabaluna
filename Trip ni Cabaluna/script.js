let orders = {};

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

                    <button class="button"
                        onclick="addToOrder('${product.name}', ${product.price})">
                        Add
                    </button>
                </div>
            `;
        });

    });


// ADD TO ORDER
function addToOrder(itemName, price) {

    if (orders[itemName]) {

        orders[itemName].quantity++;

    } else {

        orders[itemName] = {
            price: price,
            quantity: 1
        };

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
            <span class="item-box">
                ${item} - ₱${data.price} - x${data.quantity}
            </span>

            <button class="button"
                onclick="increaseItem('${item}')">
                +
            </button>

            <button class="button"
                onclick="decreaseItem('${item}')">
                -
            </button>

            <button class="button"
                onclick="deleteItem('${item}')">
                🗑️
            </button>
        `;

        orderList.appendChild(li);
    }

    totalDisplay.textContent = total;
}