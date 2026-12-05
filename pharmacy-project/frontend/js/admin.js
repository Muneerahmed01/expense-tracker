document.addEventListener('DOMContentLoaded', () => {
    if (!auth.checkAuth('Admin')) return;
    
    loadDashboardStats();
    loadInventory();
});

async function loadDashboardStats() {
    try {
        const products = await api.request('/products');
        const orders = await api.request('/orders');
        
        document.getElementById('total-products').textContent = products.length;
        document.getElementById('total-orders').textContent = orders.length;
        
        const revenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        document.getElementById('total-revenue').textContent = `$${revenue.toFixed(2)}`;
        
        const lowStock = products.filter(p => p.stock < 10).length;
        document.getElementById('low-stock').textContent = lowStock;
        
    } catch (error) {
        console.error('Failed to load stats');
    }
}

async function loadInventory() {
    try {
        const products = await api.request('/products');
        const tbody = document.getElementById('inventory-table-body');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>$${p.price.toFixed(2)}</td>
                <td><span class="${p.stock < 10 ? 'text-danger fw-bold' : ''}">${p.stock}</span></td>
                <td>${new Date(p.expiryDate).toLocaleDateString()}</td>
                <td>
                    <button class="btn btn-outline btn-sm" onclick="editProduct('${p._id}')">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p._id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Failed to load inventory');
    }
}

async function deleteProduct(id) {
    if(confirm('Are you sure you want to delete this product?')) {
        try {
            await api.request(`/products/${id}`, { method: 'DELETE' });
            api.showToast('Product deleted');
            loadInventory();
            loadDashboardStats();
        } catch (error) {
            // Error handled by api
        }
    }
}

function openAddProductModal() {
    document.getElementById('product-modal').classList.remove('hidden');
}

function closeAddProductModal() {
    document.getElementById('product-modal').classList.add('hidden');
    document.getElementById('product-form').reset();
}

document.getElementById('product-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const productData = Object.fromEntries(formData.entries());
    productData.requiresPrescription = formData.get('requiresPrescription') === 'on';
    
    try {
        await api.request('/products', {
            method: 'POST',
            body: JSON.stringify(productData)
        });
        api.showToast('Product added successfully');
        closeAddProductModal();
        loadInventory();
        loadDashboardStats();
    } catch (error) {
        // Handled by api
    }
});
