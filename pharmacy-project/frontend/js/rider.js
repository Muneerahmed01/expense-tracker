document.addEventListener('DOMContentLoaded', () => {
    if (!auth.checkAuth('Rider')) return;
    
    loadDeliveries();
});

async function loadDeliveries() {
    try {
        const orders = await api.request('/orders/rider');
        
        const activeDeliveries = orders.filter(o => o.status === 'Out for Delivery' || o.status === 'Processing');
        document.getElementById('active-deliveries').textContent = activeDeliveries.length;
        
        const tbody = document.getElementById('delivery-table-body');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No active deliveries</td></tr>';
            return;
        }

        orders.forEach(o => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${o._id.substring(0, 8)}</td>
                <td>${o.customer ? o.customer.name : 'Unknown'}<br><small>${o.phone}</small></td>
                <td>${o.shippingAddress}</td>
                <td>
                    <span class="badge ${o.status === 'Processing' ? 'badge-info' : 'badge-pending'}">${o.status}</span>
                </td>
                <td>
                    ${o.status === 'Processing' ? 
                        `<button class="btn btn-primary btn-sm" onclick="updateOrderStatus('${o._id}', 'Out for Delivery')">Start Delivery</button>` : 
                        `<button class="btn btn-success btn-sm" onclick="updateOrderStatus('${o._id}', 'Delivered')">Mark Delivered</button>`
                    }
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Failed to load deliveries');
    }
}

async function updateOrderStatus(id, status) {
    try {
        await api.request(`/orders/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
        api.showToast(`Order marked as ${status}`);
        loadDeliveries();
    } catch (error) {
        // Handled by api
    }
}
