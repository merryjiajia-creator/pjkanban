// 全局变量
let dashboardData = [];
let filteredData = [];
let detailFilteredData = []; // 详细列表的独立筛选数据
let currentPage = 1;
let itemsPerPage = 10;
let charts = {};
let currentDateFilter = 'today'; // 'today', 'custom'
let globalDateRange = { start: null, end: null }; // 全局时间筛选范围

// 获取今天的日期字符串
function getTodayString() {
    const today = new Date();
    const month = today.getMonth() + 1;
    const day = today.getDate();
    return `${month}月${day}日`;
}

// 格式化日期显示
function formatDateDisplay(dateStr) {
    const date = new Date(dateStr.replace(/\//g, '-'));
    return date.toLocaleDateString('zh-CN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        weekday: 'long'
    });
}

// 规范化Excel日期为 `YYYY年M月D日`
function normalizeDate(value) {
    try {
        if (!value) return '';
        if (typeof value === 'string' && /年.*月.*日/.test(value)) {
            return value; // 已是中文日期
        }
        let d;
        if (typeof value === 'number') {
            // Excel序列号转Date（以1900为起点）
            d = new Date(Math.round((value - 25569) * 86400 * 1000));
        } else if (Object.prototype.toString.call(value) === '[object Date]') {
            d = value;
        } else if (typeof value === 'string') {
            // 尝试解析常见字符串日期
            const tryDate = new Date(value.replace(/\./g, '-').replace(/\//g, '-'));
            if (!isNaN(tryDate.getTime())) {
                d = tryDate;
            } else {
                return value; // 无法解析则原样返回
            }
        } else {
            return '';
        }
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const day = d.getDate();
        return `${y}年${m}月${day}日`;
    } catch (_) {
        return typeof value === 'string' ? value : '';
    }
}

// 真实数据源 - 基于用户提供的数据格式
const sampleData = [
    {
        date: "2025年10月11日",
        productCode: "6937962140",
        productName: "测试1",
        brand: "康师傅",
        specification: "袋装",
        supplier: "美宜佳",
        channel: "京东",
        province: "北京",
        city: "北京",
        isNewProduct: "是",
        isValid: "否",
        storeCode: "123456",
        channelGuidePrice: 32,
        arrivalPrice: 33,
        isPriceBreak: "否",
        monitoringStage: "活动订单数据提取"
    },
    {
        date: "2025年10月11日",
        productCode: "6937962040",
        productName: "测试2",
        brand: "玛氏",
        specification: "盒装",
        supplier: "大润发",
        channel: "微了么",
        province: "广东省",
        city: "广州",
        isNewProduct: "否",
        isValid: "是",
        storeCode: "235321",
        channelGuidePrice: 20,
        arrivalPrice: 21,
        isPriceBreak: "否",
        monitoringStage: "人工架构抽查"
    },
    {
        date: "2025年10月11日",
        productCode: "6937862140",
        productName: "测试3",
        brand: "伊利",
        specification: "袋装",
        supplier: "沃尔玛",
        channel: "美团",
        province: "湖北省",
        city: "武汉",
        isNewProduct: "否",
        isValid: "是",
        storeCode: "567894",
        channelGuidePrice: 22,
        arrivalPrice: 21,
        isPriceBreak: "是",
        monitoringStage: "活动订单数据提取"
    },
    {
        date: "2025年10月11日",
        productCode: "6917962140",
        productName: "测试4",
        brand: "康师傅",
        specification: "盒装",
        supplier: "大润发",
        channel: "淘宝",
        province: "湖南省",
        city: "长沙",
        isNewProduct: "否",
        isValid: "是",
        storeCode: "531346",
        channelGuidePrice: 12,
        arrivalPrice: 11,
        isPriceBreak: "是",
        monitoringStage: "人工架构抽查"
    },
    {
        date: "2025年10月12日",
        productCode: "6937962040",
        productName: "测试2",
        brand: "玛氏",
        specification: "盒装",
        supplier: "微了么",
        channel: "广东省",
        province: "广东省",
        city: "广州",
        isNewProduct: "否",
        isValid: "是",
        storeCode: "235321",
        channelGuidePrice: 20,
        arrivalPrice: 21,
        isPriceBreak: "否",
        monitoringStage: "人工架构抽查"
    },
    {
        date: "2025年10月13日",
        productCode: "6937862140",
        productName: "测试3",
        brand: "伊利",
        specification: "袋装",
        supplier: "沃尔玛",
        channel: "美团",
        province: "湖北省",
        city: "武汉",
        isNewProduct: "否",
        isValid: "是",
        storeCode: "567894",
        channelGuidePrice: 22,
        arrivalPrice: 21,
        isPriceBreak: "是",
        monitoringStage: "活动订单数据提取"
    },
    {
        date: "2025年10月14日",
        productCode: "6917962140",
        productName: "测试4",
        brand: "康师傅",
        specification: "盒装",
        supplier: "大润发",
        channel: "淘宝",
        province: "湖南省",
        city: "长沙",
        isNewProduct: "否",
        isValid: "是",
        storeCode: "531346",
        channelGuidePrice: 12,
        arrivalPrice: 11,
        isPriceBreak: "是",
        monitoringStage: "人工架构抽查"
    },
    {
        date: "2025年10月15日",
        productCode: "6937862140",
        productName: "测试3",
        brand: "伊利",
        specification: "袋装",
        supplier: "沃尔玛",
        channel: "美团",
        province: "湖北省",
        city: "武汉",
        isNewProduct: "否",
        isValid: "是",
        storeCode: "567894",
        channelGuidePrice: 22,
        arrivalPrice: 21,
        isPriceBreak: "是",
        monitoringStage: "活动订单数据提取"
    }
];

// 初始化看板
document.addEventListener('DOMContentLoaded', function() {
    initDashboard();
});

// 初始化函数
function initDashboard() {
    setupEventListeners();
    // 优先尝试加载本地 Excel 数据，失败则使用示例数据
    loadLocalExcel().then((success) => {
        if (!success) {
            loadSampleData();
        }
        // 设置默认日期为今天
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('startDate').value = today;
        document.getElementById('endDate').value = today;
        document.getElementById('detailStartDate').value = today;
        document.getElementById('detailEndDate').value = today;
        
        // 默认显示今天数据
        filterGlobalDataByToday();
        filterDetailDataByToday();
    });
}

// 自动加载本地 Excel 文件
async function loadLocalExcel() {
    try {
        const resp = await fetch('破价产品清单.xlsx');
        if (!resp.ok) throw new Error('Excel not found');
        const arr = await resp.arrayBuffer();
        const data = new Uint8Array(arr);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        processExcelData(jsonData);
        return true;
    } catch (e) {
        console.warn('自动加载Excel失败：', e.message);
        return false;
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 全局时间筛选
    document.getElementById('filterBtn').addEventListener('click', filterGlobalDataByDateRange);
    document.getElementById('todayBtn').addEventListener('click', filterGlobalDataByToday);
    
    // 详细列表时间筛选
    document.getElementById('detailFilterBtn').addEventListener('click', filterDetailDataByDateRange);
    document.getElementById('detailTodayBtn').addEventListener('click', filterDetailDataByToday);
    
    // 其他事件监听器
    document.getElementById('refreshBtn').addEventListener('click', refreshData);
    document.getElementById('exportBtn').addEventListener('click', exportData);
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    document.getElementById('prevPage').addEventListener('click', () => changePage(currentPage - 1));
    document.getElementById('nextPage').addEventListener('click', () => changePage(currentPage + 1));
    
    // 新增：头部上传按钮打开上传模态框
    document.getElementById('uploadBtn').addEventListener('click', () => {
        document.getElementById('uploadModal').style.display = 'block';
    });
    
    // 文件上传相关
    document.getElementById('selectFileBtn').addEventListener('click', () => {
        document.getElementById('fileInput').click();
    });
    document.getElementById('fileInput').addEventListener('change', handleFileUpload);
    document.getElementById('closeModal').addEventListener('click', () => {
        document.getElementById('uploadModal').style.display = 'none';
    });
    
    // 产品详情弹窗关闭
    document.getElementById('closeDetailBtn').addEventListener('click', closeProductDetailPanel);
    
    // 趋势图时间周期选择
    document.getElementById('trendPeriod').addEventListener('change', updatePriceBreakTrendChart);
}

// 加载示例数据
function loadSampleData() {
    dashboardData = [...sampleData];
    updateDashboard();
}

// 处理文件上传
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet);
            
            processExcelData(jsonData);
            document.getElementById('uploadModal').style.display = 'none';
        } catch (error) {
            alert('文件解析失败，请确保上传的是有效的Excel文件');
        }
    };
    reader.readAsArrayBuffer(file);
}

