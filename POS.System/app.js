// app.js - Connected POS and Dashboard System

// ==================== DATA STORE ====================
const Store = {
    products: [
        { id: 1, name: 'Portland Cement', category: 'cement', price: 12.99, stock: 150, unit: 'bag', description: 'High-quality Portland cement' },
        { id: 2, name: 'White Cement', category: 'cement', price: 18.50, stock: 80, unit: 'bag', description: 'Premium white cement' },
        { id: 3, name: 'Steel Rebar #4', category: 'steel', price: 8.75, stock: 200, unit: 'piece', description: '4-grade steel reinforcement bar' },
        { id: 4, name: 'Steel Rebar #6', category: 'steel', price: 15.25, stock: 12, unit: 'piece', description: '6-grade steel reinforcement bar' },
        { id: 5, name: 'Pine Lumber 2x4', category: 'wood', price: 6.99, stock: 300, unit: 'piece', description: 'Standard construction lumber' },
        { id: 6, name: 'Oak Plywood', category: 'wood', price: 45.00, stock: 8, unit: 'piece', description: '3/4 inch oak plywood sheet' },
        { id: 7, name: 'Cordless Drill', category: 'tools', price: 89.99, stock: 25, unit: 'piece', description: '20V cordless drill driver' },
        { id: 8, name: 'Circular Saw', category: 'tools', price: 129.99, stock: 15, unit: 'piece', description: '7-1/4 inch circular saw' },
        { id: 9, name: 'Interior Paint White', category: 'paint', price: 32.99, stock: 100, unit: 'gallon', description: 'Premium interior paint' },
        { id: 10, name: 'Exterior Paint', category: 'paint', price: 39.99, stock: 5, unit: 'gallon', description: 'Weather-resistant exterior paint' },
        { id: 11, name: 'Electrical Wire 12/2', category: 'electrical', price: 1.25, stock: 1000, unit: 'meter', description: '12/2 NM-B electrical wire' },
        { id: 12, name: 'Circuit Breaker', category: 'electrical', price: 15.99, stock: 60, unit: 'piece', description: '20A single pole breaker' },
        { id: 13, name: 'PVC Pipe 3/4"', category: 'plumbing', price: 4.50, stock: 200, unit: 'piece', description: '3/4 inch PVC pipe' },
        { id: 14, name: 'Copper Pipe', category: 'plumbing', price: 12.00, stock: 3, unit: 'meter', description: '1/2 inch copper tubing' }
    ],
    
    cart: [],
    
    customers: [
        { id: 1, name: 'John Construction Co.', email: 'john@example.com', phone: '(555) 123-4567', orders: 12, total: 15420 },
        { id: 2, name: 'Smith Builders', email: 'smith@example.com', phone: '(555) 234-5678', orders: 8, total: 8930 },
        { id: 3, name: 'ABC Renovations', email: 'abc@example.com', phone: '(555) 345-6789', orders: 15, total: 22100 },
        { id: 4, name: 'City Contractors', email: 'city@example.com', phone: '(555) 456-7890', orders: 5, total: 5670 }
    ],
    
    sales: [],
    
    settings: {
        storeName: 'BuildMart Construction Supplies',
        address: '123 Builder Ave, Construction City, CC 12345',
        phone: '(555) 123-4567',
        taxRate: 8,
        receiptHeader: 'Thank you for your business!',
        receiptFooter: 'Returns accepted within 30 days with receipt'
    },
    
    discounts: {
        'BUILD10': 10,
        'SAVE20': 20,
        'WELCOME': 15
    }
};

// State Management
let currentCategory = 'all';
let currentDiscount = 0;
let currentPaymentMethod = 'cash';
let currentPage = 'dashboard';
let salesChart, categoryChart, paymentChart;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    generateSampleSales(); // Generate some initial sales data
    updateAll();
});

