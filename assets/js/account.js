// assets/js/account.js
import app from './app.js';
import { db } from './core/db.js';
import { i18n } from './core/i18n.js';
import { currency } from './core/currency.js';
import { statusLabels } from './core/data.js';

let currentTab = 'orders';

async function init() {
    await app.ready;
    document.querySelectorAll('#accountNav a').forEach(a => {
        a.addEventListener('click', (e) => {
            e.preventDefault();
            currentTab = a.dataset.tab;
            document.querySelectorAll('#accountNav a').forEach(x => x.classList.remove('active'));
            a.classList.add('active');
            renderTab();
        });
    });
    renderTab();
}

async function renderTab() {
    const panel = document.getElementById('accountPanel');
    if (!panel) return;
    if (currentTab === 'orders') {
        const profile = JSON.parse(localStorage.getItem('profile') || '{}');
        const orders = (await db.getAll('orders')).filter(order =>
            !profile.phone || normalizePhone(order.customerPhone) === normalizePhone(profile.phone)
        );
        if (orders.length === 0) {
            panel.innerHTML = `<div class="account-demo"><h3>${i18n.t('account.noOrders')}</h3><a href="#" class="btn btn-dark" data-open-profile style="margin-top:16px">${i18n.t('account.profile')}</a></div>`;
            panel.querySelector('[data-open-profile]')?.addEventListener('click', event => {
                event.preventDefault();
                document.querySelector('#accountNav [data-tab="profile"]')?.click();
            });
            return;
        }
        panel.innerHTML = `
            <h2 style="font-family:var(--font-serif);margin-bottom:24px">${i18n.t('account.orders')}</h2>
            <div class="admin-table-wrap"><table class="admin-table">
                <thead><tr><th>ID</th><th>${i18n.getLang() === 'en' ? 'Date' : i18n.getLang() === 'uz' ? 'Sana' : 'Дата'}</th><th>${i18n.t('cart.total')}</th><th>${i18n.getLang() === 'en' ? 'Status' : i18n.getLang() === 'uz' ? 'Holat' : 'Статус'}</th></tr></thead>
                <tbody>${orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(o => `
                    <tr>
                        <td>${o.id}</td>
                        <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                        <td data-price-uzs="${o.total}">${currency.format(o.total)}</td>
                        <td><span class="status-badge status-${o.status}">${(statusLabels[o.status] || {})[i18n.getLang()] || o.status}</span></td>
                    </tr>
                `).join('')}</tbody>
            </table></div>
        `;
    } else if (currentTab === 'custom') {
        const profile = JSON.parse(localStorage.getItem('profile') || '{}');
        const customs = (await db.getAll('customOrders')).filter(order =>
            !profile.phone || normalizePhone(order.customerPhone) === normalizePhone(profile.phone)
        );
        if (customs.length === 0) {
            panel.innerHTML = `<div class="account-demo"><h3>${i18n.getLang() === 'en' ? 'No requests yet' : i18n.getLang() === 'uz' ? 'Arizalar yo\'q' : 'Заявок пока нет'}</h3><a href="configurator.html" class="btn btn-dark" style="margin-top:16px">${i18n.t('custom.cta')}</a></div>`;
            return;
        }
        panel.innerHTML = `
            <h2 style="font-family:var(--font-serif);margin-bottom:24px">${i18n.t('account.custom')}</h2>
            <div class="admin-table-wrap"><table class="admin-table">
                <thead><tr><th>ID</th><th>${i18n.getLang() === 'en' ? 'Type' : i18n.getLang() === 'uz' ? 'Tur' : 'Тип'}</th><th>${i18n.t('cart.total')}</th><th>${i18n.getLang() === 'en' ? 'Status' : 'Статус'}</th></tr></thead>
                <tbody>${customs.map(o => `
                    <tr>
                        <td>${o.id}</td>
                        <td>${o.type || '—'}</td>
                        <td data-price-uzs="${o.estimatedPrice || 0}">${currency.format(o.estimatedPrice || 0)}</td>
                        <td><span class="status-badge status-${o.status}">${(statusLabels[o.status] || {})[i18n.getLang()] || o.status}</span></td>
                    </tr>
                `).join('')}</tbody>
            </table></div>
        `;
    } else if (currentTab === 'favorites') {
        const products = await db.getAll('products');
        const favs = products.filter(p => app.isFavorite(p.id));
        if (favs.length === 0) {
            panel.innerHTML = `<div class="account-demo"><h3>${i18n.t('account.noFavorites')}</h3><a href="catalog.html" class="btn btn-dark" style="margin-top:16px">${i18n.t('cart.goCatalog')}</a></div>`;
            return;
        }
        panel.innerHTML = `
            <h2 style="font-family:var(--font-serif);margin-bottom:24px">${i18n.t('account.favorites')}</h2>
            <div class="products-grid">${favs.map(p => {
                const name = typeof p.name === 'object' ? (p.name[i18n.getLang()] || p.name.ru) : p.name;
                return `
                    <div class="product-card" onclick="location.href='product.html?id=${p.id}'">
                        <div class="product-card-image"><img src="${p.images[0]}" alt="${name}" loading="lazy"></div>
                        <h3 class="product-card-title">${name}</h3>
                        <div class="product-card-price" data-price-uzs="${p.price}">${currency.format(p.price)}</div>
                    </div>
                `;
            }).join('')}</div>
        `;
    } else if (currentTab === 'profile') {
        const profile = JSON.parse(localStorage.getItem('profile') || '{}');
        panel.innerHTML = `
            <h2 style="font-family:var(--font-serif);margin-bottom:24px">${i18n.t('account.profile')}</h2>
            <form class="account-profile-form" id="profileForm">
                <p class="account-profile-note">${i18n.t('account.demoText')}</p>
                <div class="form-group"><label>${i18n.t('cart.name')}</label><input type="text" name="name" value="${escapeHtml(profile.name || '')}" required></div>
                <div class="form-group"><label>${i18n.t('cart.phone')}</label><input type="tel" name="phone" value="${escapeHtml(profile.phone || '')}" required></div>
                <div class="form-group"><label>Email</label><input type="email" name="email" value="${escapeHtml(profile.email || '')}"></div>
                <button class="btn btn-dark" type="submit">${i18n.getLang() === 'en' ? 'Save profile' : i18n.getLang() === 'uz' ? 'Profilni saqlash' : 'Сохранить профиль'}</button>
            </form>
        `;
        document.getElementById('profileForm')?.addEventListener('submit', event => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            localStorage.setItem('profile', JSON.stringify({
                name: formData.get('name'),
                phone: formData.get('phone'),
                email: formData.get('email')
            }));
            app.toast(i18n.getLang() === 'en' ? 'Profile saved' : i18n.getLang() === 'uz' ? 'Profil saqlandi' : 'Профиль сохранён', 'success');
        });
    }
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}

function normalizePhone(value) {
    return String(value || '').replace(/\D/g, '');
}

init();
i18n.onChange(() => renderTab());
currency.onChange(() => renderTab());