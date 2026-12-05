document.addEventListener('DOMContentLoaded', () => {
    if (!auth.checkAuth('Pharmacist')) return;
    
    loadPendingPrescriptions();
});

async function loadPendingPrescriptions() {
    try {
        const prescriptions = await api.request('/prescriptions');
        const pending = prescriptions.filter(p => p.status === 'Pending');
        
        document.getElementById('pending-count').textContent = pending.length;
        
        const tbody = document.getElementById('prescription-table-body');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        pending.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.customer ? p.customer.name : 'Unknown'}</td>
                <td>${new Date(p.createdAt).toLocaleDateString()}</td>
                <td><a href="http://localhost:5000${p.fileUrl}" target="_blank" class="btn btn-outline btn-sm">View File</a></td>
                <td>
                    <button class="btn btn-success btn-sm" onclick="updatePrescription('${p._id}', 'Approved')">Approve</button>
                    <button class="btn btn-danger btn-sm" onclick="updatePrescription('${p._id}', 'Rejected')">Reject</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Failed to load prescriptions');
    }
}

async function updatePrescription(id, status) {
    const notes = prompt(`Enter notes for ${status} prescription (optional):`);
    try {
        await api.request(`/prescriptions/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status, pharmacistNotes: notes })
        });
        api.showToast(`Prescription ${status}`);
        loadPendingPrescriptions();
    } catch (error) {
        // Handled by api
    }
}
