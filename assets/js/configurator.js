// assets/js/configurator.js
import app from './app.js';
import { db } from './core/db.js';
import { i18n } from './core/i18n.js';
import { currency } from './core/currency.js';

const config = {
    step: 1,
    type: null,
    width: 200, height: 240, depth: 60,
    material: null, surface: 'matte',
    color: null, extras: [],
    quantity: 1, deadline: '',
    name: '', phone: '', email: '', comment: ''
};

const materialMultipliers = { ldsp: 1, mdf: 1.4, wood: 2.2, veneer: 1.8, plastic: 1.1, glass: 1.6 };
const extraPrices = { mirror: 1500000, light: 800000, drawers: 1200000, pantograph: 900000, softclose: 600000, island: 3500000 };

async function init() {
    await app.ready;
    ['cfgWidth', 'cfgHeight', 'cfgDepth'].forEach(id => {
        const field = document.getElementById(id);
        if (field) field.value = config[id.replace('cfg', '').toLowerCase()];
    });
    bindEvents();
    updatePreview();
    updateSummary();
    // Установить минимальную дату - завтра
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 14);
    const deadline = document.getElementById('cfgDeadline');
    if (deadline) deadline.min = tomorrow.toISOString().split('T')[0];
}

function bindEvents() {
    document.querySelectorAll('#typeOptions .config-option').forEach(el => {
        el.addEventListener('click', () => {
            document.querySelectorAll('#typeOptions .config-option').forEach(o => o.classList.remove('selected'));
            el.classList.add('selected');
            config.type = el.dataset.value;
            updateSummary();
        });
    });
    document.querySelectorAll('#materialOptions .config-option').forEach(el => {
        el.addEventListener('click', () => {
            document.querySelectorAll('#materialOptions .config-option').forEach(o => o.classList.remove('selected'));
            el.classList.add('selected');
            config.material = el.dataset.value;
            updateSummary();
        });
    });
    document.querySelectorAll('#colorOptions .config-color').forEach(el => {
        el.addEventListener('click', () => {
            document.querySelectorAll('#colorOptions .config-color').forEach(o => o.classList.remove('selected'));
            el.classList.add('selected');
            config.color = el.dataset.value;
            updatePreview();
            updateSummary();
        });
    });
    document.querySelectorAll('#extrasOptions .config-option').forEach(el => {
        el.addEventListener('click', () => {
            el.classList.toggle('selected');
            const v = el.dataset.value;
            if (config.extras.includes(v)) config.extras = config.extras.filter(e => e !== v);
            else config.extras.push(v);
            updateSummary();
        });
    });
    ['cfgWidth', 'cfgHeight', 'cfgDepth'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', e => {
            const key = id.replace('cfg', '').toLowerCase();
            config[key] = parseFloat(e.target.value) || 0;
            updatePreview();
            updateSummary();
        });
    });
    document.getElementById('cfgSurface')?.addEventListener('change', e => {
        config.surface = e.target.value;
        updateSummary();
    });
    document.getElementById('cfgQuantity')?.addEventListener('input', e => {
        config.quantity = Math.max(1, parseInt(e.target.value) || 1);
        updateSummary();
    });
    document.getElementById('cfgDeadline')?.addEventListener('change', e => {
        config.deadline = e.target.value;
    });
    ['cfgName', 'cfgPhone', 'cfgEmail', 'cfgComment'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', e => {
            const key = id.replace('cfg', '').toLowerCase();
            config[key] = e.target.value;
        });
    });
    document.getElementById('cfgPrev')?.addEventListener('click', () => {
        if (config.step > 1) {
            config.step--;
            showStep();
        }
    });
    document.getElementById('cfgNext')?.addEventListener('click', async () => {
        if (config.step < 6) {
            if (validateStep()) {
                config.step++;
                showStep();
            }
        } else {
            if (validateStep()) await submit();
        }
    });
}

function validateStep() {
    if (config.step === 1 && !config.type) { app.toast(i18n.getLang() === 'en' ? 'Select type' : i18n.getLang() === 'uz' ? 'Turni tanlang' : 'Выберите тип', 'error'); return false; }
    if (config.step === 2 && (
        config.width < 50 || config.width > 500 ||
        config.height < 50 || config.height > 300 ||
        config.depth < 30 || config.depth > 100
    )) { app.toast(i18n.getLang() === 'en' ? 'Enter valid dimensions' : i18n.getLang() === 'uz' ? 'To\'g\'ri o\'lchamlarni kiriting' : 'Укажите размеры в допустимом диапазоне', 'error'); return false; }
    if (config.step === 3 && !config.material) { app.toast(i18n.getLang() === 'en' ? 'Select material' : i18n.getLang() === 'uz' ? 'Materialni tanlang' : 'Выберите материал', 'error'); return false; }
    if (config.step === 4 && !config.color) { app.toast(i18n.getLang() === 'en' ? 'Select color' : i18n.getLang() === 'uz' ? 'Rangni tanlang' : 'Выберите цвет', 'error'); return false; }
    if (config.step === 6) {
        if (!config.name.trim() || !config.phone.trim()) { app.toast(i18n.getLang() === 'en' ? 'Fill in contacts' : i18n.getLang() === 'uz' ? 'Kontaktlarni to\'ldiring' : 'Заполните контакты', 'error'); return false; }
    }
    return true;
}

