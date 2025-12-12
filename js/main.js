const state = {
  invoices: [
    { id: 'INV-1024', customer: 'Acme Corp', date: '2024-03-01', amount: 12450, status: 'Paid' },
    { id: 'INV-1025', customer: 'Globex', date: '2024-03-03', amount: 2890, status: 'Pending' },
    { id: 'INV-1026', customer: 'Umbrella Ltd', date: '2024-03-05', amount: 6450, status: 'Overdue' },
    { id: 'INV-1027', customer: 'Soylent Co', date: '2024-03-06', amount: 9800, status: 'Paid' },
    { id: 'INV-1028', customer: 'Initech', date: '2024-03-08', amount: 4100, status: 'Draft' },
    { id: 'INV-1029', customer: 'Hooli', date: '2024-03-10', amount: 7200, status: 'Pending' },
    { id: 'INV-1030', customer: 'Stark Industries', date: '2024-03-11', amount: 15400, status: 'Paid' },
    { id: 'INV-1031', customer: 'Wayne Enterprises', date: '2024-03-12', amount: 8700, status: 'Pending' },
    { id: 'INV-1032', customer: 'Wonka Industries', date: '2024-03-13', amount: 3200, status: 'Overdue' },
    { id: 'INV-1033', customer: 'Aperture Labs', date: '2024-03-13', amount: 5600, status: 'Paid' },
  ],
  customers: [
    { id: 'CUS-001', firstName: 'Lena', lastName: 'Walsh', email: 'lena@acme.com', company: 'Acme Corp', spend: 45200, status: 'Active' },
    { id: 'CUS-002', firstName: 'Victor', lastName: 'Chen', email: 'victor@globex.com', company: 'Globex', spend: 19800, status: 'Churn Risk' },
    { id: 'CUS-003', firstName: 'Priya', lastName: 'Nair', email: 'priya@initech.com', company: 'Initech', spend: 33200, status: 'Active' },
    { id: 'CUS-004', firstName: 'Marcus', lastName: 'Lee', email: 'marcus@hooli.com', company: 'Hooli', spend: 2800, status: 'Inactive' },
    { id: 'CUS-005', firstName: 'Sara', lastName: 'Kim', email: 'sara@stark.com', company: 'Stark Industries', spend: 72600, status: 'Active' },
  ],
  pagination: { page: 1, perPage: 6 },
};

const badgeByStatus = {
  Paid: 'bg-success-subtle text-success',
  Pending: 'bg-warning-subtle text-warning',
  Overdue: 'bg-danger-subtle text-danger',
  Draft: 'bg-secondary-subtle text-secondary',
  Active: 'bg-success-subtle text-success',
  'Churn Risk': 'bg-warning-subtle text-warning',
  Inactive: 'bg-secondary-subtle text-secondary',
};

const currency = (value) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => Array.from(document.querySelectorAll(selector));

function initSidebar() {
  const sidebar = qs('.app-sidebar');
  const toggles = qsa('.sidebar-toggle');
  if (!sidebar || !toggles.length) return;
  
  // Create backdrop if it doesn't exist
  let backdrop = qs('.sidebar-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'sidebar-backdrop';
    document.body.appendChild(backdrop);
  }
  
  const toggleSidebar = () => {
    const isOpen = sidebar.classList.toggle('is-open');
    if (window.innerWidth < 1200) {
      backdrop.classList.toggle('show', isOpen);
    }
  };
  
  toggles.forEach((btn) => btn.addEventListener('click', toggleSidebar));
  
  // Close sidebar when clicking backdrop
  backdrop.addEventListener('click', () => {
    sidebar.classList.remove('is-open');
    backdrop.classList.remove('show');
  });
  
  // Handle window resize
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1200) {
      sidebar.classList.remove('is-open');
      backdrop.classList.remove('show');
    }
  });
}

