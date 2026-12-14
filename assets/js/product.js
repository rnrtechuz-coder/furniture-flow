// assets/js/product.js
import app from './app.js';
import { db } from './core/db.js';
import { i18n } from './core/i18n.js';
import { currency } from './core/currency.js';

let currentProduct = null;
let quantity = 1;

async function init() {
    await app.ready;
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (!id) { location.href = 'catalog.html'; return; }
    currentProduct = await db.get('products', id);
    if (!currentProduct) { location.href = 'catalog.html'; return; }
    render();
}

function render() {
    const c = document.getElementById('productContainer');
    if (!c) return;
    const p = currentProduct;
    const name = typeof p.name === 'object' ? (p.name[i18n.getLang()] || p.name.ru) : p.name;
    const desc = typeof p.description === 'object' ? (p.description[i18n.getLang()] || p.description.ru) : p.description;
    const mat = typeof p.materials === 'object' ? (p.materials[i18n.getLang()] || p.materials.ru) : p.materials;
    const style = typeof p.style === 'object' ? (p.style[i18n.getLang()] || p.style.ru) : p.style;
    const isFav = app.isFavorite(p.id);

    c.innerHTML = `
        <div class="product-detail">
            <div class="product-gallery">
                <div class="gallery-main"><img id="mainImage" src="${p.images[0]}" alt="${name}"></div>
                ${p.images.length > 1 ? `<div class="gallery-thumbs">${p.images.map((img, i) => `<button class="thumb ${i === 0 ? 'active' : ''}" onclick="switchImage('${img}', this)"><img src="${img}" alt=""></button>`).join('')}</div>` : ''}
            </div>
            <div class="product-info">
                <div class="product-meta">
                    <span class="product-sku">${i18n.getLang() === 'en' ? 'SKU' : i18n.getLang() === 'uz' ? 'Artikul' : 'Артикул'}: ${p.sku}</span>
                    <button class="favorite-btn ${isFav ? 'active' : ''}" onclick="toggleFavProduct()">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                    </button>
                </div>
                <h1 class="product-title">${name}</h1>
                <div class="product-price" data-price-uzs="${p.price}">${currency.format(p.price)}</div>
                <p class="product-description">${desc}</p>
                <div class="product-specs">
                    <div class="spec-item"><span class="spec-label">${i18n.getLang() === 'en' ? 'Dimensions' : i18n.getLang() === 'uz' ? 'O\'lchamlar' : 'Размеры'}</span><span class="spec-value">${p.dimensions}</span></div>
                    <div class="spec-item"><span class="spec-label">${i18n.getLang() === 'en' ? 'Materials' : i18n.getLang() === 'uz' ? 'Materiallar' : 'Материалы'}</span><span class="spec-value">${mat}</span></div>
                    <div class="spec-item"><span class="spec-label">${i18n.getLang() === 'en' ? 'Style' : i18n.getLang() === 'uz' ? 'Uslub' : 'Стиль'}</span><span class="spec-value">${style}</span></div>
                    <div class="spec-item"><span class="spec-label">${i18n.getLang() === 'en' ? 'Production time' : i18n.getLang() === 'uz' ? 'Ishlab chiqarish muddati' : 'Срок изготовления'}</span><span class="spec-value">14–21 ${i18n.getLang() === 'en' ? 'days' : i18n.getLang() === 'uz' ? 'kun' : 'дней'}</span></div>
                </div>
                <div class="product-actions">
                    <div class="quantity-selector">
                        <button class="qty-btn" onclick="changeQty(-1)">−</button>
                        <input type="number" id="productQty" value="1" min="1" readonly>
                        <button class="qty-btn" onclick="changeQty(1)">+</button>
                    </div>
                    <button class="btn btn-dark" onclick="addToCart()" style="flex:1">${i18n.t('cart.checkout').replace('Оформить заказ', i18n.getLang() === 'en' ? 'Add to cart' : i18n.getLang() === 'uz' ? 'Savatga' : 'В корзину')}</button>
                </div>
                <a href="configurator.html" class="link-arrow" style="display:block;margin-top:16px">${i18n.getLang() === 'en' ? 'Order custom size →' : i18n.getLang() === 'uz' ? 'Individual o\'lcham buyurtma →' : 'Заказать индивидуальный размер →'}</a>
            </div>
        </div>
    `;
}

window.switchImage = function(src, btn) {
    document.getElementById('mainImage').src = src;
    document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
};

window.changeQty = function(delta) {
    quantity = Math.max(1, quantity + delta);
    document.getElementById('productQty').value = quantity;
};

window.toggleFavProduct = function() {
    const added = app.toggleFavorite(currentProduct.id);
    const btn = document.querySelector('.favorite-btn');
    btn.classList.toggle('active', added);
    const svg = btn.querySelector('svg path');
    if (svg) svg.setAttribute('fill', added ? 'currentColor' : 'none');
};

window.addToCart = function() {
    app.addToCart({
        id: currentProduct.id,
        sku: currentProduct.sku,
        name: currentProduct.name,
        price: currentProduct.price,
        images: currentProduct.images
    }, quantity);
};

init();
i18n.onChange(() => render());
currency.onChange(() => render());