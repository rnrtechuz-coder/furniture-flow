// assets/js/admin.js
import app from './app.js';
import { db } from './core/db.js';
import { currency } from './core/currency.js';
import { i18n } from './core/i18n.js';
import { statusLabels, productionStages } from './core/data.js';

let currentPage = 'dashboard';

async function init() {
    await app.ready;
    const params = new URLSearchParams(location.search);
    const page = params.get('page');
    if (page) {
        currentPage = page;
        document.querySelectorAll('.admin-nav-link').forEach(l => l.classList.toggle('active', l.dataset.page === page));
    }
    document.getElementById('currencyRateDisplay').textContent = currency.getRate().toLocaleString('ru-RU');

    document.querySelectorAll('.admin-nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            currentPage = link.dataset.page;
            document.querySelectorAll('.admin-nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            history.replaceState(null, '', '?page=' + currentPage);
            render();
        });
    });

    // Мобильное меню
    document.getElementById('adminMenuToggle')?.addEventListener('click', () => {
        document.getElementById('adminSidebar').classList.toggle('open');
    });

    // Модалка
    document.getElementById('modalClose')?.addEventListener('click', closeModal);
    document.getElementById('modalBackdrop')?.addEventListener('click', (e) => {
        if (e.target.id === 'modalBackdrop') closeModal();
    });

    render();
}

async function render() {
    const titles = {
        dashboard: 'Dashboard',
        products: 'Товары',
        orders: 'Заказы',
        'custom-orders': 'Заявки на расчёт',
        production: 'Производство',
        warehouse: 'Склад',
        customers: 'Клиенты',
        reviews: 'Отзывы',
        analytics: 'Аналитика',
        settings: 'Настройки'
    };
    document.getElementById('adminTitle').textContent = titles[currentPage] || 'Dashboard';
    const c = document.getElementById('adminContent');
    switch (currentPage) {
        case 'dashboard': await renderDashboard(c); break;
        case 'products': await renderProducts(c); break;
        case 'orders': await renderOrders(c); break;
        case 'custom-orders': await renderCustomOrders(c); break;
        case 'production': await renderProduction(c); break;
        case 'warehouse': await renderWarehouse(c); break;
        case 'customers': await renderCustomers(c); break;
        case 'reviews': await renderReviews(c); break;
        case 'analytics': await renderAnalytics(c); break;
        case 'settings': await renderSettings(c); break;
    }
}

