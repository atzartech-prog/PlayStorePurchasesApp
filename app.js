// --- Global State ---
let items = [];
let currentLayout = 'grid'; // 'grid' or 'list'
let categoryChartInstance = null;
let yearlyTrendChartInstance = null;

// SVG Icons for categories
const categoryIcons = {
    'Alat & Produktivitas': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    'Game': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="3"/><path d="M6 12h4m-2-2v4m7-2h.01M17 10h.01"/></svg>`,
    'Buku': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5V4.5z"/></svg>`,
    'Desain & Kreativitas': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"/><circle cx="7.5" cy="10.5" r="1" fill="currentColor"/><circle cx="11.5" cy="7.5" r="1" fill="currentColor"/><circle cx="16.5" cy="9.5" r="1" fill="currentColor"/><circle cx="15.5" cy="14.5" r="1" fill="currentColor"/><path d="M12 18C9.79086 18 8 16.2091 8 14C8 13 9 12 10 12C11 12 11 13 12 13C13 13 13 12 14 12C15 12 16 13 16 14C16 16.2091 14.2091 18 12 18Z"/></svg>`,
    'Koin & Hiburan': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
};

const categoryCSSClasses = {
    'Alat & Produktivitas': 'cat-alat',
    'Game': 'cat-game',
    'Buku': 'cat-buku',
    'Desain & Kreativitas': 'cat-desain',
    'Koin & Hiburan': 'cat-hiburan'
};

const statusClasses = {
    'Selesai': 'status-selesai',
    'Dibatalkan': 'status-dibatalkan',
    'Dana dikembalikan': 'status-refund'
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Theme setup
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    }

    // Check if purchasesData is defined
    if (typeof purchasesData !== 'undefined') {
        items = purchasesData;
    } else {
        console.error("purchasesData is not defined. Make sure data.js is loaded properly.");
        return;
    }

    // Populate Year Filter Dropdown
    populateYearsFilter();

    // Calculate & Display Global Overview Metrics (based on ALL data)
    computeOverviewMetrics();

    // Initial render & Chart Draw
    updateDashboard();

    // Event Listeners
    setupEventListeners();
});

// Helper: Format number to IDR Currency string
function formatIDR(num) {
    return 'Rp ' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + ',00';
}

// Populate years select dynamically from data
function populateYearsFilter() {
    const yearFilter = document.getElementById('yearFilter');
    const years = [...new Set(items.map(item => item.year).filter(Boolean))];
    years.sort((a, b) => b - a); // Newest first

    years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    });
}

// Compute metrics based on ALL items
function computeOverviewMetrics() {
    // Only count success ("Selesai") items towards total spending
    const successItems = items.filter(item => item.status === 'Selesai');
    const totalSpent = successItems.reduce((acc, curr) => acc + curr.price_numeric, 0);
    document.getElementById('totalSpending').textContent = formatIDR(totalSpent);

    // Total purchased items count
    document.getElementById('totalItems').textContent = items.length;

    // Find top/most active year
    const yearCounts = {};
    items.forEach(item => {
        if (item.year) {
            yearCounts[item.year] = (yearCounts[item.year] || 0) + 1;
        }
    });
    
    let activeYear = '-';
    let maxYearCount = 0;
    for (const year in yearCounts) {
        if (yearCounts[year] > maxYearCount) {
            maxYearCount = yearCounts[year];
            activeYear = year;
        }
    }
    document.getElementById('mostActiveYear').textContent = activeYear + ` (${maxYearCount} Item)`;

    // Find main/top category
    const catCounts = {};
    items.forEach(item => {
        if (item.category) {
            catCounts[item.category] = (catCounts[item.category] || 0) + 1;
        }
    });

    let topCategory = '-';
    let maxCatCount = 0;
    for (const cat in catCounts) {
        if (catCounts[cat] > maxCatCount) {
            maxCatCount = catCounts[cat];
            topCategory = cat;
        }
    }
    document.getElementById('topCategory').textContent = topCategory;
    document.getElementById('topCategoryDetails').textContent = `${maxCatCount} Item (${Math.round((maxCatCount/items.length)*100)}%)`;
}

// Main Controller to Filter, Sort, Render, and Update Charts
function updateDashboard() {
    const filteredItems = getFilteredItems();

    // Update summary labels
    document.getElementById('itemCountDisplay').textContent = filteredItems.length;
    document.getElementById('totalCountDisplay').textContent = items.length;
    document.getElementById('filteredCount').textContent = `${filteredItems.length} item`;
    
    // Calculated total price of current filter selection (only successful purchases)
    const activeFilterSpending = filteredItems
        .filter(item => item.status === 'Selesai')
        .reduce((sum, curr) => sum + curr.price_numeric, 0);
    document.getElementById('filteredPrice').textContent = formatIDR(activeFilterSpending);

    // Render items view
    renderItems(filteredItems);

    // Render / Update visual charts
    renderCharts(filteredItems);
}

