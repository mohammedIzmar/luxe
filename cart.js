// ===== CART MANAGEMENT MODULE =====

let cart = [];

// Initialize cart on page load
function initializeCart() {
    loadCartFromStorage();
    setupCartEventListeners();
}

// Load cart from localStorage
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('luxeCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
}

// Save cart to localStorage
function saveCartToStorage() {
    localStorage.setItem('luxeCart', JSON.stringify(cart));
}

// Setup cart event listeners
// NOTE: toggleCart() is already wired via inline onclick attributes in the HTML.
// We do NOT add extra addEventListener calls here to avoid double-firing.
function setupCartEventListeners() {
    // Intentionally empty - onclick handlers in HTML are sufficient
}

// Add item to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCartToStorage();
    updateCartUI();

    // Show visual feedback
    showAddedToCartFeedback(product.name);
}

// Remove item from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCartToStorage();
    updateCartUI();
}

// Increase quantity
function increaseQty(index) {
    if (cart[index]) {
        cart[index].quantity++;
        saveCartToStorage();
        updateCartUI();
    }
}

// Decrease quantity
function decreaseQty(index) {
    if (cart[index]) {
        if (cart[index].quantity > 1) {
            cart[index].quantity--;
        } else {
            removeFromCart(index);
            return;
        }
        saveCartToStorage();
        updateCartUI();
    }
}

// Update Cart UI
function updateCartUI() {
    updateCartCount();
    updateCartItems();
    updateCartTotal();
    updateCheckoutButton();
}

// Update cart count badge
function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.textContent = cart.length;
    }
}

// Update cart items display
function updateCartItems() {
    const cartItemsDiv = document.getElementById('cartItems');
    if (!cartItemsDiv) return;

    if (cart.length === 0) {
        cartItemsDiv.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-bag"></i>
                <p>Your cart is empty</p>
            </div>
        `;
    } else {
        cartItemsDiv.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="cart-item-quantity">
                        <button class="qty-btn" onclick="decreaseQty(${index})">−</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="increaseQty(${index})">+</button>
                        <span class="remove-btn" onclick="removeFromCart(${index})">Remove</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

// Update cart total
function updateCartTotal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cartSubtotal = document.getElementById('cartSubtotal');
    if (cartSubtotal) {
        cartSubtotal.textContent = `$${total.toFixed(2)}`;
    }
}

// Update checkout button state
function updateCheckoutButton() {
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.disabled = cart.length === 0;
    }
}

// Toggle cart sidebar
function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    if (cartSidebar) {
        cartSidebar.classList.toggle('open');
    }
}

// Clear cart (used after successful order)
function clearCart() {
    cart = [];
    saveCartToStorage();
    updateCartUI();
}

// Show feedback when item added to cart
function showAddedToCartFeedback(productName) {
    // Create temporary notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #d4a574, #c89564);
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: slideInDown 0.3s ease;
        font-weight: 600;
    `;
    notification.textContent = `✓ ${productName} added to cart`;
    document.body.appendChild(notification);

    // Remove after 2 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutUp 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Get cart total price
function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

// Get cart item count
function getCartItemCount() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
}