// 处理Excel数据
function processExcelData(jsonData) {
    dashboardData = jsonData.map(row => ({
        date: normalizeDate(row['日期'] || ''),
        productCode: row['产品69码'] || '',
        productName: row['产品名称'] || '',
        brand: row['品牌'] || '',
        specification: row['规格'] || '',
        supplier: row['零售商'] || '',
        channel: row['渠道'] || '',
        province: row['省份'] || '',
        city: row['城市'] || '',
        isNewProduct: row['是否新品'] || '',
        isValid: row['是否有效'] || '',
        storeCode: row['到店内码'] || '',
        channelGuidePrice: parseFloat(row['渠道指导价']) || 0,
        arrivalPrice: parseFloat(row['到手价']) || 0,
        isPriceBreak: row['是否破价'] || '',
        monitoringStage: row['监测手段'] || ''
    }));
    
    updateDashboard();
}

// 更新看板
function updateDashboard() {
    updateStatistics();
    updateCharts();
    updateProductSummary();
    updateTable();
}

// 更新统计数据
function updateStatistics() {
    const priceBreakProducts = filteredData.filter(item => item.isPriceBreak === '是');
    const suppliers = [...new Set(filteredData.map(item => item.supplier))];
    const channels = [...new Set(filteredData.map(item => item.channel))];
    
    document.getElementById('totalLoss').textContent = priceBreakProducts.length;
    document.getElementById('totalSuppliers').textContent = suppliers.length;
    document.getElementById('totalChannels').textContent = channels.length;
}

