import app from './app.js';
import { db } from './core/db.js';
import { i18n } from './core/i18n.js';
import { currency } from './core/currency.js';

async function renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    if (!grid) return;
    const [categories, products] = await Promise.all([db.getAll('categories'), db.getAll('products')]);
    grid.innerHTML = categories.map(category => {
        const count = products.filter(product => product.category === category.id).length;
        const name = localized(category.name);
        const countLabel = i18n.getLang() === 'en' ? 'items' : i18n.getLang() === 'uz' ? 'ta' : 'товаров';
        return `
            <a href="catalog.html?category=${encodeURIComponent(category.id)}" class="category-card">
                <img src="${escapeHtml(category.image)}" alt="${escapeHtml(name)}" loading="lazy">
                <div class="category-card-content">
                    <h3 class="category-card-title">${escapeHtml(name)}</h3>
                    <div class="category-card-count">${count} ${countLabel}</div>
                </div>
            </a>
        `;
    }).join('');
}

async function renderPopular() {
    const grid = document.getElementById('popularProducts');
    if (!grid) return;
    const products = await db.getAll('products');
    grid.innerHTML = products.filter(product => product.popular).slice(0, 8).map(productCard).join('');
}

async function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;
    const projects = await db.getAll('projects');
    grid.innerHTML = projects.slice(0, 3).map(project => {
        const title = localized(project.title);
        const location = localized(project.location);
        return `
            <article class="project-card">
                <img src="${escapeHtml(project.image)}" alt="${escapeHtml(title)}" loading="lazy">
                <div class="project-card-content">
                    <h3 class="project-card-title">${escapeHtml(title)}</h3>
                    <div class="project-card-location">${escapeHtml(location)} · ${escapeHtml(project.area)} · ${escapeHtml(project.year)}</div>
                </div>
            </article>
        `;
    }).join('');
}

async function renderReviews() {
    const grid = document.getElementById('reviewsGrid');
    if (!grid) return;
    const reviews = (await db.getAll('reviews')).filter(review => review.approved === true).slice(0, 6);
    grid.innerHTML = reviews.map(review => `
        <article class="review-card">
            <div class="review-stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
            <p class="review-quote">"${escapeHtml(review.text)}"</p>
            <div class="review-author">
                <div class="review-avatar">${escapeHtml(review.name.charAt(0))}</div>
                <div>
                    <div class="review-name">${escapeHtml(review.name)}</div>
                    <div class="review-meta">${new Date(review.date).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })}</div>
                </div>
            </div>
            ${review.demo ? '<div class="review-demo">Демонстрационные данные</div>' : ''}
        </article>
    `).join('');
}

function productCard(product) {
    const name = localized(product.name);
    const favorite = app.isFavorite(product.id);
    return `
        <article class="product-card" onclick="location.href='product.html?id=${encodeURIComponent(product.id)}'">
            <div class="product-card-image">
                <img src="${escapeHtml(product.images[0])}" alt="${escapeHtml(name)}" loading="lazy">
                <button class="product-card-fav ${favorite ? 'active' : ''}" onclick="event.stopPropagation(); toggleFav('${escapeHtml(product.id)}', this)" aria-label="Favorite">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="${favorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                </button>
            </div>
            <div class="product-card-category">${escapeHtml(categoryName(product.category))}</div>
            <h3 class="product-card-title">${escapeHtml(name)}</h3>
            <div class="product-card-price" data-price-uzs="${product.price}">${currency.format(product.price)}</div>
        </article>
    `;
}

function categoryName(id) {
    const keyByCategory = {
        divany: 'cat.sofas', krovati: 'cat.beds', stoly: 'cat.tables',
        kuhni: 'cat.kitchens', stulya: 'nav.catalog', shkafy: 'nav.catalog',
        gostinaya: 'nav.catalog', spalnya: 'nav.catalog', ofis: 'nav.catalog', zakaz: 'nav.configurator'
    };
    return i18n.t(keyByCategory[id] || 'nav.catalog');
}

function localized(value) {
    return typeof value === 'object' ? (value[i18n.getLang()] || value.ru || value.en || '') : value;
}

function locale() {
    return { ru: 'ru-RU', uz: 'uz-UZ', en: 'en-US' }[i18n.getLang()] || 'ru-RU';
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}

window.toggleFav = function(id, button) {
    const added = app.toggleFavorite(id);
    button.classList.toggle('active', added);
    const path = button.querySelector('svg path');
    if (path) path.setAttribute('fill', added ? 'currentColor' : 'none');
};

const calcForm = document.getElementById('calcForm');
if (calcForm) {
    const areaInput = calcForm.elements.namedItem('area');
    const typeInput = calcForm.elements.namedItem('type');
    const estimate = document.getElementById('calcEstimate');
    const rates = { wardrobe: 4500000, kitchen: 7000000, closet: 5000000, hallway: 3200000, other: 4000000 };
    const updateEstimate = () => {
        const area = Number(areaInput.value);
        const price = area > 0 ? Math.round(area * (rates[typeInput.value] || rates.other)) : 0;
        if (estimate) {
            estimate.textContent = price ? currency.format(price) : '—';
            if (price) estimate.dataset.priceUzs = String(price);
            else delete estimate.dataset.priceUzs;
        }
    };
    areaInput?.addEventListener('input', updateEstimate);
    typeInput?.addEventListener('change', updateEstimate);
    currency.onChange(updateEstimate);
    calcForm.addEventListener('submit', async event => {
        event.preventDefault();
        const formData = new FormData(calcForm);
        const area = Number(formData.get('area'));
        if (!Number.isFinite(area) || area <= 0) {
            areaInput?.setCustomValidity('Укажите площадь больше нуля');
            areaInput?.reportValidity();
            return;
        }
        areaInput?.setCustomValidity('');
        const type = String(formData.get('type'));
        const request = {
            id: `CUST-ORD-${Date.now()}`,
            customerName: formData.get('name'),
            customerPhone: formData.get('phone'),
            type,
            area,
            estimatedPrice: Math.round(area * (rates[type] || rates.other)),
            status: 'new',
            comment: 'Заявка с главной страницы. Предварительный расчёт.',
            createdAt: new Date().toISOString(),
            currency: currency.get(),
            rate: currency.getRate()
        };
        try {
            await db.add('customOrders', request);
            localStorage.setItem('profile', JSON.stringify({
                name: request.customerName,
                phone: request.customerPhone,
                email: ''
            }));
            calcForm.reset();
            updateEstimate();
            app.toast(i18n.t('msg.requestSent'), 'success');
        } catch (error) {
            console.error('Failed to submit project estimate:', error);
            app.toast('Не удалось отправить заявку. Попробуйте ещё раз.', 'error');
        }
    });
}

function renderHome() {
    return Promise.all([renderCategories(), renderPopular(), renderProjects(), renderReviews()]);
}

app.ready.then(renderHome).catch(error => {
    console.error('Failed to render home page:', error);
    app.toast('Не удалось загрузить содержимое страницы.', 'error');
});
i18n.onChange(renderHome);