function initializeApp() {
    // Set today's date
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('dateFrom').value = today;
    document.getElementById('dateTo').value = today;
    
    // Populate customer select
    const customerSelect = document.getElementById('customerSelect');
    Store.customers.forEach(customer => {
        const option = document.createElement('option');
        option.value = customer.id;
        option.textContent = customer.name;
        customerSelect.appendChild(option);
    });
    
    // Initialize charts
    initializeCharts();
}

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            switchPage(item.dataset.page);
        });
    });
    
    // Mobile menu
    document.getElementById('menuToggle').addEventListener('click', () => {
        document.querySelector('.sidebar').classList.toggle('open');
    });
    
    // Dashboard date range
    document.querySelectorAll('.btn-date').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-date').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateDashboard();
        });
    });
    
    // Chart toggles
    document.querySelectorAll('.btn-chart-action').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-chart-action').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateSalesChart(btn.dataset.chart);
        });
    });
    
    // POS Category filters
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            loadProducts();
        });
    });
    
    // POS Cart actions
    document.getElementById('clearCart').addEventListener('click', clearCart);
    document.getElementById('checkoutBtn').addEventListener('click', openPaymentModal);
    document.getElementById('applyDiscount').addEventListener('click', applyDiscount);
    
    // Payment methods
    document.querySelectorAll('.payment-method').forEach(method => {
        method.addEventListener('click', () => selectPaymentMethod(method.dataset.method));
    });
    
    document.getElementById('cashReceived').addEventListener('input', calculateChange);
    
    // Search
    document.getElementById('globalSearch').addEventListener('input', (e) => {
        if (currentPage === 'pos') loadProducts(e.target.value);
    });
    
    // Inventory
    document.getElementById('addProductBtn').addEventListener('click', () => openProductModal());
    
    // Sales filters
    document.getElementById('filterSales').addEventListener('click', loadSales);
    
    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
    
    // Card formatting
    document.getElementById('cardNumber').addEventListener('input', formatCardNumber);
    document.getElementById('cardExpiry').addEventListener('input', formatExpiry);
}

// ==================== NAVIGATION ====================
function switchPage(page) {
    currentPage = page;
    
    // Update nav
    document.querySelectorAll('.nav-item').forEach(nav => {
        nav.classList.remove('active');
        if (nav.dataset.page === page) nav.classList.add('active');
    });
    
    // Update pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(page + 'Page').classList.add('active');
    
    // Update header
    const titles = {
        dashboard: 'Dashboard Overview',
        pos: 'Point of Sale',
        inventory: 'Inventory Management',
        sales: 'Sales History',
        customers: 'Customers',
        settings: 'Settings'
    };
    document.getElementById('pageTitle').textContent = titles[page];
    
    // Show/hide header elements
    document.getElementById('dateRangeSelector').style.display = page === 'dashboard' ? 'flex' : 'none';
    document.getElementById('globalSearchBox').style.display = page === 'pos' ? 'flex' : 'none';
    
    // Update content
    if (page === 'dashboard') updateDashboard();
    else if (page === 'pos') loadProducts();
    else if (page === 'inventory') loadInventory();
    else if (page === 'sales') loadSales();
    else if (page === 'customers') loadCustomers();
    else if (page === 'settings') loadSettings();
    
    // Close mobile menu
    document.querySelector('.sidebar').classList.remove('open');
}

// ==================== DASHBOARD FUNCTIONS ====================
function updateDashboard() {
    updateKPICards();
    updateSalesChart('revenue');
    updateCategoryChart();
    updateTopProducts();
    updateRecentTransactions();
    updateInventoryAlerts();
    updatePaymentChart();
    updateQuickStats();
}

function updateKPICards() {
    const today = new Date().toDateString();
    const todaySales = Store.sales.filter(s => new Date(s.date).toDateString() === today);
    
    const revenue = todaySales.reduce((sum, s) => sum + s.total, 0);
    const orders = todaySales.length;
    const customers = new Set(todaySales.map(s => s.customer)).size;
    const lowStock = Store.products.filter(p => p.stock < 20).length;
    
    document.getElementById('dashTotalRevenue').textContent = '$' + revenue.toFixed(2);
    document.getElementById('dashTotalOrders').textContent = orders;
    document.getElementById('dashActiveCustomers').textContent = customers;
    document.getElementById('dashLowStock').textContent = lowStock;
    document.getElementById('notificationBadge').textContent = lowStock;
    
    // Calculate changes (mock)
    const revenueChange = orders > 0 ? 12.5 : 0;
    document.getElementById('revenueChange').innerHTML = `
        <i class="fas fa-arrow-${revenueChange >= 0 ? 'up' : 'down'}"></i>
        ${Math.abs(revenueChange)}% vs yesterday
    `;
}

