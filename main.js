// ===== MAIN APPLICATION MODULE =====
// ===== SUPABASE INTEGRATION =====
let supabaseClient; // Will be assigned after module loads
// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeLoadingScreen();
    initializeAuth();

    // Setup form listeners regardless of login status
    setupRegisterForm();
    setupLoginForm();

    if (currentUser) {
        // If already logged in, skip auth and show the shop after loader
        setTimeout(() => {
            const registerContainer = document.getElementById('registerContainer');
            const loginContainer = document.getElementById('loginContainer');
            if (registerContainer) registerContainer.style.display = 'none';
            if (loginContainer) loginContainer.style.display = 'none';
            renderMainPage();
        }, 2500);
    }
    // If NOT logged in, the registerContainer is already visible via the 'active' class in HTML
});

// Window resize listener for responsive design
window.addEventListener('resize', () => {
    const cartSidebar = document.getElementById('cartSidebar');
    if (cartSidebar && window.innerWidth > 768) {
        cartSidebar.classList.remove('open');
    }
});

// Close modal on background click
document.addEventListener('click', (e) => {
    const profileModal = document.getElementById('profileModal');
    if (e.target === profileModal) closeProfile();

    const checkoutModal = document.getElementById('checkoutModal');
    if (e.target === checkoutModal) closeCheckout();

    const successModal = document.getElementById('successModal');
    if (e.target === successModal) closeSuccess();

    const developerModal = document.getElementById('developerModal');
    if (e.target === developerModal) closeDeveloper();

    const productDetailModal = document.getElementById('productDetailModal');
    if (e.target === productDetailModal) closeProductDetail();
});

// ===== RENDER MAIN PAGE =====
function renderMainPage() {
    const mainContent = document.getElementById('mainContent');
    if (!mainContent) return;

    mainContent.innerHTML = `
        <!-- NAVBAR -->
        <nav>
            <div class="logo" onclick="scrollToTop()">LUXE BEAUTY</div>
            <div class="nav-center" id="navCenter">
                <a href="#categories" onclick="scrollToSection('categories'); closeNavMenu()">Categories</a>
                <a href="#products" onclick="scrollToSection('products'); closeNavMenu()">Products</a>
                <a href="#reviews" onclick="scrollToSection('reviews'); closeNavMenu()">Reviews</a>
            </div>
            <div class="nav-right">
                <div class="nav-icon" onclick="toggleCart()" style="position: relative; cursor: pointer;">
                    <i class="fas fa-shopping-bag"></i>
                    <span class="cart-count" id="cartCount">0</span>
                </div>
                <button class="profile-btn" onclick="openProfile()">PROFILE</button>
                <button class="hamburger" id="hamburgerBtn" onclick="toggleNavMenu()" aria-label="Toggle menu">
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
            </div>
        </nav>

        <!-- BANNER -->
        <div class="banner">
            <div class="banner-content">
                <h1>Radiant Beauty Awaits</h1>
                <p>Discover the finest cosmetics from around the world</p>
                <button class="banner-btn" onclick="scrollToSection('products')">Shop Now</button>
            </div>
        </div>

        <!-- CATEGORIES -->
        <section class="categories" id="categories">
            <div class="section-title">
                <h2>Our Collections</h2>
                <p>Explore our curated selections</p>
            </div>
            <div class="categories-grid">
                <!-- Categories will be rendered here -->
            </div>
        </section>

        <!-- PRODUCTS -->
        <section class="products" id="products">
            <div class="section-title">
                <h2>Our Products</h2>
                <p>Premium cosmetics for every beauty need</p>
            </div>
            <div class="products-grid" id="productsGrid">
                <!-- Products will be rendered here -->
            </div>
        </section>

        <!-- REVIEWS -->
        <section class="reviews" id="reviews">
            <div class="section-title">
                <h2>Customer Reviews</h2>
                <p>Real beauty stories from our customers</p>
            </div>
            <div class="reviews-container">
                <div class="reviews-grid" id="reviewsGrid">
                    <!-- Reviews will be rendered here -->
                </div>
            </div>
        </section>

        <!-- FOOTER -->
        <footer>
            <div class="footer-content">
                <div class="footer-section">
                    <h3>About Luxe Beauty</h3>
                    <ul>
                        <li><a href="#">About Us</a></li>
                        <li><a href="#">Our Story</a></li>
                        <li><a href="#">Press</a></li>
                        <li><a href="#">Blog</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h3>Customer Care</h3>
                    <ul>
                        <li><a href="#">Contact Us</a></li>
                        <li><a href="#">FAQ</a></li>
                        <li><a href="#">Shipping Info</a></li>
                        <li><a href="#">Returns</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h3>Policies</h3>
                    <ul>
                        <li><a href="#">Privacy Policy</a></li>
                        <li><a href="#">Terms of Service</a></li>
                        <li><a href="#">Cookie Policy</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h3>Follow Us</h3>
                    <p style="margin-bottom: 15px; font-size: 13px; color: rgba(255,255,255,0.8);">Stay connected with us on social media</p>
                    <div class="social-links">
                        <a href="#" title="Instagram"><i class="fab fa-instagram"></i></a>
                        <a href="#" title="Facebook"><i class="fab fa-facebook-f"></i></a>
                        <a href="#" title="TikTok"><i class="fab fa-tiktok"></i></a>
                        <a href="#" title="Twitter"><i class="fab fa-twitter"></i></a>
                    </div>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2024 Luxe Beauty. All rights reserved.</p>
                <p>Made with <span style="color: var(--accent);">♥</span> | <a class="developer-link" onclick="openDeveloper()">View Developer</a></p>
            </div>
        </footer>
    `;

    // Add cart sidebar
    addCartSidebar();

    // Add modals
    addProfileModal();
    addCheckoutModal();
    addSuccessModal();
    addDeveloperModal();
    addProductDetailModal();

    // Initialize all modules
    initializeProducts();
    renderCategories();
    initializeReviews();
    initializeCart();

    // Update cart UI
    updateCartUI();
}