function renderRecentInvoices() {
  const tbody = qs('#recentInvoiceTable');
  if (!tbody) return;
  const rows = state.invoices.slice(0, 5).map((inv) => {
    const badgeClass = badgeByStatus[inv.status] || 'bg-light text-dark';
    return `<tr>
      <td class="fw-semibold">${inv.id}</td>
      <td>${inv.customer}</td>
      <td>${inv.date}</td>
      <td>${currency(inv.amount)}</td>
      <td><span class="badge ${badgeClass}">${inv.status}</span></td>
      <td class="text-end">
        <div class="table-action">
          <button class="btn btn-outline-primary btn-sm">View</button>
          <button class="btn btn-outline-secondary btn-sm">Send</button>
        </div>
      </td>
    </tr>`;
  });
  tbody.innerHTML = rows.join('');
}

function initCharts() {
  const revenueCanvas = qs('#revenueTrendChart');
  const paymentCanvas = qs('#paymentDonutChart');
  if (!revenueCanvas || !paymentCanvas || typeof Chart === 'undefined') return;

  new Chart(revenueCanvas, {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
      datasets: [
        {
          label: 'Revenue',
          data: [82, 96, 104, 120, 134, 128, 145, 158],
          borderColor: '#4f46e5',
          backgroundColor: 'rgba(79,70,229,0.08)',
          tension: 0.4,
          fill: true,
          borderWidth: 3,
          pointRadius: 0,
        },
      ],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        y: { ticks: { callback: (v) => `$${v}k` }, grid: { color: '#eef2f7' } },
        x: { grid: { display: false } },
      },
    },
  });

  new Chart(paymentCanvas, {
    type: 'doughnut',
    data: {
      labels: ['Success', 'Failed'],
      datasets: [
        {
          data: [86, 14],
          backgroundColor: ['#22c55e', '#ef4444'],
          borderWidth: 0,
        },
      ],
    },
    options: { plugins: { legend: { position: 'bottom' } }, cutout: '70%' },
  });
}

