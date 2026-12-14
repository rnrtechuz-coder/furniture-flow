// assets/js/cart.js
import app from './app.js';
import { db } from './core/db.js';
import { i18n } from './core/i18n.js';
import { currency } from './core/currency.js';

async function init() {
    await app.ready;
    render();
    bindEvents();
}

function render() {
    const c = document.getElementById('cartContainer');
    if (!c) return;
    const items = app.cart;
    if (items.length === 0) {
        c.innerHTML = `
            <div class="cart-empty">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M6 2l-2 4v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6l-2-4H6z"/><path d="M4 6h16"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                <h2>${i18n.t('cart.empty')}</h2>
                <p>${i18n.t('cart.emptyText')}</p>
                <a href="catalog.html" class="btn btn-dark">${i18n.t('cart.goCatalog')}</a>
            </div>
        `;
        return;
    }
    const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
    c.innerHTML = `
        <div class="cart-layout">
            <div class="cart-items">
                ${items.map(item => {
                    const name = typeof item.name === 'object' ? (item.name[i18n.getLang()] || item.name.ru) : item.name;
                    return `
                        <div class="cart-item">
                            <img src="${item.image}" alt="${name}">
                            <div class="cart-item-info">
                                <h3>${name}</h3>
                                <p class="cart-item-sku">${i18n.getLang() === 'en' ? 'SKU' : i18n.getLang() === 'uz' ? 'Artikul' : 'Артикул'}: ${item.sku}</p>
                                <div class="cart-item-price" data-price-uzs="${item.price}">${currency.format(item.price)}</div>
                            </div>
                            <div class="cart-item-quantity">
                                <button class="qty-btn" onclick="updateQty('${item.id}', -1)">−</button>
                                <span style="padding:0 14px">${item.quantity}</span>
                                <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
                            </div>
                            <button class="cart-item-remove" onclick="removeItem('${item.id}')">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                            </button>
                        </div>
                    `;
                }).join('')}
            </div>
            <div class="cart-summary">
                <h2>${i18n.t('cart.total')}</h2>
                <div class="summary-row">
                    <span>${items.reduce((s, i) => s + i.quantity, 0)} ${i18n.getLang() === 'en' ? 'items' : i18n.getLang() === 'uz' ? 'ta' : 'товаров'}</span>
                    <span class="summary-total" data-price-uzs="${total}">${currency.format(total)}</span>
                </div>
                <form class="checkout-form" id="checkoutForm">
                    <div class="form-group"><label>${i18n.t('cart.name')}</label><input type="text" name="name" required></div>
                    <div class="form-group"><label>${i18n.t('cart.phone')}</label><input type="tel" name="phone" placeholder="+998 (__) ___-__-__" required></div>
                    <div class="form-group"><label>${i18n.t('cart.address')}</label><input type="text" name="address"></div>
                    <div class="form-group"><label>${i18n.t('cart.comment')}</label><textarea name="comment" rows="3"></textarea></div>
                    <button type="submit" class="btn btn-dark btn-full">${i18n.t('cart.checkout')}</button>
                </form>
            </div>
        </div>
    `;
    bindEvents();
}

function bindEvents() {
    const form = document.getElementById('checkoutForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fd = new FormData(form);
            const order = {
                id: 'ORD-' + Date.now(),
                customerId: 'CUST-' + Date.now(),
                customerName: fd.get('name'),
                customerPhone: fd.get('phone'),
                items: app.cart.map(i => ({ productId: i.id, name: typeof i.name === 'object' ? (i.name.ru) : i.name, quantity: i.quantity, price: i.price })),
                total: app.cart.reduce((s, i) => s + i.price * i.quantity, 0),
                currency: currency.get(),
                rate: currency.getRate(),
                status: 'new',
                createdAt: new Date().toISOString(),
                address: fd.get('address') || '',
                comment: fd.get('comment') || ''
            };
            try {
                await db.add('orders', order);
                localStorage.setItem('profile', JSON.stringify({
                    name: order.customerName,
                    phone: order.customerPhone,
                    email: JSON.parse(localStorage.getItem('profile') || '{}').email || ''
                }));
                app.cart = [];
                localStorage.setItem('cart', '[]');
                app.updateCartCount();
                const c = document.getElementById('cartContainer');
                c.innerHTML = `
                    <div class="success-screen">
                        <div class="success-icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 7L9 18l-5-5"/></svg></div>
                        <h1>${i18n.t('msg.orderSuccess')}</h1>
                        <div class="order-number">${order.id}</div>
                        <p>${i18n.getLang() === 'en' ? 'We will contact you shortly to confirm the order.' : i18n.getLang() === 'uz' ? 'Buyurtmani tasdiqlash uchun tez orada siz bilan bog\'lanamiz.' : 'Мы свяжемся с вами в ближайшее время для подтверждения заказа.'}</p>
                        <a href="account.html" class="btn btn-dark">${i18n.t('account.orders')}</a>
                    </div>
                `;
            } catch (error) {
                console.error('Failed to place order:', error);
                app.toast('Не удалось оформить заказ. Проверьте данные и попробуйте ещё раз.', 'error');
            }
        });
    }
}

window.updateQty = function(id, delta) {
    const item = app.cart.find(i => i.id === id);
    if (!item) return;
    item.quantity = Math.max(1, item.quantity + delta);
    localStorage.setItem('cart', JSON.stringify(app.cart));
    app.updateCartCount();
    render();
};

window.removeItem = function(id) {
    app.cart = app.cart.filter(i => i.id !== id);
    localStorage.setItem('cart', JSON.stringify(app.cart));
    app.updateCartCount();
    render();
};

init();
i18n.onChange(() => render());
currency.onChange(() => render());