function initializeCharts() {
    // Sales Chart
    const salesCtx = document.getElementById('salesChart').getContext('2d');
    salesChart = new Chart(salesCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Revenue',
                data: [],
                borderColor: '#f97316',
                backgroundColor: 'rgba(249, 115, 22, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#f97316',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#f3f4f6' },
                    ticks: { callback: (value) => '$' + value.toFixed(0) }
                },
                x: { grid: { display: false } }
            }
        }
    });
    
    // Category Chart
    const categoryCtx = document.getElementById('categoryChart').getContext('2d');
    categoryChart = new Chart(categoryCtx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: ['#f97316', '#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: { legend: { display: false } }
        }
    });
    
    // Payment Chart
    const paymentCtx = document.getElementById('paymentChart').getContext('2d');
    paymentChart = new Chart(paymentCtx, {
        type: 'bar',
        data: {
            labels: ['Cash', 'Card', 'Check'],
            datasets: [{
                label: 'Transactions',
                data: [0, 0, 0],
                backgroundColor: ['#22c55e', '#3b82f6', '#f59e0b'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: '#f3f4f6' } },
                x: { grid: { display: false } }
            }
        }
    });
}

function updateSalesChart(type) {
    const today = new Date();
    const labels = [];
    const data = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString('en-US', { weekday: 'short' });
        labels.push(dateStr);
        
        const daySales = Store.sales.filter(s => new Date(s.date).toDateString() === date.toDateString());
        const value = type === 'revenue' 
            ? daySales.reduce((sum, s) => sum + s.total, 0)
            : daySales.length;
        data.push(value);
    }
    
    salesChart.data.labels = labels;
    salesChart.data.datasets[0].label = type === 'revenue' ? 'Revenue' : 'Orders';
    salesChart.data.datasets[0].data = data;
    salesChart.data.datasets[0].borderColor = type === 'revenue' ? '#f97316' : '#22c55e';
    salesChart.data.datasets[0].backgroundColor = type === 'revenue' 
        ? 'rgba(249, 115, 22, 0.1)' 
        : 'rgba(34, 197, 94, 0.1)';
    salesChart.data.datasets[0].pointBackgroundColor = type === 'revenue' ? '#f97316' : '#22c55e';
    
    salesChart.update();
}

function updateCategoryChart() {
    const categoryMap = {};
    Store.sales.forEach(sale => {
        sale.items.forEach(item => {
            const product = Store.products.find(p => p.id === item.id);
            if (product) {
                categoryMap[product.category] = (categoryMap[product.category] || 0) + (item.price * item.quantity);
            }
        });
    });
    
    const labels = Object.keys(categoryMap).map(c => c.charAt(0).toUpperCase() + c.slice(1));
    const data = Object.values(categoryMap);
    
    categoryChart.data.labels = labels;
    categoryChart.data.datasets[0].data = data;
    categoryChart.update();
    
    // Update legend
    const colors = ['#f97316', '#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    const legendContainer = document.getElementById('categoryLegend');
    legendContainer.innerHTML = labels.map((label, index) => `
        <div class="legend-item">
            <div class="legend-color" style="background: ${colors[index % colors.length]}"></div>
            <span>${label}</span>
        </div>
    `).join('');
}

function updatePaymentChart() {
    const methods = { cash: 0, card: 0, check: 0 };
    Store.sales.forEach(sale => {
        methods[sale.paymentMethod] = (methods[sale.paymentMethod] || 0) + 1;
    });
    
    paymentChart.data.datasets[0].data = [methods.cash, methods.card, methods.check];
    paymentChart.update();
}

function updateTopProducts() {
    const productMap = {};
    Store.sales.forEach(sale => {
        sale.items.forEach(item => {
            if (!productMap[item.name]) {
                productMap[item.name] = { name: item.name, category: item.category, revenue: 0, units: 0 };
            }
            productMap[item.name].revenue += item.price * item.quantity;
            productMap[item.name].units += item.quantity;
        });
    });
    
    const topProducts = Object.values(productMap)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);
    
    const container = document.getElementById('topProductsList');
    container.innerHTML = topProducts.map((product, index) => `
        <div class="top-product-item">
            <div class="top-product-rank ${index < 3 ? 'top' : ''}">${index + 1}</div>
            <div class="top-product-image"><i class="fas fa-box"></i></div>
            <div class="top-product-info">
                <div class="top-product-name">${product.name}</div>
                <div class="top-product-category">${product.category}</div>
            </div>
            <div class="top-product-stats">
                <span class="top-product-revenue">$${product.revenue.toFixed(2)}</span>
                <span class="top-product-units">${product.units} sold</span>
            </div>
        </div>
    `).join('');
}

