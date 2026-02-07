// app.js

// Data Storage
const Store = {
    products: [
        { id: 1, name: 'Portland Cement', category: 'cement', price: 12.99, stock: 150, unit: 'bag', description: 'High-quality Portland cement' },
        { id: 2, name: 'White Cement', category: 'cement', price: 18.50, stock: 80, unit: 'bag', description: 'Premium white cement' },
        { id: 3, name: 'Steel Rebar #4', category: 'steel', price: 8.75, stock: 200, unit: 'piece', description: '4-grade steel reinforcement bar' },
        { id: 4, name: 'Steel Rebar #6', category: 'steel', price: 15.25, stock: 150, unit: 'piece', description: '6-grade steel reinforcement bar' },
        { id: 5, name: 'Pine Lumber 2x4', category: 'wood', price: 6.99, stock: 300, unit: 'piece', description: 'Standard construction lumber' },
        { id: 6, name: 'Oak Plywood', category: 'wood', price: 45.00, stock: 50, unit: 'piece', description: '3/4 inch oak plywood sheet' },
        { id: 7, name: 'Cordless Drill', category: 'tools', price: 89.99, stock: 25, unit: 'piece', description: '20V cordless drill driver' },
        { id: 8, name: 'Circular Saw', category: 'tools', price: 129.99, stock: 15, unit: 'piece', description: '7-1/4 inch circular saw' },
        { id: 9, name: 'Interior Paint White', category: 'paint', price: 32.99, stock: 100, unit: 'gallon', description: 'Premium interior paint' },
        { id: 10, name: 'Exterior Paint', category: 'paint', price: 39.99, stock: 75, unit: 'gallon', description: 'Weather-resistant exterior paint' },
        { id: 11, name: 'Electrical Wire 12/2', category: 'electrical', price: 1.25, stock: 1000, unit: 'meter', description: '12/2 NM-B electrical wire' },
        { id: 12, name: 'Circuit Breaker', category: 'electrical', price: 15.99, stock: 60, unit: 'piece', description: '20A single pole breaker' },
        { id: 13, name: 'PVC Pipe 3/4"', category: 'plumbing', price: 4.50, stock: 200, unit: 'piece', description: '3/4 inch PVC pipe' },
        { id: 14, name: 'Copper Pipe', category: 'plumbing', price: 12.00, stock: 120, unit: 'meter', description: '1/2 inch copper tubing' }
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

// DOM Elements
const elements = {
    productsGrid: document.getElementById('productsGrid'),
    cartItems: document.getElementById('cartItems'),
    subtotal: document.getElementById('subtotal'),
    tax: document.getElementById('tax'),
    total: document.getElementById('total'),
    discountRow: document.getElementById('discountRow'),
    discountAmount: document.getElementById('discountAmount'),
    categoryBtns: document.querySelectorAll('.category-btn'),
    checkoutBtn: document.getElementById('checkoutBtn'),
    clearCartBtn: document.getElementById('clearCart'),
    paymentModal: document.getElementById('paymentModal'),
    receiptModal: document.getElementById('receiptModal'),
    productModal: document.getElementById('productModal'),
    inventoryTableBody: document.getElementById('inventoryTableBody'),
    salesTableBody: document.getElementById('salesTableBody'),
    customersGrid: document.getElementById('customersGrid'),
    navItems: document.querySelectorAll('.nav-item'),
    pages: document.querySelectorAll('.page'),
    menuToggle: document.getElementById('menuToggle'),
    sidebar: document.querySelector('.sidebar')
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    loadProducts();
    updateCart();
    loadInventory();
    loadCustomers();
    loadSales();
    updateStats();
});

function initializeApp() {
    // Set today's date for date inputs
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
}

function setupEventListeners() {
    // Category filters
    elements.categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            loadProducts();
        });
    });

    // Cart actions
    elements.clearCartBtn.addEventListener('click', clearCart);
    elements.checkoutBtn.addEventListener('click', openPaymentModal);

    // Discount
    document.getElementById('applyDiscount').addEventListener('click', applyDiscount);

    // Payment modal
    document.getElementById('closePayment').addEventListener('click', closePaymentModal);
    document.getElementById('cancelPayment').addEventListener('click', closePaymentModal);
    document.querySelectorAll('.payment-method').forEach(method => {
        method.addEventListener('click', () => selectPaymentMethod(method.dataset.method));
    });
    document.getElementById('cashReceived').addEventListener('input', calculateChange);
    document.getElementById('completePayment').addEventListener('click', completePayment);

    // Receipt
    document.getElementById('closeReceipt').addEventListener('click', closeReceiptModal);
    document.getElementById('printReceipt').addEventListener('click', printReceipt);

    // Product modal
    document.getElementById('addProductBtn').addEventListener('click', () => openProductModal());
    document.getElementById('closeProductModal').addEventListener('click', closeProductModal);
    document.getElementById('cancelProduct').addEventListener('click', closeProductModal);
    document.getElementById('saveProduct').addEventListener('click', saveProduct);
    document.getElementById('productImage').addEventListener('change', handleImageUpload);

    // Navigation
    elements.navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            switchPage(page);
            
            elements.navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Mobile menu
    elements.menuToggle.addEventListener('click', () => {
        elements.sidebar.classList.toggle('open');
    });

    // Search
    document.getElementById('globalSearch').addEventListener('input', (e) => {
        loadProducts(e.target.value);
    });

    // Settings
    document.getElementById('saveSettings').addEventListener('click', saveSettings);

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

