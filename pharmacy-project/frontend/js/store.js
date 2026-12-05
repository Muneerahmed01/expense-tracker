let cart = JSON.parse(localStorage.getItem('cart')) || [];
let products = [];

async function loadProducts(keyword = '', category = '') {
    try {
        let url = '/products';
        const params = new URLSearchParams();
        if (keyword) params.append('keyword', keyword);
        if (category) params.append('category', category);
        
        if (params.toString()) {
            url += `?${params.toString()}`;
        }

        products = await api.request(url);
        renderProducts(products);
    } catch (error) {
        console.error('Failed to load products');
    }
}

function renderProducts(productsToRender) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    if (productsToRender.length === 0) {
        grid.innerHTML = '<p class="text-center col-span-full">No products found.</p>';
        return;
    }

    productsToRender.forEach(product => {
        const div = document.createElement('div');
        div.className = 'product-card';
        div.innerHTML = `
            <div class="product-image-placeholder">💊</div>
            <h3 class="product-title">${product.name}</h3>
            <p class="product-desc">${product.description}</p>
            <div class="product-meta">
                <span class="product-price">$${product.price.toFixed(2)}</span>
                ${product.requiresPrescription ? '<span class="badge badge-pending">Rx Required</span>' : ''}
            </div>
            <button class="btn btn-primary" onclick="addToCart('${product._id}')" ${product.stock === 0 ? 'disabled' : ''}>
                ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
        `;
        grid.appendChild(div);
    });
}

function addToCart(productId) {
    const product = products.find(p => p._id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.product._id === productId);
    
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
            api.showToast('Cart updated');
        } else {
            api.showToast('Max stock reached', 'error');
        }
    } else {
        cart.push({ product, quantity: 1 });
        api.showToast('Added to cart');
    }
    
    saveCart();
    updateCartCount();
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const countEl = document.getElementById('cart-count');
    if (countEl) {
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        countEl.textContent = count;
    }
}

// Store page initialization
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    if (document.getElementById('product-grid')) {
        loadProducts();

        const searchInput = document.getElementById('search-input');
        const categoryFilter = document.getElementById('category-filter');

        if (searchInput && categoryFilter) {
            searchInput.addEventListener('input', (e) => {
                loadProducts(e.target.value, categoryFilter.value);
            });

            categoryFilter.addEventListener('change', (e) => {
                loadProducts(searchInput.value, e.target.value);
            });
        }
    }
});