// ===== ADD CART SIDEBAR HTML =====
function addCartSidebar() {
    // Remove existing sidebar if any
    const existing = document.getElementById('cartSidebar');
    if (existing) existing.remove();

    const cartSidebar = document.createElement('div');
    cartSidebar.id = 'cartSidebar';
    cartSidebar.className = 'cart-sidebar';
    cartSidebar.innerHTML = `
        <div class="cart-header">
            <h3>Shopping Cart</h3>
            <span class="cart-close" onclick="toggleCart()">×</span>
        </div>
        <div class="cart-items" id="cartItems">
            <div class="cart-empty">
                <i class="fas fa-shopping-bag"></i>
                <p>Your cart is empty</p>
            </div>
        </div>
        <div class="cart-footer">
            <div class="cart-total">
                <span>Subtotal:</span>
                <span class="cart-total-amount" id="cartSubtotal">$0.00</span>
            </div>
            <button class="checkout-btn" id="checkoutBtn" onclick="openCheckout()" disabled>Proceed to Checkout</button>
            <button class="continue-shopping-btn" onclick="toggleCart()">Continue Shopping</button>
        </div>
    `;
    document.body.appendChild(cartSidebar);
}

// ===== ADD PROFILE MODAL HTML =====
function addProfileModal() {
    const existing = document.getElementById('profileModal');
    if (existing) existing.remove();

    const profileModal = document.createElement('div');
    profileModal.id = 'profileModal';
    profileModal.className = 'modal';
    profileModal.innerHTML = `
        <div class="modal-content">
            <span class="modal-close" onclick="closeProfile()">×</span>
            <div class="profile-header">
                <div class="profile-avatar">👤</div>
                <h2 id="profileName">User Name</h2>
                <p id="profileEmail">user@email.com</p>
            </div>
            <div class="profile-info">
                <div class="info-item">
                    <div class="info-label">Phone</div>
                    <div class="info-value" id="profilePhone">-</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Email</div>
                    <div class="info-value" id="profileEmailInfo">-</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Member Since</div>
                    <div class="info-value" id="profileDate">-</div>
                </div>
            </div>
            <button class="logout-btn" onclick="logout()">Log Out</button>
        </div>
    `;
    document.body.appendChild(profileModal);
}

