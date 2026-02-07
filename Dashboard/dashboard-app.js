// dashboard-app.js

// Sample Data for Dashboard
const DashboardData = {
    sales: [],
    dateRange: 'today',
    
    // Generate sample sales data
    generateSampleData() {
        const categories = ['cement', 'steel', 'wood', 'tools', 'paint', 'electrical', 'plumbing'];
        const products = [
            { name: 'Portland Cement', category: 'cement', price: 12.99 },
            { name: 'Steel Rebar #4', category: 'steel', price: 8.75 },
            { name: 'Pine Lumber 2x4', category: 'wood', price: 6.99 },
            { name: 'Cordless Drill', category: 'tools', price: 89.99 },
            { name: 'Interior Paint', category: 'paint', price: 32.99 },
            { name: 'Electrical Wire', category: 'electrical', price: 1.25 },
            { name: 'PVC Pipe', category: 'plumbing', price: 4.50 }
        ];
        
        // Generate last 30 days of sales
        for (let i = 0; i < 30; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            
            const dailySales = Math.floor(Math.random() * 15) + 5; // 5-20 sales per day
            
            for (let j = 0; j < dailySales; j++) {
                const product = products[Math.floor(Math.random() * products.length)];
                const quantity = Math.floor(Math.random() * 10) + 1;
                const paymentMethods = ['cash', 'card', 'check'];
                
                this.sales.push({
                    id: `ORD${String(this.sales.length + 1).padStart(4, '0')}`,
                    date: date,
                    product: product.name,
                    category: product.category,
                    quantity: quantity,
                    unitPrice: product.price,
                    total: product.price * quantity,
                    paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
                    customer: Math.random() > 0.3 ? `Customer ${Math.floor(Math.random() * 50) + 1}` : 'Walk-in',
                    hour: Math.floor(Math.random() * 12) + 8 // 8 AM to 8 PM
                });
            }
        }
        
        // Sort by date descending
        this.sales.sort((a, b) => b.date - a.date);
    },
    
    // Filter sales by date range
    getFilteredSales() {
        const now = new Date();
        const filtered = this.sales.filter(sale => {
            const saleDate = new Date(sale.date);
            switch(this.dateRange) {
                case 'today':
                    return saleDate.toDateString() === now.toDateString();
                case 'week':
                    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
                    return saleDate >= weekAgo;
                case 'month':
                    return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
                case 'year':
                    return saleDate.getFullYear() === now.getFullYear();
                default:
                    return true;
            }
        });
        return filtered;
    },
    
    // Calculate metrics
    getMetrics() {
        const sales = this.getFilteredSales();
        const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
        const totalOrders = sales.length;
        const uniqueCustomers = new Set(sales.map(s => s.customer)).size;
        
        // Calculate previous period for comparison
        const prevSales = this.getPreviousPeriodSales();
        const prevRevenue = prevSales.reduce((sum, s) => sum + s.total, 0);
        const revenueChange = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue * 100).toFixed(1) : 0;
        
        return {
            totalRevenue,
            totalOrders,
            newCustomers: uniqueCustomers,
            revenueChange,
            avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
            itemsPerOrder: totalOrders > 0 ? sales.reduce((sum, s) => sum + s.quantity, 0) / totalOrders : 0
        };
    },
    
    getPreviousPeriodSales() {
        // Simplified previous period calculation
        return this.sales.slice(0, Math.floor(this.sales.length * 0.3));
    },
    
    // Get sales by category
    getSalesByCategory() {
        const sales = this.getFilteredSales();
        const categoryMap = {};
        
        sales.forEach(sale => {
            categoryMap[sale.category] = (categoryMap[sale.category] || 0) + sale.total;
        });
        
        return Object.entries(categoryMap).map(([category, amount]) => ({
            category,
            amount,
            count: sales.filter(s => s.category === category).reduce((sum, s) => sum + s.quantity, 0)
        }));
    },
    
    // Get hourly distribution for heatmap
    getHourlyDistribution() {
        const sales = this.getFilteredSales();
        const hours = {};
        
        for (let i = 8; i <= 20; i++) {
            hours[i] = 0;
        }
        
        sales.forEach(sale => {
            hours[sale.hour] = (hours[sale.hour] || 0) + sale.total;
        });
        
        return hours;
    },
    
    // Get top products
    getTopProducts() {
        const sales = this.getFilteredSales();
        const productMap = {};
        
        sales.forEach(sale => {
            if (!productMap[sale.product]) {
                productMap[sale.product] = {
                    name: sale.product,
                    category: sale.category,
                    revenue: 0,
                    units: 0
                };
            }
            productMap[sale.product].revenue += sale.total;
            productMap[sale.product].units += sale.quantity;
        });
        
        return Object.values(productMap)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);
    },
    
    // Get payment method distribution
    getPaymentDistribution() {
        const sales = this.getFilteredSales();
        const methods = {};
        
        sales.forEach(sale => {
            methods[sale.paymentMethod] = (methods[sale.paymentMethod] || 0) + 1;
        });
        
        return methods;
    }
};