// 更新图表
function updateCharts() {
    updatePriceBreakTrendChart();
    updateChannelAnalysisChart();
    updateProductRankingChart();
}

// 更新破价趋势图
function updatePriceBreakTrendChart() {
    const ctx = document.getElementById('priceBreakTrendChart').getContext('2d');
    const period = parseInt(document.getElementById('trendPeriod').value);
    
    // 按日期分组统计破价产品数量
    const dateStats = {};
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - period);
    
    // 初始化日期范围
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dateStr = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
        dateStats[dateStr] = 0;
    }
    
    // 统计每日破价产品数量
    filteredData.forEach(item => {
        if (item.isPriceBreak === '是' && dateStats.hasOwnProperty(item.date)) {
            dateStats[item.date]++;
        }
    });
    
    const labels = Object.keys(dateStats).sort();
    const data = labels.map(date => dateStats[date]);
    
    if (charts.priceBreakTrend) {
        charts.priceBreakTrend.destroy();
    }
    
    charts.priceBreakTrend = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels.map(date => date.replace('2025年', '').replace('日', '')),
            datasets: [{
                label: '破价产品数量',
                data: data,
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// 更新渠道分析图
function updateChannelAnalysisChart() {
    const ctx = document.getElementById('channelAnalysisChart').getContext('2d');
    
    // 统计各渠道破价产品数量
    const channelStats = {};
    filteredData.forEach(item => {
        if (item.isPriceBreak === '是') {
            channelStats[item.channel] = (channelStats[item.channel] || 0) + 1;
        }
    });
    
    const labels = Object.keys(channelStats);
    const data = Object.values(channelStats);
    
    if (charts.channelAnalysis) {
        charts.channelAnalysis.destroy();
    }
    
    charts.channelAnalysis = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '破价产品数量',
                data: data,
                backgroundColor: [
                    '#3b82f6',
                    '#ef4444',
                    '#10b981',
                    '#f59e0b',
                    '#8b5cf6',
                    '#ec4899'
                ],
                borderColor: [
                    '#2563eb',
                    '#dc2626',
                    '#059669',
                    '#d97706',
                    '#7c3aed',
                    '#db2777'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// 更新商品排行图
function updateProductRankingChart() {
    const ctx = document.getElementById('productRankingChart').getContext('2d');
    
    // 统计各产品破价次数
    const productStats = {};
    filteredData.forEach(item => {
        if (item.isPriceBreak === '是') {
            const key = `${item.productName} (${item.brand})`;
            productStats[key] = (productStats[key] || 0) + 1;
        }
    });
    
    // 排序并取前10（降序）
    const sortedProducts = Object.entries(productStats)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10);
    
    const labels = sortedProducts.map(([name]) => name);
    const data = sortedProducts.map(([,count]) => count);
    
    if (charts.productRanking) {
        charts.productRanking.destroy();
    }
    
    charts.productRanking = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '破价次数',
                data: data,
                backgroundColor: 'rgba(54, 162, 235, 0.6)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1,
                borderRadius: 6,
                barThickness: 18
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    enabled: true,
                    displayColors: false,
                    callbacks: {
                        title: (items) => items[0].label,
                        label: (item) => `破价次数：${item.raw}`,
                        footer: () => '点击查看详情'
                    }
                }
            },
            // 显示横纵轴
            scales: {
                x: {
                    beginAtZero: true,
                    display: true,
                    grid: { display: true },
                    ticks: { display: true, stepSize: 1 }
                },
                y: {
                    display: true,
                    grid: { display: false },
                    ticks: { display: true }
                }
            },
            animation: false,
            onHover: (event, elements) => {
                const target = event?.native?.target;
                if (target) target.style.cursor = elements.length ? 'pointer' : 'default';
            },
            onClick: (event, elements) => {
                if (elements.length > 0) {
                    const index = elements[0].index;
                    const productName = labels[index].split(' (')[0];
                    filterProductInDetailList('productName', productName);
                }
            }
        }
    });
}