function updateRecentTransactions() {
    const recent = Store.sales.slice(0, 5);
    const container = document.getElementById('recentTransactions');
    
    container.innerHTML = recent.map(sale => `
        <div class="transaction-item success">
            <div class="transaction-icon">
                <i class="fas ${sale.paymentMethod === 'cash' ? 'fa-money-bill-wave' : sale.paymentMethod === 'card' ? 'fa-credit-card' : 'fa-money-check'}"></i>
            </div>
            <div class="transaction-info">
                <div class="transaction-id">${sale.id}</div>
                <div class="transaction-customer">${sale.customer}</div>
            </div>
            <div class="transaction-amount">
                <span class="transaction-total">$${sale.total.toFixed(2)}</span>
                <span class="transaction-time">${new Date(sale.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
            </div>
        </div>
    `).join('');
}

function updateInventoryAlerts() {
    const lowStock = Store.products.filter(p => p.stock < 20);
    const container = document.getElementById('inventoryAlerts');
    
    container.innerHTML = lowStock.map(product => `
        <div class="alert-item ${product.stock < 5 ? 'urgent' : 'warning'}">
            <i class="fas ${product.stock < 5 ? 'fa-exclamation-circle' : 'fa-bell'}"></i>
            <div class="alert-content">
                <span class="alert-title">Low Stock: ${product.name}</span>
                <span class="alert-desc">Only ${product.stock} ${product.unit}s remaining (below 20)</span>
                <span class="alert-time">Restock recommended</span>
            </div>
        </div>
    `).join('');
}

function updateQuickStats() {
    const today = new Date().toDateString();
    const todaySales = Store.sales.filter(s => new Date(s.date).toDateString() === today);
    
    const avgOrder = todaySales.length > 0 ? todaySales.reduce((sum, s) => sum + s.total, 0) / todaySales.length : 0;
    const itemsSold = todaySales.reduce((sum, s) => sum + s.items.reduce((iSum, i) => iSum + i.quantity, 0), 0);
    const taxCollected = todaySales.reduce((sum, s) => sum + s.tax, 0);
    const discounts = todaySales.reduce((sum, s) => sum + (s.discount || 0), 0);
    
    document.getElementById('avgOrderValue').textContent = '$' + avgOrder.toFixed(2);
    document.getElementById('itemsSoldToday').textContent = itemsSold;
    document.getElementById('taxCollected').textContent = '$' + taxCollected.toFixed(2);
    document.getElementById('discountsGiven').textContent = '$' + discounts.toFixed(2);
}

// ==================== POS FUNCTIONS ====================
function loadProducts(searchTerm = '') {
    let products = Store.products;
    
    if (currentCategory !== 'all') {
        products = products.filter(p => p.category === currentCategory);
    }
    
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        products = products.filter(p => 
            p.name.toLowerCase().includes(term) || 
            p.description.toLowerCase().includes(term)
        );
    }
    
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = products.map(product => `
        <div class="product-card" onclick="addToCart(${product.id})" ${product.stock === 0 ? 'style="opacity:0.5;pointer-events:none"' : ''}>
            <div class="product-image">
                <i class="fas fa-box"></i>
                <span class="stock-badge ${product.stock < 20 ? 'low' : ''} ${product.stock === 0 ? 'out' : ''}">
                    ${product.stock} ${product.unit}s
                </span>
            </div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-category">${product.category}</div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
            </div>
        </div>
    `).join('');
}