// Product Functions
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
    
    elements.productsGrid.innerHTML = products.map(product => `
        <div class="product-card" onclick="addToCart(${product.id})" ${product.stock === 0 ? 'style="opacity:0.5;pointer-events:none"' : ''}>
            <div class="product-image">
                <i class="fas fa-box"></i>
                <span class="stock-badge ${getStockStatus(product.stock)}">${product.stock} ${product.unit}s</span>
            </div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-category">${product.category}</div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
            </div>
        </div>
    `).join('');
}

function getStockStatus(stock) {
    if (stock === 0) return 'out';
    if (stock < 20) return 'low';
    return '';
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
            unit: product.unit
        });
        showToast('Added to cart');
    }
    
    updateCart();
}

function updateCart() {
    if (Store.cart.length === 0) {
        elements.cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-cart-plus"></i>
                <p>Cart is empty</p>
                <span>Add products to get started</span>
            </div>
        `;
        elements.checkoutBtn.disabled = true;
    } else {
        elements.cartItems.innerHTML = Store.cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <i class="fas fa-box"></i>
                </div>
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
                <button class="btn-remove" onclick="removeFromCart(${index})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
        elements.checkoutBtn.disabled = false;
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
    
    elements.subtotal.textContent = `$${subtotal.toFixed(2)}`;
    elements.tax.textContent = `$${tax.toFixed(2)}`;
    elements.total.textContent = `$${total.toFixed(2)}`;
    
    if (currentDiscount > 0) {
        elements.discountRow.classList.remove('hidden');
        elements.discountAmount.textContent = `-$${discount.toFixed(2)}`;
    } else {
        elements.discountRow.classList.add('hidden');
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

// Payment Functions
function openPaymentModal() {
    if (Store.cart.length === 0) return;
    
    const totals = calculateTotals();
    document.getElementById('paymentAmount').textContent = `$${totals.total.toFixed(2)}`;
    elements.paymentModal.classList.add('active');
    
    // Reset payment form
    document.getElementById('cashReceived').value = '';
    document.getElementById('changeAmount').textContent = '$0.00';
    selectPaymentMethod('cash');
}

function closePaymentModal() {
    elements.paymentModal.classList.remove('active');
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
        changeAmount.textContent = `$${change.toFixed(2)}`;
        changeDisplay.style.background = 'var(--success)';
    } else {
        changeAmount.textContent = `-$${Math.abs(change).toFixed(2)}`;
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
    
    // Create sale record
    const sale = {
        id: generateOrderId(),
        date: new Date().toISOString(),
        items: [...Store.cart],
        subtotal: totals.subtotal,
        tax: totals.tax,
        discount: totals.discount,
        total: totals.total,
        paymentMethod: currentPaymentMethod,
        customerId: document.getElementById('customerSelect').value || null,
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
    if (sale.customerId) {
        const customer = Store.customers.find(c => c.id === parseInt(sale.customerId));
        if (customer) {
            customer.orders++;
            customer.total += totals.total;
        }
    }
    
    // Show receipt
    showReceipt(sale);
    
    // Clear cart
    Store.cart = [];
    currentDiscount = 0;
    updateCart();
    closePaymentModal();
    loadProducts();
    loadInventory();
    loadSales();
    updateStats();
    
    showToast('Payment completed successfully');
}

function generateOrderId() {
    return '#' + String(Store.sales.length + 1).padStart(4, '0');
}

// Receipt Functions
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
    document.getElementById('receiptSubtotal').textContent = `$${sale.subtotal.toFixed(2)}`;
    document.getElementById('receiptTax').textContent = `$${sale.tax.toFixed(2)}`;
    document.getElementById('receiptTotal').textContent = `$${sale.total.toFixed(2)}`;
    document.getElementById('receiptPaymentMethod').textContent = sale.paymentMethod.charAt(0).toUpperCase() + sale.paymentMethod.slice(1);
    document.getElementById('receiptFooter').textContent = Store.settings.receiptFooter;
    
    if (sale.paymentMethod === 'cash') {
        const received = parseFloat(document.getElementById('cashReceived').value) || sale.total;
        const change = received - sale.total;
        document.getElementById('receiptChange').textContent = `$${change.toFixed(2)}`;
        document.getElementById('receiptChangeLine').style.display = 'block';
    } else {
        document.getElementById('receiptChangeLine').style.display = 'none';
    }
    
    elements.receiptModal.classList.add('active');
}

function closeReceiptModal() {
    elements.receiptModal.classList.remove('active');
}

function printReceipt() {
    window.print();
}

// Inventory Functions
function loadInventory() {
    const tbody = elements.inventoryTableBody;
    tbody.innerHTML = Store.products.map(product => `
        <tr>
            <td>
                <div class="product-cell">
                    <div class="product-thumb">
                        <i class="fas fa-box"></i>
                    </div>
                    <div>
                        <div style="font-weight: 600;">${product.name}</div>
                        <div style="font-size: 0.75rem; color: var(--gray-500);">${product.description}</div>
                    </div>
                </div>
            </td>
            <td>${product.category}</td>
            <td>$${product.price.toFixed(2)}</td>
            <td>${product.stock} ${product.unit}s</td>
            <td>
                <span class="status-badge ${getStockClass(product.stock)}">
                    ${getStockLabel(product.stock)}
                </span>
            </td>
            <td>
                <button class="btn-action" onclick="editProduct(${product.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-action" onclick="deleteProduct(${product.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
    
    document.getElementById('totalProducts').textContent = Store.products.length;
    document.getElementById('lowStock').textContent = Store.products.filter(p => p.stock < 20).length;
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
    
    elements.productModal.classList.add('active');
}

function closeProductModal() {
    elements.productModal.classList.remove('active');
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
    loadProducts();
    loadInventory();
    closeProductModal();
    showToast('Product saved successfully');
}

function editProduct(id) {
    const product = Store.products.find(p => p.id === id);
    if (product) {
        openProductModal(product);
    }
}

function deleteProduct(id) {
    if (confirm('Delete this product?')) {
        Store.products = Store.products.filter(p => p.id !== id);
        loadInventory();
        showToast('Product deleted');
    }
}

function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById('imagePreview');
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            preview.classList.add('has-image');
        };
        reader.readAsDataURL(file);
    }
}