// 在详细列表中筛选特定产品
function filterProductInDetailList(filterType, filterValue) {
    // 滚动到详细列表
    document.querySelector('.table-section').scrollIntoView({ behavior: 'smooth' });
    
    // 根据筛选类型设置搜索框
    const searchInput = document.getElementById('searchInput');
    if (filterType === 'productName') {
        searchInput.value = filterValue;
        handleSearch({ target: searchInput });
    }
}

// 更新表格
function updateTable() {
    const tableBody = document.getElementById('tableBody');
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageData = detailFilteredData.slice(startIndex, endIndex);
    
    tableBody.innerHTML = '';
    
    pageData.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.date}</td>
            <td>${item.productCode}</td>
            <td>${item.productName}</td>
            <td>${item.brand}</td>
            <td>${item.specification}</td>
            <td>${item.supplier}</td>
            <td>${item.channel}</td>
            <td>${item.province}</td>
            <td>${item.city}</td>
            <td><span class="status ${item.isNewProduct === '是' ? 'new' : 'old'}">${item.isNewProduct}</span></td>
            <td><span class="status ${item.isValid === '是' ? 'valid' : 'invalid'}">${item.isValid}</span></td>
            <td>${item.storeCode}</td>
            <td>¥${item.channelGuidePrice}</td>
            <td>¥${item.arrivalPrice}</td>
            <td><span class="status ${item.isPriceBreak === '是' ? 'price-break' : 'normal'}">${item.isPriceBreak}</span></td>
            <td>${item.monitoringStage}</td>
        `;
        tableBody.appendChild(row);
    });
    
    updatePagination();
}

// 更新分页
function updatePagination() {
    const totalItems = detailFilteredData.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);
    
    document.getElementById('pageInfo').textContent = `${startItem}-${endItem} of ${totalItems}`;
    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage === totalPages;
    
    // 更新页码
    const pageNumbers = document.getElementById('pageNumbers');
    pageNumbers.innerHTML = '';
    
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `btn btn-outline btn-sm ${i === currentPage ? 'active' : ''}`;
        pageBtn.textContent = i;
        pageBtn.addEventListener('click', () => changePage(i));
        pageNumbers.appendChild(pageBtn);
    }
}

// 切换页面
function changePage(page) {
    currentPage = page;
    updateTable();
}

// 全局筛选 - 今日数据
function filterGlobalDataByToday() {
    const today = getTodayString();
    const todayData = dashboardData.filter(item => item.date && item.date.includes(today));
    // 若今日无数据，回退显示全部数据
    filteredData = todayData.length ? todayData : [...dashboardData];
    updateDashboard();
}

// 全局筛选 - 日期范围
function filterGlobalDataByDateRange() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    if (!startDate || !endDate) {
        alert('请选择开始和结束日期');
        return;
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    filteredData = dashboardData.filter(item => {
        const itemDate = new Date(item.date.replace(/年|月|日/g, '-').replace('--', '-').replace('-$', ''));
        return itemDate >= start && itemDate <= end;
    });
    
    globalDateRange = { start: startDate, end: endDate };
    updateDashboard();
}

// 详细列表筛选 - 今日数据
function filterDetailDataByToday() {
    const today = getTodayString();
    const todayData = dashboardData.filter(item => item.date && item.date.includes(today));
    // 若今日无数据，回退显示全部数据
    detailFilteredData = todayData.length ? todayData : [...dashboardData];
    currentPage = 1;
    updateTable();
}

// 详细列表筛选 - 日期范围
function filterDetailDataByDateRange() {
    const startDate = document.getElementById('detailStartDate').value;
    const endDate = document.getElementById('detailEndDate').value;
    
    if (!startDate || !endDate) {
        alert('请选择开始和结束日期');
        return;
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    detailFilteredData = dashboardData.filter(item => {
        const itemDate = new Date(item.date.replace(/年|月|日/g, '-').replace('--', '-').replace('-$', ''));
        return itemDate >= start && itemDate <= end;
    });
    
    currentPage = 1;
    updateTable();
}

// 更新产品破价汇总
function updateProductSummary() {
    const summaryTableBody = document.getElementById('summaryTableBody');
    const summaryDate = document.getElementById('summaryDate');
    
    // 设置汇总日期显示
    if (globalDateRange.start && globalDateRange.end) {
        summaryDate.textContent = `${globalDateRange.start} 至 ${globalDateRange.end}`;
    } else {
        summaryDate.textContent = getTodayString();
    }
    
    // 仅保留破价产品，并按产品69码、产品名称、品牌、零售商、渠道去重
    const uniqueProducts = {};
    filteredData.forEach(item => {
        if (item.isPriceBreak === '是') {
            const key = `${item.productCode}-${item.productName}-${item.brand}-${item.supplier}-${item.channel}`;
            if (!uniqueProducts[key]) {
                uniqueProducts[key] = item;
            }
        }
    });
    
    const uniqueData = Object.values(uniqueProducts);
    
    summaryTableBody.innerHTML = '';
    
    uniqueData.forEach(item => {
        const row = document.createElement('tr');
        row.className = 'summary-row';
        row.innerHTML = `
            <td>${item.date}</td>
            <td>${item.productCode}</td>
            <td class="product-name-cell" data-product="${item.productName}">${item.productName}</td>
            <td>${item.brand}</td>
            <td>${item.supplier}</td>
            <td>${item.channel}</td>
            <td><span class="status ${item.isPriceBreak === '是' ? 'price-break' : 'normal'}">${item.isPriceBreak}</span></td>
        `;
        
        // 悬停提示查看详情
        row.title = '点击查看详情';
        row.style.cursor = 'pointer';
        
        // 点击跳转到详细列表并筛选该产品
        row.addEventListener('click', () => {
            filterProductInDetailList('productName', item.productName);
        });
        
        summaryTableBody.appendChild(row);
    });
}

// 显示产品详情面板
function showProductDetailPanel(productData) {
    const detailSection = document.getElementById('productDetailSection');
    const detailContent = document.getElementById('productDetailContent');
    
    detailContent.innerHTML = `
        <div class="detail-grid">
            <div class="detail-item">
                <label>产品名称:</label>
                <span>${productData.productName}</span>
            </div>
            <div class="detail-item">
                <label>产品69码:</label>
                <span>${productData.productCode}</span>
            </div>
            <div class="detail-item">
                <label>品牌:</label>
                <span>${productData.brand}</span>
            </div>
            <div class="detail-item">
                <label>零售商:</label>
                <span>${productData.supplier}</span>
            </div>
            <div class="detail-item">
                <label>渠道:</label>
                <span>${productData.channel}</span>
            </div>
            <div class="detail-item">
                <label>是否破价:</label>
                <span class="status ${productData.isPriceBreak === '是' ? 'price-break' : 'normal'}">${productData.isPriceBreak}</span>
            </div>
        </div>
    `;
    
    detailSection.style.display = 'block';
}

// 关闭产品详情面板
function closeProductDetailPanel() {
    document.getElementById('productDetailSection').style.display = 'none';
}

// 显示产品详情弹窗
function showProductDetail(brand, retailer, channel) {
    const modal = document.getElementById('productModal');
    const productDetail = document.getElementById('productDetail');
    
    const productData = dashboardData.filter(item => 
        item.brand === brand && item.supplier === retailer && item.channel === channel
    );
    
    if (productData.length === 0) {
        productDetail.innerHTML = '<p>未找到相关产品信息</p>';
    } else {
        productDetail.innerHTML = productData.map(item => `
            <div class="product-item">
                <h4>${item.productName}</h4>
                <p><strong>产品69码:</strong> ${item.productCode}</p>
                <p><strong>规格:</strong> ${item.specification}</p>
                <p><strong>渠道指导价:</strong> ¥${item.channelGuidePrice}</p>
                <p><strong>到手价:</strong> ¥${item.arrivalPrice}</p>
                <p><strong>是否破价:</strong> <span class="status ${item.isPriceBreak === '是' ? 'price-break' : 'normal'}">${item.isPriceBreak}</span></p>
                <p><strong>监测手段:</strong> ${item.monitoringStage}</p>
            </div>
        `).join('');
    }
    
    modal.style.display = 'block';
}

// 关闭产品详情弹窗
function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
}

// 处理搜索
function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    
    if (searchTerm === '') {
        detailFilteredData = [...dashboardData];
    } else {
        detailFilteredData = dashboardData.filter(item =>
            item.productName.toLowerCase().includes(searchTerm) ||
            item.brand.toLowerCase().includes(searchTerm) ||
            item.supplier.toLowerCase().includes(searchTerm) ||
            item.channel.toLowerCase().includes(searchTerm) ||
            item.productCode.includes(searchTerm)
        );
    }
    
    currentPage = 1;
    updateTable();
}

// 刷新数据
function refreshData() {
    loadLocalExcel().then((success) => {
        if (!success) {
            loadSampleData();
        }
        filterGlobalDataByToday();
        filterDetailDataByToday();
    });
}

// 导出数据
function exportData() {
    const csvContent = "data:text/csv;charset=utf-8," 
        + "日期,产品69码,产品名称,品牌,规格,零售商,渠道,省份,城市,是否新品,是否有效,到店内码,渠道指导价,到手价,是否破价,监测手段\n"
        + detailFilteredData.map(item => 
            `${item.date},${item.productCode},${item.productName},${item.brand},${item.specification},${item.supplier},${item.channel},${item.province},${item.city},${item.isNewProduct},${item.isValid},${item.storeCode},${item.channelGuidePrice},${item.arrivalPrice},${item.isPriceBreak},${item.monitoringStage}`
        ).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "破价产品数据.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// 格式化数字
function formatNumber(num) {
    return num.toLocaleString();
}

// 格式化货币
function formatCurrency(amount) {
    return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency: 'CNY'
    }).format(amount);
}

// 格式化日期
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('zh-CN');
}