function addToCart(productId) {
    const product = Store.products.find(p => p.id === productId);
    if (!product || product.stock === 0) return;
    
    const existingItem = Store.cart.find(item => item.id === productId);
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
            showToast('Quantity updated');
        } else {
            showToast('Maximum stock reached', 'error');
            return;
        }
    } else {
        Store.cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            unit: product.unit,
            category: product.category
        });
        showToast('Added to cart');
    }
    
    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById('cartItems');
    
    if (Store.cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-cart-plus"></i>
                <p>Cart is empty</p>
                <span>Add products to get started</span>
            </div>
        `;
        document.getElementById('checkoutBtn').disabled = true;
    } else {
        cartItems.innerHTML = Store.cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-image"><i class="fas fa-box"></i></div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}/${item.unit}</div>
                    <div class="cart-item-controls">
                        <button class="btn-qty" onclick="updateQuantity(${index}, -1)">-</button>
                        <span class="cart-item-qty">${item.quantity}</span>
                        <button class="btn-qty" onclick="updateQuantity(${index}, 1)">+</button>
                    </div>
                </div>
                <div class="cart-item-total">$${(item.price * item.quantity).toFixed(2)}</div>
                <button class="btn-remove" onclick="removeFromCart(${index})"><i class="fas fa-times"></i></button>
            </div>
        `).join('');
        document.getElementById('checkoutBtn').disabled = false;
    }
    
    calculateTotals();
}

function updateQuantity(index, change) {
    const item = Store.cart[index];
    const product = Store.products.find(p => p.id === item.id);
    
    const newQuantity = item.quantity + change;
    if (newQuantity > 0 && newQuantity <= product.stock) {
        item.quantity = newQuantity;
        updateCart();
    } else if (newQuantity > product.stock) {
        showToast('Maximum stock reached', 'error');
    }
}

function removeFromCart(index) {
    Store.cart.splice(index, 1);
    updateCart();
    showToast('Item removed');
}

function clearCart() {
    if (Store.cart.length === 0) return;
    if (confirm('Clear all items from cart?')) {
        Store.cart = [];
        currentDiscount = 0;
        updateCart();
        showToast('Cart cleared');
    }
}

function calculateTotals() {
    const subtotal = Store.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * (Store.settings.taxRate / 100);
    const discount = subtotal * (currentDiscount / 100);
    const total = subtotal + tax - discount;
    
    document.getElementById('subtotal').textContent = '$' + subtotal.toFixed(2);
    document.getElementById('tax').textContent = '$' + tax.toFixed(2);
    document.getElementById('total').textContent = '$' + total.toFixed(2);
    
    if (currentDiscount > 0) {
        document.getElementById('discountRow').classList.remove('hidden');
        document.getElementById('discountAmount').textContent = '-$' + discount.toFixed(2);
    } else {
        document.getElementById('discountRow').classList.add('hidden');
    }
    
    return { subtotal, tax, discount, total };
}

function applyDiscount() {
    const code = document.getElementById('discountCode').value.toUpperCase();
    if (Store.discounts[code]) {
        currentDiscount = Store.discounts[code];
        updateCart();
        showToast(`Discount applied: ${currentDiscount}% off`);
        document.getElementById('discountCode').value = '';
    } else {
        showToast('Invalid discount code', 'error');
    }
}

// ==================== PAYMENT FUNCTIONS ====================
function openPaymentModal() {
    if (Store.cart.length === 0) return;
    
    const totals = calculateTotals();
    document.getElementById('paymentAmount').textContent = '$' + totals.total.toFixed(2);
    document.getElementById('paymentModal').classList.add('active');
    
    document.getElementById('cashReceived').value = '';
    document.getElementById('changeAmount').textContent = '$0.00';
    selectPaymentMethod('cash');
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
}

function selectPaymentMethod(method) {
    currentPaymentMethod = method;
    document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
    document.querySelector(`[data-method="${method}"]`).classList.add('active');
    
    document.getElementById('cashPayment').classList.toggle('hidden', method !== 'cash');
    document.getElementById('cardPayment').classList.toggle('hidden', method !== 'card');
}

function calculateChange() {
    const received = parseFloat(document.getElementById('cashReceived').value) || 0;
    const totals = calculateTotals();
    const change = received - totals.total;
    
    const changeDisplay = document.getElementById('changeDisplay');
    const changeAmount = document.getElementById('changeAmount');
    
    if (change >= 0) {
        changeAmount.textContent = '$' + change.toFixed(2);
        changeDisplay.style.background = 'var(--success)';
    } else {
        changeAmount.textContent = '-$' + Math.abs(change).toFixed(2);
        changeDisplay.style.background = 'var(--danger)';
    }
}