async function renderDashboard(c) {
    const [orders, custom, products, customers] = await Promise.all([
        db.getAll('orders'), db.getAll('customOrders'), db.getAll('products'), db.getAll('customers')
    ]);
    const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
    const avg = orders.length ? revenue / orders.length : 0;
    const newOrders = orders.filter(o => o.status === 'new').length;
    const inProd = orders.filter(o => ['production', 'materials', 'assembly', 'finishing'].includes(o.status)).length;
    const ready = orders.filter(o => o.status === 'ready').length;

    c.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card"><div class="stat-card-label">Всего заказов</div><div class="stat-card-value">${orders.length}</div></div>
            <div class="stat-card"><div class="stat-card-label">Новые</div><div class="stat-card-value">${newOrders}</div></div>
            <div class="stat-card"><div class="stat-card-label">В производстве</div><div class="stat-card-value">${inProd}</div></div>
            <div class="stat-card"><div class="stat-card-label">Готовы к выдаче</div><div class="stat-card-value">${ready}</div></div>
            <div class="stat-card"><div class="stat-card-label">Выручка</div><div class="stat-card-value" data-price-uzs="${revenue}">${currency.format(revenue)}</div></div>
            <div class="stat-card"><div class="stat-card-label">Средний чек</div><div class="stat-card-value" data-price-uzs="${avg}">${currency.format(avg)}</div></div>
            <div class="stat-card"><div class="stat-card-label">Товаров в каталоге</div><div class="stat-card-value">${products.length}</div></div>
            <div class="stat-card"><div class="stat-card-label">Клиентов</div><div class="stat-card-value">${customers.length}</div></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
            <div class="admin-card">
                <div class="admin-card-head"><h2>Последние заказы</h2><a href="?page=orders" class="link-arrow">Все →</a></div>
                <div class="admin-table-wrap"><table class="admin-table">
                    <thead><tr><th>№</th><th>Клиент</th><th>Сумма</th><th>Статус</th></tr></thead>
                    <tbody>${orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5).map(o => `
                        <tr><td>${o.id}</td><td>${o.customerName}</td><td data-price-uzs="${o.total}">${currency.format(o.total)}</td><td><span class="status-badge status-${o.status}">${(statusLabels[o.status] || {}).ru || o.status}</span></td></tr>
                    `).join('')}</tbody>
                </table></div>
            </div>
            <div class="admin-card">
                <div class="admin-card-head"><h2>Последние заявки</h2><a href="?page=custom-orders" class="link-arrow">Все →</a></div>
                <div class="admin-table-wrap"><table class="admin-table">
                    <thead><tr><th>№</th><th>Клиент</th><th>Тип</th><th>Статус</th></tr></thead>
                    <tbody>${custom.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5).map(o => `
                        <tr><td>${o.id}</td><td>${o.customerName}</td><td>${o.type || '—'}</td><td><span class="status-badge status-${o.status}">${(statusLabels[o.status] || {}).ru || o.status}</span></td></tr>
                    `).join('')}</tbody>
                </table></div>
            </div>
        </div>
    `;
    currency.apply();
}

async function renderProducts(c) {
    const products = await db.getAll('products');
    const categories = await db.getAll('categories');
    c.innerHTML = `
        <div class="admin-card">
            <div class="admin-card-head">
                <h2>Все товары (${products.length})</h2>
                <button class="admin-btn primary" onclick="openProductModal()">+ Добавить товар</button>
            </div>
            <div class="admin-table-wrap"><table class="admin-table">
                <thead><tr><th>Фото</th><th>Артикул</th><th>Название</th><th>Категория</th><th>Цена</th><th>Популярный</th><th>Действия</th></tr></thead>
                <tbody>${products.map(p => {
                    const cat = categories.find(c => c.id === p.category);
                    const catName = cat ? (typeof cat.name === 'object' ? cat.name.ru : cat.name) : '—';
                    const name = typeof p.name === 'object' ? p.name.ru : p.name;
                    return `
                        <tr>
                            <td><img src="${p.images[0]}" style="width:50px;height:50px;object-fit:cover"></td>
                            <td>${p.sku}</td>
                            <td>${name}</td>
                            <td>${catName}</td>
                            <td data-price-uzs="${p.price}">${currency.format(p.price)}</td>
                            <td>${p.popular ? '★' : ''}</td>
                            <td class="admin-actions">
                                <button class="admin-btn" onclick="openProductModal('${p.id}')">Изменить</button>
                                <button class="admin-btn danger" onclick="deleteProduct('${p.id}')">Удалить</button>
                            </td>
                        </tr>
                    `;
                }).join('')}</tbody>
            </table></div>
        </div>
    `;
    currency.apply();
}

window.openProductModal = async function(id) {
    const categories = await db.getAll('categories');
    const product = id ? await db.get('products', id) : null;
    const name = product ? (typeof product.name === 'object' ? product.name.ru : product.name) : '';
    openModal(id ? 'Редактировать товар' : 'Новый товар', `
        <div class="form-group"><label>Артикул</label><input id="mSku" value="${product?.sku || ''}"></div>
        <div class="form-group"><label>Название (RU)</label><input id="mNameRu" value="${name}"></div>
        <div class="form-group"><label>Название (UZ)</label><input id="mNameUz" value="${product?.name?.uz || ''}"></div>
        <div class="form-group"><label>Название (EN)</label><input id="mNameEn" value="${product?.name?.en || ''}"></div>
        <div class="form-group"><label>Категория</label><select id="mCategory">${categories.map(c => `<option value="${c.id}" ${product?.category === c.id ? 'selected' : ''}>${typeof c.name === 'object' ? c.name.ru : c.name}</option>`).join('')}</select></div>
        <div class="form-group"><label>Цена (UZS)</label><input type="number" id="mPrice" value="${product?.price || 0}"></div>
        <div class="form-group"><label>Описание (RU)</label><textarea id="mDescRu" rows="3">${product?.description?.ru || ''}</textarea></div>
        <div class="form-group"><label>Материалы (RU)</label><input id="mMaterialsRu" value="${product?.materials?.ru || ''}"></div>
        <div class="form-group"><label>Размеры</label><input id="mDimensions" value="${product?.dimensions || ''}"></div>
        <div class="form-group"><label>Стиль</label><input id="mStyle" value="${product?.style?.ru || ''}"></div>
        <div class="form-group"><label>URL изображения</label><input id="mImage" value="${product?.images?.[0] || ''}"></div>
        <div class="form-group"><label><input type="checkbox" id="mPopular" ${product?.popular ? 'checked' : ''}> Популярный</label></div>
    `, async () => {
        const data = {
            id: product?.id || 'p' + Date.now(),
            sku: document.getElementById('mSku').value,
            name: {
                ru: document.getElementById('mNameRu').value,
                uz: document.getElementById('mNameUz').value || document.getElementById('mNameRu').value,
                en: document.getElementById('mNameEn').value || document.getElementById('mNameRu').value
            },
            category: document.getElementById('mCategory').value,
            price: parseFloat(document.getElementById('mPrice').value) || 0,
            description: {
                ru: document.getElementById('mDescRu').value,
                uz: document.getElementById('mDescRu').value,
                en: document.getElementById('mDescRu').value
            },
            materials: {
                ru: document.getElementById('mMaterialsRu').value,
                uz: document.getElementById('mMaterialsRu').value,
                en: document.getElementById('mMaterialsRu').value
            },
            dimensions: document.getElementById('mDimensions').value,
            style: {
                ru: document.getElementById('mStyle').value,
                uz: document.getElementById('mStyle').value,
                en: document.getElementById('mStyle').value
            },
            images: [document.getElementById('mImage').value || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800'],
            popular: document.getElementById('mPopular').checked
        };
        await db.put('products', data);
        closeModal();
        renderProducts(document.getElementById('adminContent'));
    });
};

window.deleteProduct = async function(id) {
    if (!confirm('Удалить товар?')) return;
    await db.delete('products', id);
    renderProducts(document.getElementById('adminContent'));
};

async function renderOrders(c) {
    const orders = await db.getAll('orders');
    c.innerHTML = `
        <div class="admin-card">
            <div class="admin-card-head"><h2>Все заказы (${orders.length})</h2></div>
            <div class="admin-table-wrap"><table class="admin-table">
                <thead><tr><th>№</th><th>Клиент</th><th>Телефон</th><th>Сумма</th><th>Статус</th><th>Дата</th><th>Действия</th></tr></thead>
                <tbody>${orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(o => `
                    <tr>
                        <td>${o.id}</td>
                        <td>${o.customerName}</td>
                        <td>${o.customerPhone}</td>
                        <td data-price-uzs="${o.total}">${currency.format(o.total)}</td>
                        <td><span class="status-badge status-${o.status}">${(statusLabels[o.status] || {}).ru || o.status}</span></td>
                        <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                        <td class="admin-actions">
                            <button class="admin-btn" onclick="openOrderModal('${o.id}')">Открыть</button>
                        </td>
                    </tr>
                `).join('')}</tbody>
            </table></div>
        </div>
    `;
    currency.apply();
}

window.openOrderModal = async function(id) {
    const order = await db.get('orders', id);
    const statuses = Object.keys(statusLabels);
    openModal('Заказ ' + order.id, `
        <div class="form-group"><label>Клиент</label><input value="${order.customerName}" readonly></div>
        <div class="form-group"><label>Телефон</label><input value="${order.customerPhone}" readonly></div>
        <div class="form-group"><label>Адрес</label><input value="${order.address || ''}" readonly></div>
        <div class="form-group"><label>Состав</label><div style="padding:12px;background:var(--linen)">${order.items.map(i => `<div>${i.name} × ${i.quantity} = <strong data-price-uzs="${i.price * i.quantity}">${currency.format(i.price * i.quantity)}</strong></div>`).join('')}</div></div>
        <div class="form-group"><label>Статус</label><select id="mStatus">${statuses.map(s => `<option value="${s}" ${order.status === s ? 'selected' : ''}>${statusLabels[s].ru}</option>`).join('')}</select></div>
        <div class="form-group"><label>Комментарий</label><textarea id="mComment" rows="3">${order.comment || ''}</textarea></div>
    `, async () => {
        order.status = document.getElementById('mStatus').value;
        order.comment = document.getElementById('mComment').value;
        await db.put('orders', order);
        closeModal();
        renderOrders(document.getElementById('adminContent'));
    });
    setTimeout(() => currency.apply(), 50);
};

async function renderCustomOrders(c) {
    const orders = await db.getAll('customOrders');
    c.innerHTML = `
        <div class="admin-card">
            <div class="admin-card-head"><h2>Заявки на расчёт (${orders.length})</h2></div>
            <div class="admin-table-wrap"><table class="admin-table">
                <thead><tr><th>№</th><th>Клиент</th><th>Тип</th><th>Размеры</th><th>Материал</th><th>Статус</th><th>Действия</th></tr></thead>
                <tbody>${orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(o => `
                    <tr>
                        <td>${o.id}</td>
                        <td>${o.customerName}<br><small>${o.customerPhone}</small></td>
                        <td>${o.type || '—'}</td>
                        <td>${o.width && o.height ? `${o.width}×${o.height}×${o.depth} см` : '—'}</td>
                        <td>${o.material || '—'}</td>
                        <td><span class="status-badge status-${o.status}">${(statusLabels[o.status] || {}).ru || o.status}</span></td>
                        <td class="admin-actions"><button class="admin-btn" onclick="openCustomModal('${o.id}')">Открыть</button></td>
                    </tr>
                `).join('')}</tbody>
            </table></div>
        </div>
    `;
}

window.openCustomModal = async function(id) {
    const order = await db.get('customOrders', id);
    const statuses = Object.keys(statusLabels);
    openModal('Заявка ' + order.id, `
        <div class="form-group"><label>Клиент</label><input value="${order.customerName}" readonly></div>
        <div class="form-group"><label>Телефон</label><input value="${order.customerPhone}" readonly></div>
        <div class="form-group"><label>Email</label><input value="${order.customerEmail || ''}" readonly></div>
        <div class="form-group"><label>Тип мебели</label><input value="${order.type || ''}" readonly></div>
        <div class="form-group"><label>Размеры</label><input value="${order.width && order.height ? `${order.width}×${order.height}×${order.depth} см` : '—'}" readonly></div>
        <div class="form-group"><label>Материал</label><input value="${order.material || '—'}" readonly></div>
        <div class="form-group"><label>Цвет</label><input value="${order.color || '—'}" readonly></div>
        <div class="form-group"><label>Поверхность</label><input value="${order.surface || '—'}" readonly></div>
        <div class="form-group"><label>Опции</label><input value="${(order.extras || []).join(', ') || '—'}" readonly></div>
        <div class="form-group"><label>Комментарий</label><textarea readonly>${order.comment || ''}</textarea></div>
        <div class="form-group"><label>Предварительная цена</label><input value="${currency.format(order.estimatedPrice || 0)}" readonly></div>
        <div class="form-group"><label>Статус</label><select id="mStatus">${statuses.map(s => `<option value="${s}" ${order.status === s ? 'selected' : ''}>${statusLabels[s].ru}</option>`).join('')}</select></div>
    `, async () => {
        order.status = document.getElementById('mStatus').value;
        await db.put('customOrders', order);
        closeModal();
        renderCustomOrders(document.getElementById('adminContent'));
    });
};

async function renderProduction(c) {
    const tasks = await db.getAll('production');
    c.innerHTML = `
        <div class="admin-card">
            <div class="admin-card-head"><h2>Производство (${tasks.length})</h2></div>
            <div class="admin-table-wrap"><table class="admin-table">
                <thead><tr><th>ID</th><th>Заказ</th><th>Продукт</th><th>Этап</th><th>Ответственный</th><th>Срок</th><th>Действия</th></tr></thead>
                <tbody>${tasks.map(t => `
                    <tr>
                        <td>${t.id}</td>
                        <td>${t.orderId}</td>
                        <td>${t.productName}</td>
                        <td>${(productionStages.find(s => s.id === t.stage)?.label.ru) || t.stage}</td>
                        <td>${t.responsible}</td>
                        <td>${t.deadline}</td>
                        <td class="admin-actions"><button class="admin-btn" onclick="openProductionModal('${t.id}')">Изменить этап</button></td>
                    </tr>
                `).join('')}</tbody>
            </table></div>
        </div>
    `;
}

window.openProductionModal = async function(id) {
    const task = await db.get('production', id);
    openModal('Этап ' + task.id, `
        <div class="form-group"><label>Продукт</label><input value="${task.productName}" readonly></div>
        <div class="form-group"><label>Этап</label><select id="mStage">${productionStages.map(s => `<option value="${s.id}" ${task.stage === s.id ? 'selected' : ''}>${s.label.ru}</option>`).join('')}</select></div>
    `, async () => {
        task.stage = document.getElementById('mStage').value;
        await db.put('production', task);
        closeModal();
        renderProduction(document.getElementById('adminContent'));
    });
};

async function renderWarehouse(c) {
    const materials = await db.getAll('materials');
    c.innerHTML = `
        <div class="admin-card">
            <div class="admin-card-head">
                <h2>Склад (${materials.length})</h2>
                <button class="admin-btn primary" onclick="openMaterialModal()">+ Добавить</button>
            </div>
            <div class="admin-table-wrap"><table class="admin-table">
                <thead><tr><th>Артикул</th><th>Название</th><th>Остаток</th><th>Ед.</th><th>Мин.</th><th>Статус</th><th>Действия</th></tr></thead>
                <tbody>${materials.map(m => {
                    const low = m.quantity < m.minQuantity;
                    return `
                        <tr>
                            <td>${m.sku}</td>
                            <td>${m.name}</td>
                            <td class="${low ? 'low-stock' : ''}">${m.quantity}</td>
                            <td>${m.unit}</td>
                            <td>${m.minQuantity}</td>
                            <td>${low ? '<span class="status-badge status-calculation">Мало</span>' : '<span class="status-badge status-completed">Норма</span>'}</td>
                            <td class="admin-actions">
                                <button class="admin-btn" onclick="openMaterialModal('${m.id}')">Изменить</button>
                                <button class="admin-btn danger" onclick="deleteMaterial('${m.id}')">Удалить</button>
                            </td>
                        </tr>
                    `;
                }).join('')}</tbody>
            </table></div>
        </div>
    `;
}

window.openMaterialModal = async function(id) {
    const m = id ? await db.get('materials', id) : null;
    openModal(id ? 'Редактировать' : 'Новый материал', `
        <div class="form-group"><label>Артикул</label><input id="mSku" value="${m?.sku || ''}"></div>
        <div class="form-group"><label>Название</label><input id="mName" value="${m?.name || ''}"></div>
        <div class="form-group"><label>Остаток</label><input type="number" id="mQty" value="${m?.quantity || 0}"></div>
        <div class="form-group"><label>Единица</label><input id="mUnit" value="${m?.unit || 'штук'}"></div>
        <div class="form-group"><label>Минимум</label><input type="number" id="mMin" value="${m?.minQuantity || 0}"></div>
    `, async () => {
        const data = {
            id: m?.id || 'MAT-' + Date.now(),
            sku: document.getElementById('mSku').value,
            name: document.getElementById('mName').value,
            quantity: parseFloat(document.getElementById('mQty').value) || 0,
            unit: document.getElementById('mUnit').value,
            minQuantity: parseFloat(document.getElementById('mMin').value) || 0
        };
        await db.put('materials', data);
        closeModal();
        renderWarehouse(document.getElementById('adminContent'));
    });
};

window.deleteMaterial = async function(id) {
    if (!confirm('Удалить?')) return;
    await db.delete('materials', id);
    renderWarehouse(document.getElementById('adminContent'));
};

async function renderCustomers(c) {
    const customers = await db.getAll('customers');
    c.innerHTML = `
        <div class="admin-card">
            <div class="admin-card-head"><h2>Клиенты (${customers.length})</h2></div>
            <div class="admin-table-wrap"><table class="admin-table">
                <thead><tr><th>Имя</th><th>Телефон</th><th>Email</th><th>Заказов</th><th>Сумма</th><th>Последний</th></tr></thead>
                <tbody>${customers.map(cu => `
                    <tr>
                        <td>${cu.name}</td>
                        <td>${cu.phone}</td>
                        <td>${cu.email}</td>
                        <td>${cu.ordersCount}</td>
                        <td data-price-uzs="${cu.totalSpent}">${currency.format(cu.totalSpent)}</td>
                        <td>${cu.lastOrder}</td>
                    </tr>
                `).join('')}</tbody>
            </table></div>
        </div>
    `;
    currency.apply();
}

async function renderReviews(c) {
    const reviews = await db.getAll('reviews');
    c.innerHTML = `
        <div class="admin-card">
            <div class="admin-card-head"><h2>Отзывы (${reviews.length}, ожидают: ${reviews.filter(review => review.approved !== true && !review.demo).length})</h2></div>
            <div class="admin-table-wrap"><table class="admin-table">
                <thead><tr><th>Имя</th><th>Оценка</th><th>Отзыв</th><th>Дата</th><th>Статус</th><th>Действия</th></tr></thead>
                <tbody>${reviews.map(r => `
                    <tr>
                        <td>${escapeHtml(r.name)}</td>
                        <td>${'★'.repeat(r.rating)}</td>
                        <td style="max-width:400px">${escapeHtml(r.text)}</td>
                        <td>${r.date}</td>
                        <td>${r.demo ? 'Демо' : r.approved === true ? 'Одобрен' : 'Ожидает проверки'}</td>
                        <td class="admin-actions">
                            ${!r.demo && r.approved !== true ? `<button class="admin-btn primary" onclick="approveReview('${escapeHtml(r.id)}')">Одобрить</button>` : ''}
                            <button class="admin-btn danger" onclick="deleteReview('${escapeHtml(r.id)}')">Удалить</button>
                        </td>
                    </tr>
                `).join('')}</tbody>
            </table></div>
        </div>
    `;
}

window.approveReview = async function(id) {
    const review = await db.get('reviews', id);
    if (!review) return;
    review.approved = true;
    await db.put('reviews', review);
    renderReviews(document.getElementById('adminContent'));
};

window.deleteReview = async function(id) {
    if (!confirm('Удалить отзыв?')) return;
    await db.delete('reviews', id);
    renderReviews(document.getElementById('adminContent'));
};

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}

async function renderAnalytics(c) {
    const [orders, products, categories] = await Promise.all([
        db.getAll('orders'), db.getAll('products'), db.getAll('categories')
    ]);
    const byStatus = {};
    orders.forEach(o => { byStatus[o.status] = (byStatus[o.status] || 0) + 1; });
    const byCategory = {};
    orders.forEach(o => {
        o.items.forEach(i => {
            const p = products.find(x => x.id === i.productId);
            if (p) {
                const cat = categories.find(c => c.id === p.category);
                const catName = cat ? (typeof cat.name === 'object' ? cat.name.ru : cat.name) : '—';
                byCategory[catName] = (byCategory[catName] || 0) + i.quantity;
            }
        });
    });
    const maxCat = Math.max(...Object.values(byCategory), 1);
    const revenue = orders.reduce((s, o) => s + o.total, 0);

    c.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card"><div class="stat-card-label">Выручка</div><div class="stat-card-value" data-price-uzs="${revenue}">${currency.format(revenue)}</div></div>
            <div class="stat-card"><div class="stat-card-label">Заказов</div><div class="stat-card-value">${orders.length}</div></div>
            <div class="stat-card"><div class="stat-card-label">Средний чек</div><div class="stat-card-value" data-price-uzs="${orders.length ? revenue / orders.length : 0}">${currency.format(orders.length ? revenue / orders.length : 0)}</div></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
            <div class="admin-card">
                <div class="admin-card-head"><h2>По статусам</h2></div>
                <div class="admin-card-body">
                    ${Object.entries(byStatus).map(([s, n]) => `
                        <div class="chart-bar">
                            <div class="chart-bar-label">${(statusLabels[s] || {}).ru || s}</div>
                            <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${(n / orders.length * 100)}%"></div></div>
                            <div class="chart-bar-value">${n}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="admin-card">
                <div class="admin-card-head"><h2>По категориям</h2></div>
                <div class="admin-card-body">
                    ${Object.entries(byCategory).map(([cat, n]) => `
                        <div class="chart-bar">
                            <div class="chart-bar-label">${cat}</div>
                            <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${(n / maxCat * 100)}%"></div></div>
                            <div class="chart-bar-value">${n}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    currency.apply();
}

async function renderSettings(c) {
    c.innerHTML = `
        <div class="admin-card">
            <div class="admin-card-head"><h2>Валюта</h2></div>
            <div class="admin-card-body">
                <div class="form-group"><label>Курс отображения: 1 USD = UZS</label><input type="number" id="setRate" min="0.01" step="0.01" required value="${currency.getRate()}"></div>
                <button class="admin-btn primary" onclick="saveRate()">Сохранить курс</button>
                <p class="currency-note">Курс нужен только для пересчёта цен на сайте и не является актуальным банковским или рыночным курсом.</p>
            </div>
        </div>
        <div class="admin-card">
            <div class="admin-card-head"><h2>Данные</h2></div>
            <div class="admin-card-body">
                <div style="display:flex;gap:12px;flex-wrap:wrap">
                    <button class="admin-btn" onclick="exportData()">Экспорт JSON</button>
                    <button class="admin-btn" onclick="document.getElementById('importFile').click()">Импорт JSON</button>
                    <input type="file" id="importFile" accept=".json" style="display:none">
                    <button class="admin-btn danger" onclick="resetData()">Сбросить все данные</button>
                </div>
            </div>
        </div>
    `;
    document.getElementById('importFile').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const text = await file.text();
            const data = JSON.parse(text);
            await db.importAll(data);
            alert('Импорт выполнен');
            render();
        } catch (err) {
            alert('Ошибка импорта: ' + err.message);
        }
    });
}

window.saveRate = function() {
    const field = document.getElementById('setRate');
    const rate = Number(field.value);
    if (!field.reportValidity() || !Number.isFinite(rate) || rate <= 0) return;
    try {
        currency.setRate(rate);
        document.getElementById('currencyRateDisplay').textContent = rate.toLocaleString('ru-RU');
        app.toast('Курс отображения сохранён', 'success');
    } catch (error) {
        console.error('Failed to save currency rate:', error);
        app.toast('Не удалось сохранить курс. Укажите число больше нуля.', 'error');
    }
};

window.exportData = async function() {
    const data = await db.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'furnitureflow-backup-' + new Date().toISOString().split('T')[0] + '.json';
    a.click();
    URL.revokeObjectURL(url);
};

window.resetData = async function() {
    if (!confirm('Все данные будут удалены и восстановлены начальные. Продолжить?')) return;
    await db.resetAll();
    alert('Данные сброшены');
    render();
};

function openModal(title, body, onSave) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = body;
    const foot = document.getElementById('modalFoot');
    foot.innerHTML = '';
    const cancel = document.createElement('button');
    cancel.className = 'admin-btn';
    cancel.textContent = 'Отмена';
    cancel.onclick = closeModal;
    const save = document.createElement('button');
    save.className = 'admin-btn primary';
    save.textContent = 'Сохранить';
    save.onclick = onSave;
    foot.appendChild(cancel);
    foot.appendChild(save);
    document.getElementById('modalBackdrop').classList.add('active');
}

function closeModal() {
    document.getElementById('modalBackdrop').classList.remove('active');
}

init();