// ===== ADD CHECKOUT MODAL HTML =====
function addCheckoutModal() {
    const existing = document.getElementById('checkoutModal');
    if (existing) existing.remove();

    const checkoutModal = document.createElement('div');
    checkoutModal.id = 'checkoutModal';
    checkoutModal.className = 'modal checkout-modal';
    checkoutModal.innerHTML = `
        <div class="modal-content">
            <span class="modal-close" onclick="closeCheckout()">×</span>
            <div class="checkout-header">
                <h2>Checkout</h2>
            </div>
            <form id="checkoutForm" class="checkout-form">
                <div class="form-row">
                    <div class="form-group">
                        <label>First Name</label>
                        <input type="text" id="checkoutFirstName" required>
                        <div class="error-message"></div>
                    </div>
                    <div class="form-group">
                        <label>Last Name</label>
                        <input type="text" id="checkoutLastName" required>
                        <div class="error-message"></div>
                    </div>
                </div>
                <div class="form-row full">
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" id="checkoutEmail" required>
                        <div class="error-message"></div>
                    </div>
                </div>
                <div class="form-row full">
                    <div class="form-group">
                        <label>Phone Number</label>
                        <input type="tel" id="checkoutPhone" required>
                        <div class="error-message"></div>
                    </div>
                </div>
                <div class="form-row full">
                    <div class="form-group">
                        <label>Street Address</label>
                        <input type="text" id="checkoutAddress" placeholder="Street address" required>
                        <div class="error-message"></div>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>City</label>
                        <input type="text" id="checkoutCity" required>
                        <div class="error-message"></div>
                    </div>
                    <div class="form-group">
                        <label>Postal Code</label>
                        <input type="text" id="checkoutZip" required>
                        <div class="error-message"></div>
                    </div>
                </div>
                <div class="form-row full">
                    <div class="form-group">
                        <label>Country</label>
                        <input type="text" id="checkoutCountry" required>
                        <div class="error-message"></div>
                    </div>
                </div>
                <div class="checkout-actions">
                    <button type="button" class="cancel-checkout-btn" onclick="closeCheckout()">Cancel</button>
                    <button type="submit" class="place-order-btn">Place Order</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(checkoutModal);

    setTimeout(() => {
        const checkoutForm = document.getElementById('checkoutForm');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', handleCheckoutSubmit);
        }
    }, 100);
}

// ===== ADD SUCCESS MODAL HTML =====
function addSuccessModal() {
    const existing = document.getElementById('successModal');
    if (existing) existing.remove();

    const successModal = document.createElement('div');
    successModal.id = 'successModal';
    successModal.className = 'modal';
    successModal.innerHTML = `
        <div class="modal-content success-content">
            <div class="success-icon">✓</div>
            <h2>Order Confirmed!</h2>
            <p>Thank you for your purchase. Your order has been placed successfully and will be shipped soon.</p>
            <button class="success-btn" onclick="closeSuccess()">Continue Shopping</button>
        </div>
    `;
    document.body.appendChild(successModal);
}

// ===== ADD DEVELOPER MODAL HTML =====
function addDeveloperModal() {
    const existing = document.getElementById('developerModal');
    if (existing) existing.remove();

    const developerModal = document.createElement('div');
    developerModal.id = 'developerModal';
    developerModal.className = 'modal';
    developerModal.innerHTML = `
        <div class="modal-content">
            <span class="modal-close" onclick="closeDeveloper()">×</span>
            <h2 style="text-align: center; margin-bottom: 30px;">👨‍💻 Developer</h2>
            <div class="developer-info">
                <div class="dev-item">
                    <strong>Name:</strong>
                    <p>Expert Web Developer</p>
                </div>
                <div class="dev-item">
                    <strong>Expertise:</strong>
                    <p>HTML, CSS, JavaScript, Web Design</p>
                </div>
                <div class="dev-item">
                    <strong>Skills:</strong>
                    <p>Frontend Development, UI/UX Design, Responsive Web Design</p>
                </div>
                <div class="dev-item">
                    <strong>Portfolio:</strong>
                    <p>Built with modern web technologies</p>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(developerModal);
}

// ===== MODAL FUNCTIONS =====

function openProfile() {
    if (!currentUser) return;
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profilePhone').textContent = currentUser.phone;
    document.getElementById('profileEmailInfo').textContent = currentUser.email;
    document.getElementById('profileDate').textContent = currentUser.joinDate;
    document.getElementById('profileModal').classList.add('active');
}

function closeProfile() {
    const profileModal = document.getElementById('profileModal');
    if (profileModal) profileModal.classList.remove('active');
}