function completePayment() {
    const totals = calculateTotals();
    
    if (currentPaymentMethod === 'cash') {
        const received = parseFloat(document.getElementById('cashReceived').value) || 0;
        if (received < totals.total) {
            showToast('Insufficient amount received', 'error');
            return;
        }
    }
    
    const customerId = document.getElementById('customerSelect').value;
    const customer = customerId ? Store.customers.find(c => c.id === parseInt(customerId)) : null;
    
    const sale = {
        id: generateOrderId(),
        date: new Date().toISOString(),
        items: [...Store.cart],
        subtotal: totals.subtotal,
        tax: totals.tax,
        discount: totals.discount,
        total: totals.total,
        paymentMethod: currentPaymentMethod,
        customer: customer ? customer.name : 'Walk-in',
        customerId: customerId || null,
        status: 'completed'
    };
    
    Store.sales.unshift(sale);
    
    // Update inventory
    Store.cart.forEach(item => {
        const product = Store.products.find(p => p.id === item.id);
        if (product) {
            product.stock -= item.quantity;
        }
    });
    
    // Update customer stats
    if (customer) {
        customer.orders++;
        customer.total += totals.total;
    }
    
    showReceipt(sale);
    
    Store.cart = [];
    currentDiscount = 0;
    updateCart();
    closePaymentModal();
    updateAll();
    
    showToast('Payment completed successfully');
}

function generateOrderId() {
    return '#' + String(Store.sales.length).padStart(4, '0');
}

// ==================== RECEIPT FUNCTIONS ====================
function showReceipt(sale) {
    document.getElementById('receiptStoreName').textContent = Store.settings.storeName;
    document.getElementById('receiptStoreAddress').textContent = Store.settings.address;
    document.getElementById('receiptStorePhone').textContent = Store.settings.phone;
    document.getElementById('receiptOrderId').textContent = sale.id;
    document.getElementById('receiptDate').textContent = new Date(sale.date).toLocaleString();
    
    const itemsHtml = sale.items.map(item => `
        <div class="receipt-item">
            <div class="receipt-item-details">
                <div class="receipt-item-name">${item.name}</div>
                <div class="receipt-item-qty">${item.quantity} x $${item.price.toFixed(2)}</div>
            </div>
            <div>$${(item.quantity * item.price).toFixed(2)}</div>
        </div>
    `).join('');
    
    document.getElementById('receiptItems').innerHTML = itemsHtml;
    document.getElementById('receiptSubtotal').textContent = '$' + sale.subtotal.toFixed(2);
    document.getElementById('receiptTax').textContent = '$' + sale.tax.toFixed(2);
    document.getElementById('receiptTotal').textContent = '$' + sale.total.toFixed(2);
    document.getElementById('receiptPaymentMethod').textContent = sale.paymentMethod.charAt(0).toUpperCase() + sale.paymentMethod.slice(1);
    document.getElementById('receiptFooter').textContent = Store.settings.receiptFooter;
    
    if (sale.paymentMethod === 'cash') {
        const received = parseFloat(document.getElementById('cashReceived').value) || sale.total;
        const change = received - sale.total;
        document.getElementById('receiptChange').textContent = '$' + change.toFixed(2);
        document.getElementById('receiptChangeLine').style.display = 'block';
    } else {
        document.getElementById('receiptChangeLine').style.display = 'none';
    }
    
    document.getElementById('receiptModal').classList.add('active');
}

function closeReceiptModal() {
    document.getElementById('receiptModal').classList.remove('active');
}

function printReceipt() {
    window.print();
}