function initReportsCharts() {
  // Wait for Chart.js to be available
  if (typeof Chart === 'undefined') {
    setTimeout(initReportsCharts, 100);
    return;
  }

  // Revenue Comparison Chart
  const revenueCtx = qs('#revenueComparisonChart');
  if (revenueCtx) {
    new Chart(revenueCtx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [{
          label: '2024',
          data: [98000, 112000, 105000, 124000, 118000, 132000, 128000, 141000, 135000, 148000, 142000, 156000],
          borderColor: '#4f46e5',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          tension: 0.4,
          fill: true
        }, {
          label: '2023',
          data: [85000, 92000, 88000, 96000, 101000, 108000, 105000, 112000, 109000, 118000, 115000, 122000],
          borderColor: '#94a3b8',
          backgroundColor: 'rgba(148, 163, 184, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top' }
        },
        scales: {
          y: { 
            beginAtZero: true, 
            ticks: { 
              callback: function(value) { return '$' + (value/1000) + 'k'; }
            },
            grid: { color: '#eef2f7' }
          },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // Status Distribution Chart
  const statusCtx = qs('#statusDistributionChart');
  if (statusCtx) {
    new Chart(statusCtx, {
      type: 'doughnut',
      data: {
        labels: ['Paid', 'Pending', 'Overdue', 'Draft'],
        datasets: [{
          data: [156, 34, 12, 8],
          backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#6b7280']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }

  // Payment Trends Chart
  const trendsCtx = qs('#paymentTrendsChart');
  if (trendsCtx) {
    new Chart(trendsCtx, {
      type: 'bar',
      data: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [{
          label: 'On-time',
          data: [42, 48, 45, 52],
          backgroundColor: '#10b981'
        }, {
          label: 'Late',
          data: [8, 5, 7, 4],
          backgroundColor: '#ef4444'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: { stacked: true, beginAtZero: true, grid: { color: '#eef2f7' } }
        }
      }
    });
  }
}

function filterInvoices() {
  const search = qs('#invoiceSearch')?.value.toLowerCase().trim() || '';
  const status = qs('#statusFilter')?.value || 'all';
  const startDate = qs('#startDate')?.value;
  const endDate = qs('#endDate')?.value;

  return state.invoices.filter((inv) => {
    const matchesSearch =
      inv.id.toLowerCase().includes(search) || inv.customer.toLowerCase().includes(search);
    const matchesStatus = status === 'all' || inv.status === status;
    const afterStart = startDate ? inv.date >= startDate : true;
    const beforeEnd = endDate ? inv.date <= endDate : true;
    return matchesSearch && matchesStatus && afterStart && beforeEnd;
  });
}

function renderInvoicesTable() {
  const tbody = qs('#invoiceTableBody');
  const meta = qs('#invoiceTableMeta');
  const paginationEl = qs('#invoicePagination');
  if (!tbody || !meta || !paginationEl) return;

  const filtered = filterInvoices();
  const { page, perPage } = state.pagination;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  state.pagination.page = currentPage;
  const start = (currentPage - 1) * perPage;
  const paged = filtered.slice(start, start + perPage);

  tbody.innerHTML = paged
    .map((inv) => {
      const badgeClass = badgeByStatus[inv.status] || 'bg-light text-dark';
      return `<tr>
        <td class="fw-semibold">${inv.id}</td>
        <td>${inv.customer}</td>
        <td>${inv.date}</td>
        <td>${currency(inv.amount)}</td>
        <td><span class="badge ${badgeClass}">${inv.status}</span></td>
        <td class="text-end">
          <div class="table-action">
            <button class="btn btn-outline-primary btn-sm">View</button>
            <button class="btn btn-outline-secondary btn-sm">Send</button>
          </div>
        </td>
      </tr>`;
    })
    .join('');

  meta.textContent = `Showing ${paged.length} of ${filtered.length} results`;
  paginationEl.innerHTML = '';
  for (let i = 1; i <= totalPages; i += 1) {
    const li = document.createElement('li');
    li.className = `page-item ${i === currentPage ? 'active' : ''}`;
    li.innerHTML = `<a class="page-link" href="#">${i}</a>`;
    li.addEventListener('click', (e) => {
      e.preventDefault();
      state.pagination.page = i;
      renderInvoicesTable();
    });
    paginationEl.appendChild(li);
  }
}

function initInvoiceFilters() {
  ['invoiceSearch', 'statusFilter', 'startDate', 'endDate'].forEach((id) => {
    const el = qs(`#${id}`);
    if (el) el.addEventListener('input', () => { state.pagination.page = 1; renderInvoicesTable(); });
  });
}

function renderCustomersTable() {
  const tbody = qs('#customerTableBody');
  const searchVal = qs('#customerSearch')?.value.toLowerCase().trim() || '';
  if (!tbody) return;
  const rows = state.customers
    .filter((c) => {
      const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
      return (
        fullName.includes(searchVal) ||
        c.email.toLowerCase().includes(searchVal) ||
        c.company.toLowerCase().includes(searchVal)
      );
    })
    .map((c) => {
      const badgeClass = badgeByStatus[c.status] || 'bg-light text-dark';
      return `<tr data-id="${c.id}">
        <td class="fw-semibold">${c.firstName} ${c.lastName}</td>
        <td>${c.email}</td>
        <td>${c.company || '-'}</td>
        <td>${currency(c.spend)}</td>
        <td><span class="badge ${badgeClass}">${c.status}</span></td>
        <td class="text-end">
          <div class="table-action">
            <button class="btn btn-outline-primary btn-sm edit-customer" data-id="${c.id}">Edit</button>
            <button class="btn btn-outline-secondary btn-sm">Message</button>
          </div>
        </td>
      </tr>`;
    });
  tbody.innerHTML = rows.join('');
}

function initCustomerActions() {
  const search = qs('#customerSearch');
  if (search) search.addEventListener('input', renderCustomersTable);

  const addForm = qs('#addCustomerForm');
  if (addForm) {
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(addForm));
      const id = `CUS-${String(state.customers.length + 1).padStart(3, '0')}`;
      state.customers.unshift({
        id,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        company: data.company,
        spend: Number(data.spend || 0),
        status: data.status,
      });
      addForm.reset();
      renderCustomersTable();
      bootstrap.Modal.getInstance(qs('#addCustomerModal')).hide();
    });
  }

  const editForm = qs('#editCustomerForm');
  if (editForm) {
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(editForm));
      const idx = state.customers.findIndex((c) => c.id === data.id);
      if (idx >= 0) {
        state.customers[idx] = {
          ...state.customers[idx],
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          company: data.company,
          spend: Number(data.spend || 0),
          status: data.status,
        };
        renderCustomersTable();
        bootstrap.Modal.getInstance(qs('#editCustomerModal')).hide();
      }
    });
  }

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('edit-customer')) {
      const id = e.target.dataset.id;
      const customer = state.customers.find((c) => c.id === id);
      if (!customer) return;
      const modal = new bootstrap.Modal(qs('#editCustomerModal'));
      ['id', 'firstName', 'lastName', 'email', 'company', 'spend', 'status'].forEach((field) => {
        editForm.elements[field].value = customer[field];
      });
      modal.show();
    }
  });
}