// Sales Functions
function loadSales() {
    const tbody = elements.salesTableBody;
    if (Store.sales.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem;">No sales yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = Store.sales.map(sale => {
        const customer = sale.customerId ? 
            Store.customers.find(c => c.id === parseInt(sale.customerId)) : null;
        return `
            <tr>
                <td>${sale.id}</td>
                <td>${new Date(sale.date).toLocaleDateString()}</td>
                <td>${customer ? customer.name : 'Walk-in'}</td>
                <td>${sale.items.length} items</td>
                <td>$${sale.total.toFixed(2)}</td>
                <td>${sale.paymentMethod}</td>
                <td><span class="status-badge in-stock">Completed</span></td>
                <td>
                    <button class="btn-action" onclick="viewSale('${sale.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action" onclick="printSale('${sale.id}')">
                        <i class="fas fa-print"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
    
    updateSalesStats();
}

function updateSalesStats() {
    const totalRevenue = Store.sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalOrders = Store.sales.length;
    const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('avgOrder').textContent = `$${avgOrder.toFixed(2)}`;
}

function viewSale(orderId) {
    const sale = Store.sales.find(s => s.id === orderId);
    if (sale) {
        showReceipt(sale);
    }
}

function printSale(orderId) {
    viewSale(orderId);
    setTimeout(() => printReceipt(), 100);
}

// Customer Functions
function loadCustomers() {
    elements.customersGrid.innerHTML = Store.customers.map(customer => `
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

// Navigation
function switchPage(page) {
    elements.pages.forEach(p => p.classList.remove('active'));
    document.getElementById(page + 'Page').classList.add('active');
    
    const titles = {
        pos: 'Point of Sale',
        inventory: 'Inventory Management',
        sales: 'Sales History',
        customers: 'Customers',
        settings: 'Settings'
    };
    
    document.getElementById('pageTitle').textContent = titles[page];
    
    if (window.innerWidth <= 768) {
        elements.sidebar.classList.remove('open');
    }
}

// Settings
function saveSettings() {
    Store.settings.storeName = document.getElementById('storeName').value;
    Store.settings.address = document.getElementById('storeAddress').value;
    Store.settings.phone = document.getElementById('storePhone').value;
    Store.settings.taxRate = parseFloat(document.getElementById('taxRate').value) || 8;
    Store.settings.receiptHeader = document.getElementById('receiptHeader').value;
    Store.settings.receiptFooter = document.getElementById('receiptFooter').value;
    
    showToast('Settings saved successfully');
}

// Utilities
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

function updateStats() {
    // Update any global stats
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case 'Enter':
                e.preventDefault();
                if (Store.cart.length > 0) openPaymentModal();
                break;
            case 'Delete':
                e.preventDefault();
                clearCart();
                break;
            case 'f':
                e.preventDefault();
                document.getElementById('globalSearch').focus();
                break;
        }
    }
    
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});