// ==================== INVENTORY FUNCTIONS ====================
function loadInventory() {
    const tbody = document.getElementById('inventoryTableBody');
    const totalValue = Store.products.reduce((sum, p) => sum + (p.price * p.stock), 0);
    
    tbody.innerHTML = Store.products.map(product => `
        <tr>
            <td>
                <div class="product-cell">
                    <div class="product-thumb"><i class="fas fa-box"></i></div>
                    <div>
                        <div style="font-weight: 600;">${product.name}</div>
                        <div style="font-size: 0.75rem; color: var(--gray-500);">${product.description}</div>
                    </div>
                </div>
            </td>
            <td>${product.category}</td>
            <td>$${product.price.toFixed(2)}</td>
            <td>${product.stock} ${product.unit}s</td>
            <td>$${(product.price * product.stock).toFixed(2)}</td>
            <td>
                <span class="status-badge ${getStockClass(product.stock)}">
                    ${getStockLabel(product.stock)}
                </span>
            </td>
            <td>
                <button class="btn-action" onclick="editProduct(${product.id})"><i class="fas fa-edit"></i></button>
                <button class="btn-action" onclick="deleteProduct(${product.id})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
    
    document.getElementById('totalProducts').textContent = Store.products.length;
    document.getElementById('lowStockCount').textContent = Store.products.filter(p => p.stock < 20).length;
    document.getElementById('inventoryValue').textContent = '$' + totalValue.toFixed(0);
}

function getStockClass(stock) {
    if (stock === 0) return 'out-stock';
    if (stock < 20) return 'low-stock';
    return 'in-stock';
}

function getStockLabel(stock) {
    if (stock === 0) return 'Out of Stock';
    if (stock < 20) return 'Low Stock';
    return 'In Stock';
}

function openProductModal(product = null) {
    document.getElementById('productModalTitle').textContent = product ? 'Edit Product' : 'Add Product';
    document.getElementById('productName').value = product ? product.name : '';
    document.getElementById('productCategory').value = product ? product.category : 'cement';
    document.getElementById('productPrice').value = product ? product.price : '';
    document.getElementById('productStock').value = product ? product.stock : '';
    document.getElementById('productUnit').value = product ? product.unit : 'piece';
    document.getElementById('productDescription').value = product ? product.description : '';
    
    document.getElementById('productModal').classList.add('active');
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
}

function saveProduct() {
    const name = document.getElementById('productName').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const stock = parseInt(document.getElementById('productStock').value);
    
    if (!name || !price || isNaN(stock)) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    const newProduct = {
        id: Store.products.length + 1,
        name: name,
        category: document.getElementById('productCategory').value,
        price: price,
        stock: stock,
        unit: document.getElementById('productUnit').value,
        description: document.getElementById('productDescription').value
    };
    
    Store.products.push(newProduct);
    loadInventory();
    closeProductModal();
    showToast('Product saved successfully');
    updateDashboard();
}

function editProduct(id) {
    const product = Store.products.find(p => p.id === id);
    if (product) openProductModal(product);
}

function deleteProduct(id) {
    if (confirm('Delete this product?')) {
        Store.products = Store.products.filter(p => p.id !== id);
        loadInventory();
        showToast('Product deleted');
        updateDashboard();
    }
}

// ==================== SALES FUNCTIONS ====================
function loadSales() {
    const tbody = document.getElementById('salesTableBody');
    
    if (Store.sales.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem;">No sales yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = Store.sales.map(sale => `
        <tr>
            <td>${sale.id}</td>
            <td>${new Date(sale.date).toLocaleDateString()}</td>
            <td>${sale.customer}</td>
            <td>${sale.items.length} items</td>
            <td>$${sale.total.toFixed(2)}</td>
            <td>${sale.paymentMethod}</td>
            <td><span class="status-badge in-stock">Completed</span></td>
            <td>
                <button class="btn-action" onclick="viewSale('${sale.id}')"><i class="fas fa-eye"></i></button>
                <button class="btn-action" onclick="printSale('${sale.id}')"><i class="fas fa-print"></i></button>
            </td>
        </tr>
    `).join('');
    
    const totalRevenue = Store.sales.reduce((sum, s) => sum + s.total, 0);
    const totalOrders = Store.sales.length;
    const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    document.getElementById('salesTotalRevenue').textContent = '$' + totalRevenue.toFixed(2);
    document.getElementById('salesTotalOrders').textContent = totalOrders;
    document.getElementById('salesAvgOrder').textContent = '$' + avgOrder.toFixed(2);
}

function viewSale(orderId) {
    const sale = Store.sales.find(s => s.id === orderId);
    if (sale) showReceipt(sale);
}

function printSale(orderId) {
    viewSale(orderId);
    setTimeout(() => printReceipt(), 100);
}

// ==================== CUSTOMERS FUNCTIONS ====================
function loadCustomers() {
    const grid = document.getElementById('customersGrid');
    grid.innerHTML = Store.customers.map(customer => `
        <div class="customer-card">
            <div class="customer-header">
                <div class="customer-avatar">${customer.name.split(' ').map(n => n[0]).join('').substring(0, 2)}</div>
                <div class="customer-info">
                    <h4>${customer.name}</h4>
                    <p>${customer.phone}</p>
                    <p style="font-size: 0.75rem;">${customer.email}</p>
                </div>
            </div>
            <div class="customer-stats">
                <div class="customer-stat">
                    <span class="customer-stat-value">${customer.orders}</span>
                    <span class="customer-stat-label">Orders</span>
                </div>
                <div class="customer-stat">
                    <span class="customer-stat-value">$${customer.total.toLocaleString()}</span>
                    <span class="customer-stat-label">Total</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ==================== SETTINGS FUNCTIONS ====================
function loadSettings() {
    document.getElementById('storeName').value = Store.settings.storeName;
    document.getElementById('storeAddress').value = Store.settings.address;
    document.getElementById('storePhone').value = Store.settings.phone;
    document.getElementById('taxRate').value = Store.settings.taxRate;
    document.getElementById('receiptHeader').value = Store.settings.receiptHeader;
    document.getElementById('receiptFooter').value = Store.settings.receiptFooter;
    
    // Load discount codes
    const discountList = document.getElementById('discountList');
    discountList.innerHTML = Object.entries(Store.discounts).map(([code, percent]) => `
        <div class="discount-item">
            <span class="discount-code">${code}</span>
            <span class="discount-percent">${percent}% OFF</span>
        </div>
    `).join('');
}

function saveSettings() {
    Store.settings.storeName = document.getElementById('storeName').value;
    Store.settings.address = document.getElementById('storeAddress').value;
    Store.settings.phone = document.getElementById('storePhone').value;
    Store.settings.taxRate = parseFloat(document.getElementById('taxRate').value) || 8;
    Store.settings.receiptHeader = document.getElementById('receiptHeader').value;
    Store.settings.receiptFooter = document.getElementById('receiptFooter').value;
    
    showToast('Settings saved successfully');
    updateDashboard();
}

function addDiscountCode() {
    const code = document.getElementById('newDiscountCode').value.toUpperCase();
    const percent = parseInt(document.getElementById('newDiscountPercent').value);
    
    if (code && percent) {
        Store.discounts[code] = percent;
        loadSettings();
        document.getElementById('newDiscountCode').value = '';
        document.getElementById('newDiscountPercent').value = '';
        showToast('Discount code added');
    }
}

// ==================== UTILITY FUNCTIONS ====================
function updateAll() {
    updateDashboard();
    if (currentPage === 'pos') loadProducts();
    if (currentPage === 'inventory') loadInventory();
    if (currentPage === 'sales') loadSales();
    if (currentPage === 'customers') loadCustomers();
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const icon = toast.querySelector('i');
    
    toastMessage.textContent = message;
    icon.className = type === 'error' ? 'fas fa-exclamation-circle' : 'fas fa-check-circle';
    icon.style.color = type === 'error' ? 'var(--danger)' : 'var(--success)';
    
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function formatCardNumber(e) {
    let value = e.target.value.replace(/\D/g, '');
    value = value.match(/.{1,4}/g)?.join(' ') || value;
    e.target.value = value.substring(0, 19);
}

function formatExpiry(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value;
}

function generateSampleSales() {
    // Generate some sample sales for the last 7 days
    const products = Store.products.slice(0, 5);
    const paymentMethods = ['cash', 'card', 'check'];
    const customers = ['Walk-in', 'John Construction Co.', 'Smith Builders', 'ABC Renovations'];
    
    for (let i = 0; i < 20; i++) {
        const daysAgo = Math.floor(Math.random() * 7);
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);
        
        const product = products[Math.floor(Math.random() * products.length)];
        const quantity = Math.floor(Math.random() * 5) + 1;
        const subtotal = product.price * quantity;
        const tax = subtotal * 0.08;
        
        Store.sales.push({
            id: '#' + String(i + 1).padStart(4, '0'),
            date: date.toISOString(),
            items: [{
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: quantity,
                category: product.category
            }],
            subtotal: subtotal,
            tax: tax,
            discount: 0,
            total: subtotal + tax,
            paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
            customer: customers[Math.floor(Math.random() * customers.length)]
        });
    }
    
    // Sort by date
    Store.sales.sort((a, b) => new Date(b.date) - new Date(a.date));
}

function generateReport() {
    showToast('Report generated and downloaded');
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case 'd':
                e.preventDefault();
                switchPage('dashboard');
                break;
            case 'p':
                e.preventDefault();
                switchPage('pos');
                break;
            case 'Enter':
                e.preventDefault();
                if (currentPage === 'pos' && Store.cart.length > 0) openPaymentModal();
                break;
        }
    }
    
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => modal.classList.remove('active'));
    }
});