// Chart instances
let salesChart, categoryChart, paymentChart;

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    DashboardData.generateSampleData();
    initializeCharts();
    updateDashboard();
    setupEventListeners();
    startRealTimeUpdates();
});

function setupEventListeners() {
    // Date range buttons
    document.querySelectorAll('.btn-date').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-date').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            DashboardData.dateRange = btn.dataset.range;
            updateDashboard();
        });
    });
    
    // Chart toggle
    document.querySelectorAll('.btn-chart-action').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-chart-action').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateSalesChart(btn.dataset.chart);
        });
    });
    
    // Mobile menu
    document.getElementById('menuToggle').addEventListener('click', () => {
        document.querySelector('.sidebar').classList.toggle('open');
    });
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            if (page !== 'dashboard') {
                showToast(`Navigating to ${page}...`);
                // In real app, this would navigate to other pages
            }
        });
    });
}

function initializeCharts() {
    // Sales Line Chart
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
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1e293b',
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: (context) => `Revenue: $${context.parsed.y.toFixed(2)}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#f3f4f6' },
                    ticks: {
                        callback: (value) => '$' + value.toFixed(0)
                    }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
    
    // Category Doughnut Chart
    const categoryCtx = document.getElementById('categoryChart').getContext('2d');
    categoryChart = new Chart(categoryCtx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    '#f97316', '#22c55e', '#3b82f6', 
                    '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const label = context.label || '';
                            const value = '$' + context.parsed.toFixed(2);
                            return `${label}: ${value}`;
                        }
                    }
                }
            }
        }
    });
    
    // Payment Methods Bar Chart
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
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#f3f4f6' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}

function updateDashboard() {
    updateKPIs();
    updateSalesChart('revenue');
    updateCategoryChart();
    updateTopProducts();
    updateRecentTransactions();
    updateInventoryStatus();
    updatePaymentChart();
    updateHeatmap();
    updateQuickStats();
    updateActivityTimeline();
}

function updateKPIs() {
    const metrics = DashboardData.getMetrics();
    
    animateValue('totalRevenue', metrics.totalRevenue, '$');
    animateValue('totalOrders', metrics.totalOrders, '');
    animateValue('newCustomers', metrics.newCustomers, '');
    
    // Low stock items (simulated)
    const lowStock = Math.floor(Math.random() * 5) + 1;
    animateValue('lowStockItems', lowStock, '');
    
    // Update change indicators
    const revenueChangeEl = document.querySelector('.kpi-card.primary .kpi-change');
    revenueChangeEl.innerHTML = `
        <i class="fas fa-arrow-${metrics.revenueChange >= 0 ? 'up' : 'down'}"></i>
        ${Math.abs(metrics.revenueChange)}% vs last period
    `;
    revenueChangeEl.className = `kpi-change ${metrics.revenueChange >= 0 ? 'positive' : 'negative'}`;
}

function animateValue(elementId, value, prefix = '') {
    const element = document.getElementById(elementId);
    const start = 0;
    const duration = 1000;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const current = start + (value - start) * easeProgress;
        
        if (prefix === '$') {
            element.textContent = prefix + current.toFixed(2);
        } else {
            element.textContent = Math.floor(current);
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

function updateSalesChart(type) {
    const sales = DashboardData.getFilteredSales();
    
    // Group by date
    const dateMap = {};
    sales.forEach(sale => {
        const dateKey = sale.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (!dateMap[dateKey]) {
            dateMap[dateKey] = { revenue: 0, orders: 0 };
        }
        dateMap[dateKey].revenue += sale.total;
        dateMap[dateKey].orders += 1;
    });
    
    const labels = Object.keys(dateMap).reverse();
    const data = labels.map(date => type === 'revenue' ? dateMap[date].revenue : dateMap[date].orders);
    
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
    const categories = DashboardData.getSalesByCategory();
    
    categoryChart.data.labels = categories.map(c => c.category.charAt(0).toUpperCase() + c.category.slice(1));
    categoryChart.data.datasets[0].data = categories.map(c => c.amount);
    categoryChart.update();
    
    // Update custom legend
    const legendContainer = document.getElementById('categoryLegend');
    const colors = ['#f97316', '#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    
    legendContainer.innerHTML = categories.map((cat, index) => `
        <div class="legend-item">
            <div class="legend-color" style="background: ${colors[index % colors.length]}"></div>
            <span>${cat.category.charAt(0).toUpperCase() + cat.category.slice(1)} (${cat.count})</span>
        </div>
    `).join('');
}

function updateTopProducts() {
    const products = DashboardData.getTopProducts();
    const container = document.getElementById('topProductsList');
    
    container.innerHTML = products.map((product, index) => `
        <div class="top-product-item">
            <div class="top-product-rank ${index < 3 ? 'top' : ''}">${index + 1}</div>
            <div class="top-product-image">
                <i class="fas fa-box"></i>
            </div>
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
    const sales = DashboardData.getFilteredSales().slice(0, 5);
    const container = document.getElementById('recentTransactions');
    
    container.innerHTML = sales.map(sale => `
        <div class="transaction-item ${sale.paymentMethod === 'check' ? 'pending' : 'success'}">
            <div class="transaction-icon">
                <i class="fas ${sale.paymentMethod === 'cash' ? 'fa-money-bill-wave' : sale.paymentMethod === 'card' ? 'fa-credit-card' : 'fa-money-check'}"></i>
            </div>
            <div class="transaction-info">
                <div class="transaction-id">${sale.id}</div>
                <div class="transaction-customer">${sale.customer}</div>
            </div>
            <div class="transaction-amount">
                <span class="transaction-total">$${sale.total.toFixed(2)}</span>
                <span class="transaction-time">${sale.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
            </div>
        </div>
    `).join('');
}

