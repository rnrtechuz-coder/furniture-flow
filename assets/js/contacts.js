// assets/js/contacts.js
import app from './app.js';
import { db } from './core/db.js';
import { i18n } from './core/i18n.js';

async function init() {
    await app.ready;
    // Форма заявки
    document.getElementById('contactForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
            await db.add('customOrders', {
                id: 'REQ-' + Date.now(),
                customerName: fd.get('name'),
                customerPhone: fd.get('phone'),
                customerEmail: fd.get('email') || '',
                type: fd.get('subject'),
                status: 'new',
                comment: fd.get('message'),
                createdAt: new Date().toISOString(),
                currency: 'UZS',
                rate: 12000
            });
            localStorage.setItem('profile', JSON.stringify({
                name: fd.get('name'),
                phone: fd.get('phone'),
                email: fd.get('email') || ''
            }));
            e.target.reset();
            app.toast(i18n.t('msg.requestSent'), 'success');
        } catch (error) {
            console.error('Failed to submit contact request:', error);
            app.toast('Не удалось отправить заявку. Попробуйте ещё раз.', 'error');
        }
    });

    // Форма отзыва
    let rating = 5;
    const stars = document.querySelectorAll('#starRating button');
    stars.forEach(btn => {
        btn.addEventListener('click', () => {
            rating = parseInt(btn.dataset.value);
            document.getElementById('ratingValue').value = rating;
            stars.forEach(b => b.classList.toggle('active', parseInt(b.dataset.value) <= rating));
        });
    });
    // Активировать 5 звёзд по умолчанию
    stars.forEach(b => b.classList.toggle('active', parseInt(b.dataset.value) <= 5));

    document.getElementById('reviewForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
            await db.add('reviews', {
                id: 'R-' + Date.now(),
                name: fd.get('name'),
                rating,
                text: fd.get('text'),
                date: new Date().toISOString().split('T')[0],
                demo: false,
                approved: false
            });
            e.target.reset();
            stars.forEach(b => b.classList.remove('active'));
            app.toast(i18n.getLang() === 'en' ? 'Review submitted for admin approval' : i18n.getLang() === 'uz' ? 'Sharh admin tasdig‘iga yuborildi' : 'Отзыв отправлен на проверку администратору', 'success');
        } catch (error) {
            console.error('Failed to submit review:', error);
            app.toast('Не удалось отправить отзыв. Попробуйте ещё раз.', 'error');
        }
    });
}

init();