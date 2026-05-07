// ===== PRODUCTS MODULE =====

// Declare variables first — DO NOT call loadProductsFromStorage() here
// because data.js may not be ready yet at parse time
let allProducts = [];
let filteredProducts = [];

// Load from localStorage if admin has saved changes, otherwise use data.js defaults
function loadProductsFromStorage() {
    const saved = localStorage.getItem('luxeProducts');
    if (saved) {
        try { return JSON.parse(saved); } catch(e) {}
    }
    // 'products' comes from data.js — safe to use here because this function
    // is only ever called after DOMContentLoaded / initializeProducts()
    return typeof products !== 'undefined' ? [...products] : [];
}

// Initialize products on page load — call this from main.js
function initializeProducts() {
    allProducts = loadProductsFromStorage();
    filteredProducts = [...allProducts];
    renderProducts(allProducts);
}

// Render products to the grid
function renderProducts(productsToRender) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    if (productsToRender.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                <p style="color: var(--text-light); font-size: 16px;">No products found</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = productsToRender.map(product => {
        const hasSale = product.salePrice && product.salePrice < product.price;
        const displayPrice = hasSale ? product.salePrice : product.price;
        const priceHtml = hasSale
            ? `<div class="product-price">
                  <span style="text-decoration:line-through;color:#999;font-size:13px;margin-right:6px;">$${product.price.toFixed(2)}</span>
                  <span style="color:#e53935;font-weight:700;">$${product.salePrice.toFixed(2)}</span>
                  <span style="background:#e53935;color:white;font-size:11px;padding:2px 6px;border-radius:10px;margin-left:4px;">${product.discount}% OFF</span>
               </div>`
            : `<div class="product-price">$${product.price.toFixed(2)}</div>`;
        return `
        <div class="product-card" onclick="openProductDetail(${product.id})">
            <div class="product-image">
                ${hasSale ? `<div style="position:absolute;top:10px;left:10px;background:#e53935;color:white;font-size:11px;font-weight:700;padding:4px 8px;border-radius:12px;z-index:2;">${product.discount}% OFF</div>` : ''}
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <div class="product-name">${product.name}</div>
                <div class="product-description">${product.description}</div>
                <div class="product-rating">
                    <span class="star">★</span>
                    <span class="star">★</span>
                    <span class="star">★</span>
                    <span class="star">★</span>
                    <span class="star">★</span>
                </div>
                <div class="product-footer">
                    ${priceHtml}
                    <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">Add to Cart</button>
                </div>
            </div>
        </div>
    `}).join('');

    // Add smooth animation
    const cards = grid.querySelectorAll('.product-card');
    cards.forEach((card, index) => {
        card.style.animation = `fadeInUp 0.5s ease-out ${index * 0.1}s forwards`;
        card.style.opacity = '0';
    });
}

// Filter products by category
function filterProducts(category) {
    if (category === 'all') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(p => p.category === category);
    }
    
    renderProducts(filteredProducts);
    
    // Smooth scroll to products section
    const productsSection = document.getElementById('products');
    if (productsSection) {
        setTimeout(() => {
            productsSection.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }
}

// Search products
function searchProducts(searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    
    if (term === '') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => 
            product.name.toLowerCase().includes(term) ||
            product.description.toLowerCase().includes(term) ||
            product.category.toLowerCase().includes(term)
        );
    }
    
    renderProducts(filteredProducts);
}

// Get product by ID
function getProductById(productId) {
    return allProducts.find(p => p.id === productId);
}

// Get all categories
function getAllCategories() {
    if (!allProducts || allProducts.length === 0) {
        allProducts = loadProductsFromStorage();
    }
    const categories = [...new Set(allProducts.map(p => p.category))];
    return categories;
}

// Get products by category
function getProductsByCategory(category) {
    return allProducts.filter(p => p.category === category);
}

// Get featured products
function getFeaturedProducts(count = 4) {
    return allProducts.slice(0, count);
}

// Sort products
function sortProducts(sortBy) {
    let sorted = [...filteredProducts];

    switch(sortBy) {
        case 'price-low':
            sorted.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sorted.sort((a, b) => b.price - a.price);
            break;
        case 'name-asc':
            sorted.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-desc':
            sorted.sort((a, b) => b.name.localeCompare(a.name));
            break;
        default:
            sorted = [...filteredProducts];
    }

    renderProducts(sorted);
}

// Render categories
function renderCategories() {
    const categoriesGrid = document.querySelector('.categories-grid');
    if (!categoriesGrid) return;

    // Make sure allProducts is loaded before rendering categories
    if (!allProducts || allProducts.length === 0) {
        allProducts = loadProductsFromStorage();
    }

    const categories = getAllCategories();
    
    // Map each category to a free-to-use image URL
    const categoryImages = {
        'all':       'https://i.ibb.co/mC6MJ65b/Cesta-de-maquiagem.jpg',
        'skincare':  'https://i.ibb.co/5W546nh9/Natural-Background-Tube-Mockup-for-Cosmetics.jpg',
        'dairy':     'https://i.ibb.co/fV9LtjWk/6b3ea8-894e3f41a7984bb1a3d106bac4caa4c1-mv2.jpg',
        'fragrance': 'https://i.ibb.co/tTQmWdmq/AI-creator.jpg',
        'haircare':  'https://i.ibb.co/0RGhFvfY/Skincare-Serum-2025.jpg'
    };

    categoriesGrid.innerHTML = `
        <div class="category-card" onclick="filterProducts('all')">
            <div class="category-icon">
                <img src="${categoryImages['all']}" alt="All Products">
            </div>
            <h3>All Products</h3>
        </div>
        ${categories.map(category => {
            const img = categoryImages[category] || categoryImages['all'];
            return `
                <div class="category-card" onclick="filterProducts('${category}')">
                    <div class="category-icon">
                        <img src="${img}" alt="${category}">
                    </div>
                    <h3>${category.charAt(0).toUpperCase() + category.slice(1)}</h3>
                </div>
            `;
        }).join('')}
    `;
}

// Get product statistics
function getProductStats() {
    return {
        total: allProducts.length,
        categories: [...new Set(allProducts.map(p => p.category))].length,
        avgPrice: (allProducts.reduce((sum, p) => sum + p.price, 0) / allProducts.length).toFixed(2),
        minPrice: Math.min(...allProducts.map(p => p.price)).toFixed(2),
        maxPrice: Math.max(...allProducts.map(p => p.price)).toFixed(2)
    };
}