// assets/js/modules/uiRenderer.js

export class UIRenderer {
    constructor(app) {
        this.app = app;
    }
    
    async renderCategories() {
        const grid = document.getElementById('categoriesGrid');
        if (!grid) return;
        
        const categories = await this.app.dataManager.getAll('categories');
        
        grid.innerHTML = categories.map(cat => `
            <div class="category-card" onclick="window.location.href='catalog.html?category=${cat.id}'">
                <img src="${cat.image}" alt="${cat.name}" loading="lazy">
                <div class="category-card-content">
                    <h3 class="category-card-title">${cat.name}</h3>
                </div>
            </div>
        `).join('');
    }
    
    async renderPopularProducts() {
        const grid = document.getElementById('popularProducts');
        if (!grid) return;
        
        const products = await this.app.dataManager.getByIndex('products', 'popular', true);
        
        grid.innerHTML = products.slice(0, 4).map(product => this.createProductCard(product)).join('');
    }
    
    async renderProjects() {
        const grid = document.getElementById('projectsGrid');
        if (!grid) return;
        
        const projects = [
            { title: 'Современная квартира', location: 'Ташкент, Чиланзар', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1000' },
            { title: 'Загородный дом', location: 'Ташкентская область', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1000' },
            { title: 'Офисное пространство', location: 'Ташкент, бизнес-центр', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1000' }
        ];
        
        grid.innerHTML = projects.map(project => `
            <div class="project-card">
                <img src="${project.image}" alt="${project.title}" loading="lazy">
                <div class="project-card-content">
                    <h3 class="project-card-title">${project.title}</h3>
                    <p class="project-card-location">${project.location}</p>
                </div>
            </div>
        `).join('');
    }
    
    createProductCard(product) {
        const isFavorite = this.app.favoritesManager.isFavorite(product.id);
        const price = this.app.currencyManager.format(product.price);
        
        return `
            <div class="product-card" onclick="window.location.href='product.html?id=${product.id}'">
                <div class="product-card-image">
                    <img src="${product.images[0]}" alt="${product.name}" loading="lazy">
                    <button class="product-card-favorite ${isFavorite ? 'active' : ''}" 
                            onclick="event.stopPropagation(); app.toggleFavorite('${product.id}', this)">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="${isFavorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                    </button>
                </div>
                <div class="product-card-info">
                    <div class="product-card-category">${this.getCategoryName(product.category)}</div>
                    <h3 class="product-card-title">${product.name}</h3>
                    <div class="product-card-price" data-price-uzs="${product.price}">${price}</div>
                </div>
            </div>
        `;
    }
    
    getCategoryName(categoryId) {
        const names = {
            'divany': 'Диваны',
            'krovati': 'Кровати',
            'stoly': 'Столы',
            'stulya': 'Стулья',
            'kuhni': 'Кухни',
            'shkafy': 'Шкафы',
            'gostinaya': 'Гостиная',
            'spalnya': 'Спальня',
            'ofis': 'Офис',
            'zakaz': 'На заказ'
        };
        return names[categoryId] || categoryId;
    }
    
    async renderCatalog() {
        // Implementation for catalog page with filters, search, etc.
        const container = document.getElementById('catalogContainer');
        if (!container) return;
        
        const products = await this.app.dataManager.getAll('products');
        const categories = await this.app.dataManager.getAll('categories');
        
        container.innerHTML = `
            <div class="catalog-layout">
                <aside class="catalog-filters" id="catalogFilters">
                    <div class="filter-section">
                        <h3>Категории</h3>
                        <div class="filter-options">
                            ${categories.map(cat => `
                                <label class="filter-option">
                                    <input type="checkbox" value="${cat.id}" class="category-filter">
                                    ${cat.name}
                                </label>
                            `).join('')}
                        </div>
                    </div>
                    <div class="filter-section">
                        <h3>Цена</h3>
                        <div class="price-range">
                            <input type="number" placeholder="От" id="priceMin" class="filter-input">
                            <input type="number" placeholder="До" id="priceMax" class="filter-input">
                        </div>
                    </div>
                    <button class="btn btn-primary btn-full" id="applyFilters">Применить</button>
                    <button class="btn btn-outline btn-full" id="resetFilters">Сбросить</button>
                </aside>
                <div class="catalog-content">
                    <div class="catalog-header">
                        <div class="search-box">
                            <input type="text" placeholder="Поиск мебели..." id="searchInput">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <circle cx="11" cy="11" r="8"></circle>
                                <path d="m21 21-4.35-4.35"></path>
                            </svg>
                        </div>
                        <select id="sortSelect" class="sort-select">
                            <option value="popular">Популярные</option>
                            <option value="price-asc">Цена: по возрастанию</option>
                            <option value="price-desc">Цена: по убыванию</option>
                            <option value="name">Название</option>
                        </select>
                    </div>
                    <div class="products-grid" id="productsGrid">
                        ${products.map(product => this.createProductCard(product)).join('')}
                    </div>
                </div>
            </div>
        `;
        
        this.setupCatalogFilters();
    }
    
    setupCatalogFilters() {
        const searchInput = document.getElementById('searchInput');
        const sortSelect = document.getElementById('sortSelect');
        const applyFilters = document.getElementById('applyFilters');
        const resetFilters = document.getElementById('resetFilters');
        
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.filterProducts());
        }
        
        if (sortSelect) {
            sortSelect.addEventListener('change', () => this.sortProducts());
        }
        
        if (applyFilters) {
            applyFilters.addEventListener('click', () => this.filterProducts());
        }
        
        if (resetFilters) {
            resetFilters.addEventListener('click', () => this.resetFilters());
        }
    }
    
    async filterProducts() {
        // Implementation for filtering
    }
    
    async sortProducts() {
        // Implementation for sorting
    }
    
    resetFilters() {
        // Reset all filters
    }
    
    async renderProduct(productId) {
        const product = await this.app.dataManager.getById('products', productId);
        if (!product) return;
        
        const container = document.getElementById('productContainer');
        if (!container) return;
        
        const price = this.app.currencyManager.format(product.price);
        const isFavorite = this.app.favoritesManager.isFavorite(product.id);
        
        container.innerHTML = `
            <div class="product-detail">
                <div class="product-gallery">
                    <div class="gallery-main">
                        <img src="${product.images[0]}" alt="${product.name}" id="mainImage">
                    </div>
                    <div class="gallery-thumbs">
                        ${product.images.map((img, idx) => `
                            <button class="thumb ${idx === 0 ? 'active' : ''}" onclick="document.getElementById('mainImage').src='${img}'">
                                <img src="${img}" alt="">
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-meta">
                        <span class="product-sku">Артикул: ${product.sku}</span>
                        <button class="favorite-btn ${isFavorite ? 'active' : ''}" onclick="app.toggleFavorite('${product.id}', this)">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="${isFavorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                            </svg>
                        </button>
                    </div>
                    <h1 class="product-title">${product.name}</h1>
                    <div class="product-price" data-price-uzs="${product.price}">${price}</div>
                    <p class="product-description">${product.description}</p>
                    
                    <div class="product-specs">
                        <div class="spec-item">
                            <span class="spec-label">Размеры:</span>
                            <span class="spec-value">${product.dimensions}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Материалы:</span>
                            <span class="spec-value">${product.materials}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Стиль:</span>
                            <span class="spec-value">${product.style}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Срок изготовления:</span>
                            <span class="spec-value">14-21 день</span>
                        </div>
                    </div>
                    
                    <div class="product-actions">
                        <div class="quantity-selector">
                            <button class="qty-btn" onclick="this.app.changeQuantity(-1)">−</button>
                            <input type="number" value="1" min="1" id="productQuantity" readonly>
                            <button class="qty-btn" onclick="this.app.changeQuantity(1)">+</button>
                        </div>
                        <button class="btn btn-primary btn-large" onclick="app.addToCartFromProduct('${product.id}')">
                            Добавить в корзину
                        </button>
                    </div>
                    
                    <a href="configurator.html" class="link-arrow">Заказать индивидуальный размер →</a>
                </div>
            </div>
            
            <div class="related-products">
                <h2 class="section-title">Похожие товары</h2>
                <div class="products-grid" id="relatedProducts"></div>
            </div>
        `;
        
        // Load related products
        const related = await this.app.dataManager.getByIndex('products', 'category', product.category);
        const relatedGrid = document.getElementById('relatedProducts');
        if (relatedGrid) {
            relatedGrid.innerHTML = related.filter(p => p.id !== product.id).slice(0, 4)
                .map(p => this.createProductCard(p)).join('');
        }
    }
    
    async renderCart() {
        const container = document.getElementById('cartContainer');
        if (!container) return;
        
        const items = this.app.cartManager.getItems();
        
        if (items.length === 0) {
            container.innerHTML = `
                <div class="cart-empty">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                        <circle cx="9" cy="21" r="1"></circle>
                        <circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                    <h2>Корзина пуста</h2>
                    <p>Добавьте товары из каталога</p>
                    <a href="catalog.html" class="btn btn-primary">Перейти в каталог</a>
                </div>
            `;
            return;
        }
        
        const total = this.app.cartManager.getTotal();
        const formattedTotal = this.app.currencyManager.format(total);
        
        container.innerHTML = `
            <div class="cart-layout">
                <div class="cart-items">
                    <h1 class="page-title">Корзина</h1>
                    ${items.map(item => `
                        <div class="cart-item">
                            <img src="${item.image}" alt="${item.name}">
                            <div class="cart-item-info">
                                <h3>${item.name}</h3>
                                <p class="cart-item-sku">Артикул: ${item.sku}</p>
                                <div class="cart-item-price" data-price-uzs="${item.price}">
                                    ${this.app.currencyManager.format(item.price)}
                                </div>
                            </div>
                            <div class="cart-item-quantity">
                                <button class="qty-btn" onclick="app.updateCartQuantity('${item.id}', ${item.quantity - 1})">−</button>
                                <span>${item.quantity}</span>
                                <button class="qty-btn" onclick="app.updateCartQuantity('${item.id}', ${item.quantity + 1})">+</button>
                            </div>
                            <button class="cart-item-remove" onclick="app.removeFromCart('${item.id}')">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                    <path d="M18 6 6 18"></path>
                                    <path d="m6 6 12 12"></path>
                                </svg>
                            </button>
                        </div>
                    `).join('')}
                </div>
                <div class="cart-summary">
                    <h2>Итого</h2>
                    <div class="summary-row">
                        <span>Товары (${this.app.cartManager.getCount()})</span>
                        <span class="summary-total" id="cartTotal">${formattedTotal}</span>
                    </div>
                    <form class="checkout-form" id="checkoutForm">
                        <div class="form-group">
                            <label>Ваше имя *</label>
                            <input type="text" required name="name">
                        </div>
                        <div class="form-group">
                            <label>Телефон *</label>
                            <input type="tel" required name="phone" placeholder="+998 (__) ___-__-__">
                        </div>
                        <div class="form-group">
                            <label>Адрес доставки</label>
                            <input type="text" name="address" placeholder="Город, улица, дом">
                        </div>
                        <div class="form-group">
                            <label>Комментарий к заказу</label>
                            <textarea name="comment" rows="3"></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-full btn-large">
                            Оформить заказ
                        </button>
                    </form>
                </div>
            </div>
        `;
        
        // Setup checkout form
        const form = document.getElementById('checkoutForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleCheckout(e));
        }
    }
    
    async handleCheckout(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        const order = {
            id: 'ORD-' + Date.now(),
            customerId: 'CUST-' + Date.now(),
            customerName: formData.get('name'),
            customerPhone: formData.get('phone'),
            items: this.app.cartManager.getItems(),
            total: this.app.cartManager.getTotal(),
            status: 'new',
            createdAt: new Date().toISOString(),
            address: formData.get('address') || '',
            comment: formData.get('comment') || ''
        };
        
        await this.app.dataManager.add('orders', order);
        this.app.cartManager.clear();
        
        // Show success message
        alert('Заказ успешно оформлен! Номер заказа: ' + order.id);
        window.location.href = 'account.html';
    }
    
    async renderAccount() {
        const container = document.getElementById('accountContainer');
        if (!container) return;
        
        // Demo mode - show demo notice
        container.innerHTML = `
            <div class="account-demo-notice">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
                <h2>Демонстрационный режим</h2>
                <p>Это демонстрационная версия клиентского кабинета. В реальной версии здесь будет:</p>
                <ul>
                    <li>История заказов</li>
                    <li>Статусы текущих заказов</li>
                    <li>Избранные товары</li>
                    <li>Сохраненные конфигурации</li>
                    <li>Личные данные</li>
                </ul>
                <a href="catalog.html" class="btn btn-primary">Продолжить покупки</a>
            </div>
        `;
    }
}