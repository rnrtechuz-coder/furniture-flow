import { db } from './core/db.js';
import { i18n } from './core/i18n.js';
import { currency } from './core/currency.js';

class App {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart') || '[]');
        this.favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        this.ready = db.seedIfEmpty();
        this.ready.then(() => {
            i18n.apply();
            this.bindNavigation();
            this.bindCurrency();
            const lang = i18n.getLang();
            const langButton = document.querySelector(`#langDropdown [data-lang="${lang}"]`);
            if (langButton) {
                document.getElementById('langCode').textContent = lang.toUpperCase();
                const flag = document.getElementById('langFlag');
                if (flag) flag.className = `lang-flag flag-${lang}`;
                document.querySelectorAll('#langDropdown [data-lang]').forEach(option => {
                    option.classList.toggle('active', option === langButton);
                });
            }
            currency.apply();
            this.updateCartCount();
            this.bindReveal();
        }).catch(error => {
            console.error('FurnitureFlow initialization failed:', error);
            this.toast('Не удалось загрузить данные. Обновите страницу или проверьте настройки браузера.', 'error');
        });
    }

    bindNavigation() {
        const toggle = document.getElementById('navbarToggle');
        const menu = document.getElementById('navbarMenu');
        toggle?.addEventListener('click', () => {
            toggle.classList.toggle('active');
            menu?.classList.toggle('active');
        });

        document.querySelectorAll('#langDropdown [data-lang]').forEach(button => {
            button.addEventListener('click', () => {
                i18n.setLang(button.dataset.lang);
                document.getElementById('langCode').textContent = button.dataset.lang.toUpperCase();
                const flag = document.getElementById('langFlag');
                if (flag) flag.className = `lang-flag flag-${button.dataset.lang}`;
                document.querySelectorAll('#langDropdown [data-lang]').forEach(option => {
                    option.classList.toggle('active', option === button);
                });
            });
        });

        const dropdown = document.getElementById('langDropdown');
        dropdown?.querySelector('.lang-current')?.addEventListener('click', () => {
            dropdown.classList.toggle('open');
        });
        document.addEventListener('click', event => {
            if (dropdown && !dropdown.contains(event.target)) dropdown.classList.remove('open');
        });
        window.addEventListener('scroll', () => {
            document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 24);
        }, { passive: true });
    }

    bindCurrency() {
        document.querySelectorAll('#currencyToggle [data-currency]').forEach(button => {
            button.addEventListener('click', () => currency.set(button.dataset.currency));
            button.title = i18n.t('currency.note');
        });
        currency.onChange(() => currency.apply());
        i18n.onChange(() => {
            document.querySelectorAll('#currencyToggle [data-currency]').forEach(button => {
                button.title = i18n.t('currency.note');
            });
        });
    }

    bindReveal() {
        const sections = document.querySelectorAll('.reveal');
        if (!('IntersectionObserver' in window)) {
            sections.forEach(section => section.classList.add('visible'));
            return;
        }
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });
        sections.forEach(section => observer.observe(section));
    }

    isFavorite(id) {
        return this.favorites.includes(id);
    }

    toggleFavorite(id) {
        if (this.isFavorite(id)) {
            this.favorites = this.favorites.filter(item => item !== id);
        } else {
            this.favorites.push(id);
        }
        localStorage.setItem('favorites', JSON.stringify(this.favorites));
        return this.isFavorite(id);
    }

    addToCart(product, quantity = 1) {
        const item = this.cart.find(entry => entry.id === product.id);
        if (item) item.quantity += quantity;
        else this.cart.push({
            id: product.id,
            sku: product.sku,
            name: product.name,
            price: product.price,
            image: product.images[0],
            quantity
        });
        localStorage.setItem('cart', JSON.stringify(this.cart));
        this.updateCartCount();
    }

    updateCartCount() {
        const count = this.cart.reduce((total, item) => total + item.quantity, 0);
        const counter = document.getElementById('cartCount');
        if (counter) {
            counter.textContent = count ? String(count) : '';
            counter.dataset.count = String(count);
        }
    }

    toast(message, type = 'success') {
        let container = document.getElementById('toastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toastContainer';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);
        window.setTimeout(() => toast.remove(), 4000);
    }
}

const app = new App();
export default app;