function updateInventoryStatus() {
    // Simulated inventory data
    const inventory = [
        { name: 'Steel Rebar #4', stock: 5, maxStock: 200, status: 'critical' },
        { name: 'Portland Cement', stock: 45, maxStock: 150, status: 'warning' },
        { name: 'Pine Lumber 2x4', stock: 180, maxStock: 300, status: 'good' }
    ];
    
    const container = document.getElementById('inventoryStatus');
    container.innerHTML = inventory.map(item => `
        <div class="inventory-item ${item.status}">
            <div class="inventory-icon">
                <i class="fas fa-box"></i>
            </div>
            <div class="inventory-details">
                <div class="inventory-name">
                    ${item.name}
                    <span>${Math.round((item.stock / item.maxStock) * 100)}%</span>
                </div>
                <div class="inventory-stock">${item.stock} / ${item.maxStock} units</div>
                <div class="inventory-bar">
                    <div class="inventory-progress"></div>
                </div>
            </div>
        </div>
    `).join('');
}

function updatePaymentChart() {
    const distribution = DashboardData.getPaymentDistribution();
    
    paymentChart.data.datasets[0].data = [
        distribution.cash || 0,
        distribution.card || 0,
        distribution.check || 0
    ];
    paymentChart.update();
}

function updateHeatmap() {
    const hours = DashboardData.getHourlyDistribution();
    const container = document.getElementById('salesHeatmap');
    const maxValue = Math.max(...Object.values(hours));
    
    let html = '';
    for (let hour = 8; hour <= 20; hour++) {
        const value = hours[hour] || 0;
        const intensity = maxValue > 0 ? value / maxValue : 0;
        const opacity = 0.2 + (intensity * 0.8);
        
        html += `
            <div class="heatmap-cell" 
                 style="background: rgba(59, 130, 246, ${opacity})"
                 data-value="$${value.toFixed(0)}">
                ${hour % 12 || 12}${hour < 12 ? 'AM' : 'PM'}
            </div>
        `;
    }
    
    html += `
        <div class="heatmap-legend" style="grid-column: 1 / -1;">
            <span>Low</span>
            <div class="heatmap-gradient"></div>
            <span>High</span>
        </div>
    `;
    
    container.innerHTML = html;
}