function showStep() {
    document.querySelectorAll('.config-step').forEach(el => el.classList.remove('active'));
    document.querySelector(`.config-step[data-step="${config.step}"]`)?.classList.add('active');
    document.querySelectorAll('.config-step-indicator').forEach(el => {
        const s = parseInt(el.dataset.step);
        el.classList.remove('active', 'done');
        if (s === config.step) el.classList.add('active');
        else if (s < config.step) el.classList.add('done');
    });
    document.getElementById('cfgPrev').style.display = config.step > 1 ? 'inline-flex' : 'none';
    const nextBtn = document.getElementById('cfgNext');
    nextBtn.textContent = config.step === 6 ? i18n.t('cfg.submit') : i18n.t('cfg.next');
}

function updatePreview() {
    const preview = document.getElementById('cfgPreview');
    if (!preview) return;
    const colorEl = document.querySelector('.config-color.selected');
    const color = colorEl ? colorEl.style.background : '#5C4A3D';
    preview.style.background = color;
    const ratio = Math.min(config.width / 300, config.height / 300);
    preview.style.width = (70 * Math.min(ratio, 1.2)) + '%';
    preview.style.height = (60 * Math.min(ratio, 1.2)) + '%';
}

function calculatePrice() {
    const basePricePerM2 = 250000; // базовая цена за м² фасада
    const area = (config.width * config.height) / 10000; // в м²
    const depthFactor = 1 + (config.depth - 60) * 0.005;
    const materialFactor = materialMultipliers[config.material] || 1;
    const extrasSum = config.extras.reduce((s, e) => s + (extraPrices[e] || 0), 0);
    const total = (area * basePricePerM2 * depthFactor * materialFactor + extrasSum) * config.quantity;
    return Math.round(total);
}

function updateSummary() {
    const typeEl = document.querySelector('#typeOptions .config-option.selected');
    const matEl = document.querySelector('#materialOptions .config-option.selected');
    const colorEl = document.querySelector('#config-colors .config-color.selected') || document.querySelector('.config-color.selected');
    document.getElementById('sumType').textContent = typeEl ? typeEl.textContent : '—';
    document.getElementById('sumSize').textContent = config.width && config.height ? `${config.width}×${config.height}×${config.depth} см` : '—';
    document.getElementById('sumMaterial').textContent = matEl ? matEl.textContent : '—';
    document.getElementById('sumColor').textContent = colorEl ? colorEl.title : '—';
    document.getElementById('sumSurface').textContent = i18n.t('cfg.' + config.surface);
    document.getElementById('sumExtras').textContent = config.extras.length ? config.extras.map(e => i18n.t('cfg.' + e)).join(', ') : '—';
    document.getElementById('sumQty').textContent = config.quantity;
    const price = calculatePrice();
    document.getElementById('sumTotal').textContent = price > 0 ? currency.format(price) : '—';
    document.getElementById('sumTotal').setAttribute('data-price-uzs', price);
}

async function submit() {
    const price = calculatePrice();
    const order = {
        id: 'CUST-ORD-' + Date.now(),
        customerName: config.name,
        customerPhone: config.phone,
        customerEmail: config.email,
        type: config.type,
        width: config.width,
        height: config.height,
        depth: config.depth,
        material: config.material,
        color: config.color,
        surface: config.surface,
        extras: config.extras,
        quantity: config.quantity,
        deadline: config.deadline,
        estimatedPrice: price,
        currency: currency.get(),
        rate: currency.getRate(),
        status: 'new',
        comment: config.comment,
        createdAt: new Date().toISOString()
    };
    try {
        await db.add('customOrders', order);
        localStorage.setItem('profile', JSON.stringify({
            name: config.name,
            phone: config.phone,
            email: config.email
        }));
    } catch (error) {
        console.error('Failed to submit configurator request:', error);
        app.toast('Не удалось отправить заявку. Попробуйте ещё раз.', 'error');
        return;
    }
    const c = document.querySelector('.configurator-layout');
    c.innerHTML = `
        <div class="success-screen" style="grid-column: 1/-1">
            <div class="success-icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 7L9 18l-5-5"/></svg></div>
            <h1>${i18n.t('msg.requestSent')}</h1>
            <div class="order-number">${order.id}</div>
            <p>${i18n.getLang() === 'en' ? 'We will calculate the exact cost and contact you.' : i18n.getLang() === 'uz' ? 'Biz aniq narxni hisoblaymiz va siz bilan bog\'lanamiz.' : 'Мы рассчитаем точную стоимость и свяжемся с вами.'}</p>
            <a href="index.html" class="btn btn-dark">${i18n.getLang() === 'en' ? 'To main page' : i18n.getLang() === 'uz' ? 'Asosiy sahifaga' : 'На главную'}</a>
        </div>
    `;
}

init();
i18n.onChange(() => {
    showStep();
    updateSummary();
});
currency.onChange(() => updateSummary());