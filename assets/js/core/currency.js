// assets/js/core/currency.js

export class Currency {
    constructor() {
        this.current = localStorage.getItem('currency') || 'UZS';
        this.rate = parseFloat(localStorage.getItem('currencyRate')) || 12000; // 1 USD = 12000 UZS
        this.listeners = [];
    }

    set(currency) {
        if (currency !== 'UZS' && currency !== 'USD') return;
        this.current = currency;
        localStorage.setItem('currency', currency);
        this.apply();
        this.listeners.forEach(fn => fn(currency));
    }

    setRate(rate) {
        const parsedRate = Number(rate);
        if (!Number.isFinite(parsedRate) || parsedRate <= 0) {
            throw new RangeError('Currency rate must be a positive number.');
        }
        this.rate = parsedRate;
        localStorage.setItem('currencyRate', this.rate);
        this.apply();
        this.listeners.forEach(fn => fn(this.current));
    }

    get() {
        return this.current;
    }

    getRate() {
        return this.rate;
    }

    // Пересчёт из UZS в текущую валюту
    convert(priceUZS) {
        if (this.current === 'USD') {
            return priceUZS / this.rate;
        }
        return priceUZS;
    }

    // Форматирование цены
    format(priceUZS) {
        const value = this.convert(priceUZS);
        if (this.current === 'USD') {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(value);
        }
        return new Intl.NumberFormat('ru-RU', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value) + ' сум';
    }

    // Формат коротко (для аналитики)
    formatShort(priceUZS) {
        const value = this.convert(priceUZS);
        if (this.current === 'USD') {
            if (value >= 1000000) return '$' + (value / 1000000).toFixed(1) + 'M';
            if (value >= 1000) return '$' + (value / 1000).toFixed(0) + 'K';
            return '$' + Math.round(value);
        }
        if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M сўм';
        if (value >= 1000) return (value / 1000).toFixed(0) + 'K сўм';
        return Math.round(value) + ' сўм';
    }

    // Применить ко всем элементам с data-price-uzs
    apply() {
        document.querySelectorAll('[data-price-uzs]').forEach(el => {
            const priceUZS = parseFloat(el.getAttribute('data-price-uzs'));
            if (!isNaN(priceUZS)) {
                el.textContent = this.format(priceUZS);
            }
        });
        // Обновить активную кнопку
        document.querySelectorAll('#currencyToggle button').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.currency === this.current);
            btn.setAttribute('aria-pressed', btn.dataset.currency === this.current ? 'true' : 'false');
        });
    }

    onChange(fn) {
        this.listeners.push(fn);
    }
}

export const currency = new Currency();