function openCheckout() {
    if (cart.length === 0) return;
    
    if (currentUser) {
        const names = currentUser.name.split(' ');
        document.getElementById('checkoutFirstName').value = names[0] || '';
        document.getElementById('checkoutLastName').value = names[1] || '';
        document.getElementById('checkoutEmail').value = currentUser.email;
        document.getElementById('checkoutPhone').value = currentUser.phone;
    }
    
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) checkoutModal.classList.add('active');
}

function closeCheckout() {
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) {
        checkoutModal.classList.remove('active');
        document.getElementById('checkoutForm').reset();
        clearErrorMessages('checkoutForm');
    }
}

async function handleCheckoutSubmit(e) {
    e.preventDefault();

    const form = document.getElementById('checkoutForm');
    let isValid = true;

    form.querySelectorAll('input').forEach(input => {
        const errorDiv = input.parentElement.querySelector('.error-message');
        if (!input.value.trim()) {
            if (errorDiv) errorDiv.classList.add('show');
            isValid = false;
        }
    });

    if (!isValid) return;

    const order = {
        id: 'ORD-' + Date.now().toString().slice(-8),
        customerName: currentUser ? currentUser.name : 'Guest User',
        customerEmail: document.getElementById('checkoutEmail').value,
        customerPhone: document.getElementById('checkoutPhone').value,
        customerAddress: `${document.getElementById('checkoutAddress').value}, ${document.getElementById('checkoutCity').value}, ${document.getElementById('checkoutCountry').value}`,
        items: cart.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        total: getCartTotal(),
        status: 'pending',
        date: new Date().toISOString()
    };

    // Save order to localStorage so admin panel can read it
    const existingOrders = JSON.parse(localStorage.getItem('luxeOrders') || '[]');
    existingOrders.push(order);
    localStorage.setItem('luxeOrders', JSON.stringify(existingOrders));

    // Also save the user to luxeUsers list for admin panel
    if (currentUser) {
        const existingUsers = JSON.parse(localStorage.getItem('luxeUsers') || '[]');
        const alreadyExists = existingUsers.find(u => u.email === currentUser.email);
        if (!alreadyExists) {
            existingUsers.push(currentUser);
            localStorage.setItem('luxeUsers', JSON.stringify(existingUsers));
        }
    }

    closeCheckout();
    document.getElementById('successModal').classList.add('active');
    clearCart();
}

function closeSuccess() {
    const successModal = document.getElementById('successModal');
    if (successModal) successModal.classList.remove('active');
    toggleCart();
}

function openDeveloper() {
    const developerModal = document.getElementById('developerModal');
    if (developerModal) developerModal.classList.add('active');
}

function closeDeveloper() {
    const developerModal = document.getElementById('developerModal');
    if (developerModal) developerModal.classList.remove('active');
}

// ===== UTILITY FUNCTIONS =====

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) section.scrollIntoView({ behavior: 'smooth' });
}

// Hamburger menu toggle
function toggleNavMenu() {
    const navCenter = document.getElementById('navCenter');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    if (navCenter) navCenter.classList.toggle('open');
    if (hamburgerBtn) hamburgerBtn.classList.toggle('active');
}