// Filter and Sort implementation
function getFilteredItems() {
    const searchVal = document.getElementById('searchInput').value.toLowerCase();
    const categoryVal = document.getElementById('categoryFilter').value;
    const yearVal = document.getElementById('yearFilter').value;
    const statusVal = document.getElementById('statusFilter').value;
    const sortVal = document.getElementById('sortSelect').value;

    let result = items.filter(item => {
        // Search matches title
        const matchesSearch = item.title.toLowerCase().includes(searchVal);
        
        // Category filter
        const matchesCategory = categoryVal === 'all' || item.category === categoryVal;
        
        // Year filter
        const matchesYear = yearVal === 'all' || item.year.toString() === yearVal;
        
        // Status filter
        const matchesStatus = statusVal === 'all' || item.status === statusVal;

        return matchesSearch && matchesCategory && matchesYear && matchesStatus;
    });

    // Sorting
    if (sortVal === 'newest') {
        result.sort((a, b) => (b.year || 0) - (a.year || 0));
    } else if (sortVal === 'oldest') {
        result.sort((a, b) => (a.year || 0) - (b.year || 0));
    } else if (sortVal === 'price-desc') {
        result.sort((a, b) => b.price_numeric - a.price_numeric);
    } else if (sortVal === 'price-asc') {
        result.sort((a, b) => a.price_numeric - b.price_numeric);
    } else if (sortVal === 'alpha-asc') {
        result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
}

// Render cards or list layout based on choice
function renderItems(list) {
    const container = document.getElementById('itemsContainer');
    const noResults = document.getElementById('noResults');

    if (list.length === 0) {
        container.innerHTML = '';
        noResults.classList.remove('hidden');
        return;
    } else {
        noResults.classList.add('hidden');
    }

    if (currentLayout === 'grid') {
        container.className = 'items-grid';
        container.innerHTML = list.map(item => {
            const cssCat = categoryCSSClasses[item.category] || 'cat-alat';
            const statusClass = statusClasses[item.status] || 'status-selesai';
            const iconSvg = categoryIcons[item.category] || categoryIcons['Alat & Produktivitas'];
            
            return `
                <div class="item-card ${cssCat}">
                    <div class="card-top">
                        <div class="card-icon-box">
                            ${iconSvg}
                        </div>
                        <div class="card-meta">
                            <span class="badge-cat">${item.category}</span>
                            <span class="badge-year">${item.year || '-'}</span>
                        </div>
                    </div>
                    <div class="card-middle">
                        <h4 class="card-title" title="${item.title}">${item.title}</h4>
                    </div>
                    <div class="card-bottom">
                        <span class="card-price">${item.price}</span>
                        <span class="badge-status ${statusClass}">${item.status}</span>
                    </div>
                </div>
            `;
        }).join('');
    } else {
        // List/Table layout
        container.className = 'items-list-wrapper';
        
        let tableRows = list.map((item, idx) => {
            const iconSvg = categoryIcons[item.category] || categoryIcons['Alat & Produktivitas'];
            const statusClass = statusClasses[item.status] || 'status-selesai';
            
            return `
                <tr>
                    <td>${idx + 1}</td>
                    <td>
                        <div class="table-title-cell">
                            <span class="card-icon-box" style="width:28px; height:28px; display:inline-flex; border-radius:6px; margin-right:6px;">
                                ${iconSvg}
                            </span>
                            <span title="${item.title}">${item.title}</span>
                        </div>
                    </td>
                    <td><span class="badge-cat" style="display:inline-block">${item.category}</span></td>
                    <td><span class="badge-year">${item.year || '-'}</span></td>
                    <td style="font-weight: 700; font-family: var(--font-heading);">${item.price}</td>
                    <td><span class="badge-status ${statusClass}">${item.status}</span></td>
                </tr>
            `;
        }).join('');

        container.innerHTML = `
            <table class="items-list-table">
                <thead>
                    <tr>
                        <th style="width: 50px;">No</th>
                        <th>Judul Item</th>
                        <th>Kategori</th>
                        <th>Tahun</th>
                        <th>Harga</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
        `;
    }
}

// Chart.js Generation and Updates
function renderCharts(list) {
    const isLightTheme = document.body.classList.contains('light-theme');
    const gridColor = isLightTheme ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.05)';
    const textColor = isLightTheme ? '#475569' : '#94a3b8';
    const chartBgColor = isLightTheme ? '#ffffff' : 'rgba(255, 255, 255, 0.08)';

    // 1. Category Doughnut Chart
    const categories = ['Alat & Produktivitas', 'Game', 'Buku', 'Desain & Kreativitas', 'Koin & Hiburan'];
    const catColorHex = {
        'Alat & Produktivitas': '#3b82f6',
        'Game': '#10b981',
        'Buku': '#ec4899',
        'Desain & Kreativitas': '#a855f7',
        'Koin & Hiburan': '#f59e0b'
    };

    const catCounts = categories.map(cat => list.filter(item => item.category === cat).length);

    if (categoryChartInstance) {
        categoryChartInstance.destroy();
    }

    const ctxCat = document.getElementById('categoryChart').getContext('2d');
    const hasData = catCounts.some(c => c > 0);

    categoryChartInstance = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: hasData ? catCounts : [1],
                backgroundColor: hasData ? categories.map(c => catColorHex[c]) : ['rgba(255,255,255,0.05)'],
                borderColor: chartBgColor,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: hasData,
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const total = context.dataset.data.reduce((a,b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return ` ${context.label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '75%'
        }
    });

    // 2. Yearly Spend Bar Chart (only successful payments count)
    const successItems = list.filter(item => item.status === 'Selesai');
    const years = [...new Set(items.map(item => item.year).filter(Boolean))].sort((a,b) => a - b);
    const yearlySpend = years.map(yr => {
        return successItems
            .filter(item => item.year === yr)
            .reduce((sum, curr) => sum + curr.price_numeric, 0);
    });

    if (yearlyTrendChartInstance) {
        yearlyTrendChartInstance.destroy();
    }

    const ctxYear = document.getElementById('yearlyTrendChart').getContext('2d');
    
    yearlyTrendChartInstance = new Chart(ctxYear, {
        type: 'bar',
        data: {
            labels: years,
            datasets: [{
                label: 'Dana Dibelanjakan',
                data: yearlySpend,
                backgroundColor: isLightTheme ? 'rgba(139, 92, 246, 0.65)' : 'rgba(168, 85, 247, 0.45)',
                borderColor: isLightTheme ? '#7c3aed' : '#a855f7',
                borderWidth: 2,
                borderRadius: 8,
                hoverBackgroundColor: isLightTheme ? 'rgba(139, 92, 246, 0.85)' : 'rgba(168, 85, 247, 0.75)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return ' ' + formatIDR(context.raw);
                        }
                    }
                }
            },
            scales: {
                y: {
                    grid: {
                        color: gridColor
                    },
                    ticks: {
                        color: textColor,
                        font: {
                            family: 'Plus Jakarta Sans',
                            size: 10
                        },
                        callback: function(value) {
                            if (value >= 1000000) {
                                return 'Rp ' + (value/1000000).toFixed(1) + ' jt';
                            } else if (value >= 1000) {
                                return 'Rp ' + (value/1000) + ' rb';
                            }
                            return 'Rp ' + value;
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: textColor,
                        font: {
                            family: 'Plus Jakarta Sans',
                            size: 11,
                            weight: 'bold'
                        }
                    }
                }
            }
        }
    });
}

// Event Listeners setup
function setupEventListeners() {
    // Inputs & Selects
    document.getElementById('searchInput').addEventListener('input', updateDashboard);
    document.getElementById('categoryFilter').addEventListener('change', updateDashboard);
    document.getElementById('yearFilter').addEventListener('change', updateDashboard);
    document.getElementById('statusFilter').addEventListener('change', updateDashboard);
    document.getElementById('sortSelect').addEventListener('change', updateDashboard);

    // Reset filters
    document.getElementById('resetFilters').addEventListener('click', () => {
        document.getElementById('searchInput').value = '';
        document.getElementById('categoryFilter').value = 'all';
        document.getElementById('yearFilter').value = 'all';
        document.getElementById('statusFilter').value = 'all';
        document.getElementById('sortSelect').value = 'newest';
        updateDashboard();
    });

    // Theme toggle
    const themeToggleBtn = document.getElementById('themeToggle');
    themeToggleBtn.addEventListener('click', () => {
        const isLight = document.body.classList.toggle('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        updateDashboard();
    });

    // Layout buttons
    const layoutGridBtn = document.getElementById('layoutGrid');
    const layoutListBtn = document.getElementById('layoutList');

    layoutGridBtn.addEventListener('click', () => {
        if (currentLayout !== 'grid') {
            currentLayout = 'grid';
            layoutGridBtn.classList.add('active');
            layoutListBtn.classList.remove('active');
            updateDashboard();
        }
    });

    layoutListBtn.addEventListener('click', () => {
        if (currentLayout !== 'list') {
            currentLayout = 'list';
            layoutListBtn.classList.add('active');
            layoutGridBtn.classList.remove('active');
            updateDashboard();
        }
    });
}