function renderInvoiceItems(items) {
  const tbody = qs('#invoiceItems');
  if (!tbody) return;
  const rows = items.map(
    (item, idx) => `<tr data-index="${idx}">
      <td><input type="text" class="form-control" name="description" value="${item.description}" required></td>
      <td><input type="number" class="form-control" name="quantity" min="1" value="${item.quantity}" required></td>
      <td><input type="number" class="form-control" name="price" min="0" step="0.01" value="${item.price}" required></td>
      <td class="text-end fw-semibold">${currency(item.quantity * item.price)}</td>
      <td class="text-end">
        <button type="button" class="btn btn-outline-danger btn-sm remove-item"><i class="bi bi-x-lg"></i></button>
      </td>
    </tr>`
  );
  tbody.innerHTML = rows.join('');
}

function recalcInvoiceTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;
  const setText = (id, val) => {
    const el = qs(id);
    if (el) el.textContent = currency(val);
  };
  setText('#subtotalValue', subtotal);
  setText('#taxValue', tax);
  setText('#totalValue', total);
}

function initInvoiceBuilder() {
  const items = [
    { description: 'Design Retainer', quantity: 1, price: 2500 },
    { description: 'API Integration', quantity: 4, price: 320 },
  ];
  const table = qs('#invoiceItems');
  if (!table) return;
  const customerSelect = qs('#invoiceCustomer');
  if (customerSelect) {
    customerSelect.innerHTML = state.customers
      .map((c) => `<option value="${c.id}">${c.firstName} ${c.lastName} — ${c.company}</option>`)
      .join('');
  }

  renderInvoiceItems(items);
  recalcInvoiceTotals(items);

  qs('#addItemRow')?.addEventListener('click', () => {
    items.push({ description: 'Service Fee', quantity: 1, price: 0 });
    renderInvoiceItems(items);
    recalcInvoiceTotals(items);
  });

  table.addEventListener('input', (e) => {
    const row = e.target.closest('tr[data-index]');
    if (!row) return;
    const idx = Number(row.dataset.index);
    const field = e.target.name;
    items[idx][field] = field === 'description' ? e.target.value : Number(e.target.value || 0);
    recalcInvoiceTotals(items);
  });

  table.addEventListener('click', (e) => {
    if (!e.target.closest('.remove-item')) return;
    const row = e.target.closest('tr[data-index]');
    const idx = Number(row.dataset.index);
    items.splice(idx, 1);
    renderInvoiceItems(items);
    recalcInvoiceTotals(items);
  });

  qs('#invoiceForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Invoice saved (demo). Implement backend to persist data.');
  });
}

function initPage() {
  initSidebar();
  const page = document.body.dataset.page;
  if (page === 'dashboard') {
    renderRecentInvoices();
    initCharts();
  }
  if (page === 'invoices') {
    initInvoiceFilters();
    renderInvoicesTable();
  }
  if (page === 'customers') {
    renderCustomersTable();
    initCustomerActions();
  }
  if (page === 'create-invoice') {
    initInvoiceBuilder();
  }
  if (page === 'reports') {
    initReportsCharts();
  }
}

document.addEventListener('DOMContentLoaded', initPage);