function closeNavMenu() {
    const navCenter = document.getElementById('navCenter');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    if (navCenter) navCenter.classList.remove('open');
    if (hamburgerBtn) hamburgerBtn.classList.remove('active');
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initializeLoadingScreen() {
    // Loading screen auto-hides via CSS fadeOut animation after 3s
}

// Add animations CSS
const animationsStyle = document.createElement('style');
animationsStyle.textContent = `
    @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slideInDown {
        from { opacity: 0; transform: translateY(-20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slideOutUp {
        from { opacity: 1; transform: translateY(0); }
        to { opacity: 0; transform: translateY(-20px); }
    }
    /* Hide auth containers by default; show with .active */
    .auth-container { display: none; }
    .auth-container.active { display: flex; }
`;
document.head.appendChild(animationsStyle);
// ===== PRODUCT DETAIL MODAL =====
function addProductDetailModal() {
    const existing = document.getElementById('productDetailModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'productDetailModal';
    modal.className = 'modal product-detail-modal';
    modal.innerHTML = `
        <div class="modal-content product-detail-content">
            <span class="modal-close product-detail-close" onclick="closeProductDetail()">×</span>

            <div class="pd-layout">
                <!-- Left: image -->
                <div class="pd-image-wrap">
                    <img id="pdImage" src="" alt="">
                    <div class="pd-badge" id="pdBadge">Skincare</div>
                </div>

                <!-- Right: info -->
                <div class="pd-info">
                    <p class="pd-category" id="pdCategory">Category</p>
                    <h2 class="pd-name" id="pdName">Product Name</h2>

                    <div class="pd-rating">
                        <span class="star">★</span><span class="star">★</span>
                        <span class="star">★</span><span class="star">★</span>
                        <span class="star">★</span>
                        <span class="pd-rating-count">(128 reviews)</span>
                    </div>

                    <div class="pd-price-row">
                        <span class="pd-price" id="pdPrice">$0.00</span>
                        <span class="pd-tag">Free Delivery</span>
                    </div>

                    <div class="pd-divider"></div>

                    <h4 class="pd-section-title">Product Description</h4>
                    <p class="pd-description" id="pdDescription">Description here.</p>

                    <div class="pd-divider"></div>

                    <div class="pd-highlights">
                        <div class="pd-highlight-item">
                            <i class="fas fa-check-circle"></i>
                            <span>100% Authentic Product</span>
                        </div>
                        <div class="pd-highlight-item">
                            <i class="fas fa-shield-alt"></i>
                            <span>7 Day Return Policy</span>
                        </div>
                        <div class="pd-highlight-item">
                            <i class="fas fa-truck"></i>
                            <span>Fast Shipping Nationwide</span>
                        </div>
                        <div class="pd-highlight-item">
                            <i class="fas fa-star"></i>
                            <span>Top Rated Seller</span>
                        </div>
                    </div>

                    <div class="pd-divider"></div>

                    <div class="pd-qty-row">
                        <span class="pd-qty-label">Quantity</span>
                        <div class="pd-qty-controls">
                            <button class="pd-qty-btn" onclick="pdDecQty()">−</button>
                            <span class="pd-qty-value" id="pdQty">1</span>
                            <button class="pd-qty-btn" onclick="pdIncQty()">+</button>
                        </div>
                    </div>

                    <div class="pd-actions">
                        <button class="pd-cart-btn" id="pdCartBtn" onclick="pdAddToCart()">
                            <i class="fas fa-shopping-bag"></i> Add to Cart
                        </button>
                        <button class="pd-buy-btn" onclick="pdBuyNow()">
                            Buy Now
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

let _pdProductId = null;
let _pdQty = 1;

function openProductDetail(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    _pdProductId = productId;
    _pdQty = 1;

    document.getElementById('pdImage').src = product.image;
    document.getElementById('pdImage').alt = product.name;
    document.getElementById('pdBadge').textContent = product.category.charAt(0).toUpperCase() + product.category.slice(1);
    document.getElementById('pdCategory').textContent = product.category.toUpperCase();
    document.getElementById('pdName').textContent = product.name;
    document.getElementById('pdPrice').textContent = '$' + product.price.toFixed(2);
    document.getElementById('pdDescription').textContent = product.description;
    document.getElementById('pdQty').textContent = 1;

    document.getElementById('productDetailModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeProductDetail() {
    const modal = document.getElementById('productDetailModal');
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
}

function pdIncQty() {
    _pdQty++;
    document.getElementById('pdQty').textContent = _pdQty;
}

function pdDecQty() {
    if (_pdQty > 1) {
        _pdQty--;
        document.getElementById('pdQty').textContent = _pdQty;
    }
}

function pdAddToCart() {
    for (let i = 0; i < _pdQty; i++) {
        addToCart(_pdProductId);
    }
    // After first addToCart already increments, adjust if qty > 1
    // Reset to 1 add then fix quantity
    const item = cart.find(c => c.id === _pdProductId);
    if (item && _pdQty > 1) {
        item.quantity = _pdQty;
        saveCartToStorage();
        updateCartUI();
    }
    closeProductDetail();

    // Show cart
    setTimeout(() => toggleCart(), 300);
}

function pdBuyNow() {
    pdAddToCart();
    setTimeout(() => {
        toggleCart();
        setTimeout(() => openCheckout(), 400);
    }, 300);
}