function updateQuickStats() {
    const metrics = DashboardData.getMetrics();
    
    document.getElementById('avgOrderValue').textContent = '$' + metrics.avgOrderValue.toFixed(2);
    document.getElementById('itemsPerOrder').textContent = metrics.itemsPerOrder.toFixed(1);
}

function updateActivityTimeline() {
    const activities = [
        { user: 'John Admin', action: 'completed sale', target: 'Order #1042', amount: 234.50, time: '5 minutes ago' },
        { user: 'System', action: 'detected low stock', target: 'Steel Rebar #4', amount: null, time: '1 hour ago' },
        { user: 'Sarah Manager', action: 'added new product', target: 'Oak Plywood Premium', amount: null, time: '3 hours ago' },
        { user: 'Mike Cashier', action: 'processed refund', target: 'Order #1038', amount: -45.00, time: '5 hours ago' }
    ];
    
    const container = document.getElementById('activityTimeline');
    container.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-content">
                <div class="activity-header">
                    <span class="activity-user">${activity.user}</span>
                    <span class="activity-time">${activity.time}</span>
                </div>
                <div class="activity-text">
                    ${activity.action} <strong>${activity.target}</strong>
                    ${activity.amount ? `<span class="activity-amount">${activity.amount > 0 ? '+' : ''}$${Math.abs(activity.amount).toFixed(2)}</span>` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

function startRealTimeUpdates() {
    // Simulate real-time updates every 30 seconds
    setInterval(() => {
        // Randomly add a new sale
        if (Math.random() > 0.7) {
            const categories = ['cement', 'steel', 'wood', 'tools', 'paint'];
            const products = {
                cement: { name: 'Portland Cement', price: 12.99 },
                steel: { name: 'Steel Rebar', price: 8.75 },
                wood: { name: 'Pine Lumber', price: 6.99 },
                tools: { name: 'Power Drill', price: 89.99 },
                paint: { name: 'Interior Paint', price: 32.99 }
            };
            
            const category = categories[Math.floor(Math.random() * categories.length)];
            const product = products[category];
            
            const newSale = {
                id: `ORD${String(DashboardData.sales.length + 1).padStart(4, '0')}`,
                date: new Date(),
                product: product.name,
                category: category,
                quantity: Math.floor(Math.random() * 5) + 1,
                unitPrice: product.price,
                total: product.price * (Math.floor(Math.random() * 5) + 1),
                paymentMethod: ['cash', 'card'][Math.floor(Math.random() * 2)],
                customer: 'Walk-in',
                hour: new Date().getHours()
            };
            
            DashboardData.sales.unshift(newSale);
            
            // Update dashboard if today is selected
            if (DashboardData.dateRange === 'today') {
                updateDashboard();
                showToast('New sale recorded: ' + newSale.id);
            }
        }
    }, 30000);
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Handle window resize for charts
window.addEventListener('resize', () => {
    if (salesChart) salesChart.resize();
    if (categoryChart) categoryChart.resize();
    if (paymentChart) paymentChart.resize();
});

document.addEventListener('DOMContentLoaded', () => {
    updateDashboardStats();
});

function updateDashboardStats() {
    const sales = JSON.parse(localStorage.getItem('salesHistory')) || [];
    
    // Calculate Total Revenue
    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);
    
    // Update the HTML elements
    document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
    document.getElementById('totalOrders').textContent = sales.length;
    
    // Update Recent Transactions list
    const transactionList = document.getElementById('recentTransactions');
    if (transactionList) {
        transactionList.innerHTML = sales.slice(-5).map(sale => `
            <div class="transaction-item">
                <span>Order #${sale.id.toString().slice(-4)}</span>
                <strong>$${sale.total}</strong>
            </div>
        `).join('');
    }
}
function completeTransaction(orderData) {
    // 1. Get existing sales or start empty array
    const salesHistory = JSON.parse(localStorage.getItem('salesHistory')) || [];
    
    // 2. Add the new order
    salesHistory.push({
        id: Date.now(),
        date: new Date().toISOString(),
        total: orderData.total,
        items: orderData.itemCount,
        customer: orderData.customer || 'Walk-in'
    });
    
    // 3. Save back to localStorage
    localStorage.setItem('salesHistory', JSON.stringify(salesHistory));
    
    alert("Payment Successful!");
}