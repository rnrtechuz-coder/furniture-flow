// assets/js/catalog.js
import app from './app.js';
import { db } from './core/db.js';
import { i18n } from './core/i18n.js';
import { currency } from './core/currency.js';

let allProducts = [];
let allCategories = [];
let filters = { categories: [], materials: [], styles: [], priceMin: null, priceMax: null, search: '', sort: 'popular' };

async function init() {
    await app.ready;
    allProducts = await db.getAll('products');
    allCategories = await db.getAll('categories');
    renderFilterOptions();
    applyUrlParams();
    render();
    bindEvents();
}

function applyUrlParams() {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    if (cat) filters.categories = [cat];
}

function renderFilterOptions() {
    const catBox = document.getElementById('categoryFilters');
    const matBox = document.getElementById('materialFilters');
    const styleBox = document.getElementById('styleFilters');

    if (catBox) {
        catBox.innerHTML = allCategories.map(c => {
            const name = typeof c.name === 'object' ? (c.name[i18n.getLang()] || c.name.ru) : c.name;
            return `<label class="filter-option"><input type="checkbox" value="${c.id}" class="category-filter" ${filters.categories.includes(c.id) ? 'checked' : ''}> ${name}</label>`;
        }).join('');
    }

    const materials = [...new Set(allProducts.map(p => {
        const m = typeof p.materials === 'object' ? (p.materials[i18n.getLang()] || p.materials.ru) : p.materials;
        return m;
    }).filter(Boolean))];
    if (matBox) {
        matBox.innerHTML = materials.map(m => `<label class="filter-option"><input type="checkbox" value="${m}" class="material-filter"> ${m}</label>`).join('');
    }

    const styles = [...new Set(allProducts.map(p => {
        const s = typeof p.style === 'object' ? (p.style[i18n.getLang()] || p.style.ru) : p.style;
        return s;
    }).filter(Boolean))];
    if (styleBox) {
        styleBox.innerHTML = styles.map(s => `<label class="filter-option"><input type="checkbox" value="${s}" class="style-filter"> ${s}</label>`).join('');
    }
}

function bindEvents() {
    document.getElementById('searchInput')?.addEventListener('input', e => {
        filters.search = e.target.value.toLowerCase();
        render();
    });
    document.getElementById('sortSelect')?.addEventListener('change', e => {
        filters.sort = e.target.value;
        render();
    });
    document.getElementById('priceMin')?.addEventListener('input', e => {
        filters.priceMin = e.target.value ? parseFloat(e.target.value) : null;
        render();
    });
    document.getElementById('priceMax')?.addEventListener('input', e => {
        filters.priceMax = e.target.value ? parseFloat(e.target.value) : null;
        render();
    });
    document.getElementById('resetFilters')?.addEventListener('click', () => {
        filters = { categories: [], materials: [], styles: [], priceMin: null, priceMax: null, search: '', sort: 'popular' };
        document.querySelectorAll('.filter-option input').forEach(i => i.checked = false);
        document.getElementById('priceMin').value = '';
        document.getElementById('priceMax').value = '';
        document.getElementById('searchInput').value = '';
        render();
    });
    document.getElementById('catalogFilters')?.addEventListener('change', e => {
        if (e.target.classList.contains('category-filter')) {
            filters.categories = [...document.querySelectorAll('.category-filter:checked')].map(i => i.value);
            render();
        }
        if (e.target.classList.contains('material-filter')) {
            filters.materials = [...document.querySelectorAll('.material-filter:checked')].map(i => i.value);
            render();
        }
        if (e.target.classList.contains('style-filter')) {
            filters.styles = [...document.querySelectorAll('.style-filter:checked')].map(i => i.value);
            render();
        }
    });
}

function getFiltered() {
    let result = [...allProducts];
    if (filters.categories.length) result = result.filter(p => filters.categories.includes(p.category));
    if (filters.materials.length) {
        result = result.filter(p => {
            const m = typeof p.materials === 'object' ? (p.materials[i18n.getLang()] || p.materials.ru) : p.materials;
            return filters.materials.includes(m);
        });
    }
    if (filters.styles.length) {
        result = result.filter(p => {
            const s = typeof p.style === 'object' ? (p.style[i18n.getLang()] || p.style.ru) : p.style;
            return filters.styles.includes(s);
        });
    }
    if (filters.priceMin !== null) result = result.filter(p => p.price >= filters.priceMin);
    if (filters.priceMax !== null) result = result.filter(p => p.price <= filters.priceMax);
    if (filters.search) {
        result = result.filter(p => {
            const name = typeof p.name === 'object' ? Object.values(p.name).join(' ') : p.name;
            return name.toLowerCase().includes(filters.search);
        });
    }
    switch (filters.sort) {
        case 'price-asc': result.sort((a, b) => a.price - b.price); break;
        case 'price-desc': result.sort((a, b) => b.price - a.price); break;
        case 'name': result.sort((a, b) => {
            const an = typeof a.name === 'object' ? (a.name[i18n.getLang()] || a.name.ru) : a.name;
            const bn = typeof b.name === 'object' ? (b.name[i18n.getLang()] || b.name.ru) : b.name;
            return an.localeCompare(bn);
        }); break;
        default: result.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));
    }
    return result;
}

function render() {
    const grid = document.getElementById('productsGrid');
    const empty = document.getElementById('catalogEmpty');
    if (!grid) return;
    const items = getFiltered();
    if (items.length === 0) {
        grid.innerHTML = '';
        if (empty) empty.style.display = 'block';
        return;
    }
    if (empty) empty.style.display = 'none';
    grid.innerHTML = items.map(p => productCard(p)).join('');
}

function productCard(p) {
    const name = typeof p.name === 'object' ? (p.name[i18n.getLang()] || p.name.ru) : p.name;
    const catName = getCategoryName(p.category);
    const isFav = app.isFavorite(p.id);
    return `
        <div class="product-card" onclick="location.href='product.html?id=${p.id}'">
            <div class="product-card-image">
                <img src="${p.images[0]}" alt="${name}" loading="lazy">
                <button class="product-card-fav ${isFav ? 'active' : ''}" onclick="event.stopPropagation(); toggleFav('${p.id}', this)">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                </button>
            </div>
            <div class="product-card-category">${catName}</div>
            <h3 class="product-card-title">${name}</h3>
            <div class="product-card-price" data-price-uzs="${p.price}">${currency.format(p.price)}</div>
        </div>
    `;
}

function getCategoryName(id) {
    const cat = allCategories.find(c => c.id === id);
    if (!cat) return '';
    return typeof cat.name === 'object' ? (cat.name[i18n.getLang()] || cat.name.ru) : cat.name;
}

window.toggleFav = function(id, btn) {
    const added = app.toggleFavorite(id);
    btn.classList.toggle('active', added);
    const svg = btn.querySelector('svg path');
    if (svg) svg.setAttribute('fill', added ? 'currentColor' : 'none');
};

init();
i18n.onChange(() => {
    renderFilterOptions();
    render();
});
currency.onChange(() => render());