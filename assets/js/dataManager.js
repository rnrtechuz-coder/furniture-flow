// assets/js/modules/dataManager.js

export class DataManager {
    constructor() {
        this.dbName = 'FurnitureFlowDB';
        this.dbVersion = 1;
        this.db = null;
        this.initialized = false;
    }
    
    async initialize() {
        if (this.initialized) return;
        
        await this.initIndexedDB();
        await this.checkAndSeedData();
        this.initialized = true;
    }
    
    initIndexedDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Products store
                if (!db.objectStoreNames.contains('products')) {
                    const productStore = db.createObjectStore('products', { keyPath: 'id' });
                    productStore.createIndex('category', 'category', { unique: false });
                    productStore.createIndex('price', 'price', { unique: false });
                    productStore.createIndex('popular', 'popular', { unique: false });
                }
                
                // Categories store
                if (!db.objectStoreNames.contains('categories')) {
                    db.createObjectStore('categories', { keyPath: 'id' });
                }
                
                // Orders store
                if (!db.objectStoreNames.contains('orders')) {
                    const orderStore = db.createObjectStore('orders', { keyPath: 'id' });
                    orderStore.createIndex('status', 'status', { unique: false });
                    orderStore.createIndex('customerId', 'customerId', { unique: false });
                    orderStore.createIndex('createdAt', 'createdAt', { unique: false });
                }
                
                // Custom orders store
                if (!db.objectStoreNames.contains('customOrders')) {
                    const customStore = db.createObjectStore('customOrders', { keyPath: 'id' });
                    customStore.createIndex('status', 'status', { unique: false });
                    customStore.createIndex('createdAt', 'createdAt', { unique: false });
                }
                
                // Customers store
                if (!db.objectStoreNames.contains('customers')) {
                    db.createObjectStore('customers', { keyPath: 'id' });
                }
                
                // Materials store (warehouse)
                if (!db.objectStoreNames.contains('materials')) {
                    db.createObjectStore('materials', { keyPath: 'id' });
                }
                
                // Settings store
                if (!db.objectStoreNames.contains('settings')) {
                    db.createObjectStore('settings', { keyPath: 'key' });
                }
                
                // Production tasks store
                if (!db.objectStoreNames.contains('production')) {
                    const prodStore = db.createObjectStore('production', { keyPath: 'id' });
                    prodStore.createIndex('status', 'status', { unique: false });
                }
            };
        });
    }
    
    async checkAndSeedData() {
        const productsCount = await this.countRecords('products');
        
        if (productsCount === 0) {
            await this.seedInitialData();
        }
    }
    
    async seedInitialData() {
        // Seed categories
        const categories = [
            { id: 'divany', name: 'Диваны', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800', description: 'Мягкие диваны для гостиной' },
            { id: 'krovati', name: 'Кровати', image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800', description: 'Удобные кровати для сна' },
            { id: 'stoly', name: 'Столы', image: 'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?q=80&w=800', description: 'Обеденные и рабочие столы' },
            { id: 'stulya', name: 'Стулья', image: 'https://images.unsplash.com/photo-1503602642458-92191106a5b3?q=80&w=800', description: 'Стулья и табуреты' },
            { id: 'kuhni', name: 'Кухни', image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=800', description: 'Кухонные гарнитуры' },
            { id: 'shkafy', name: 'Шкафы', image: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?q=80&w=800', description: 'Шкафы и гардеробные' },
            { id: 'gostinaya', name: 'Гостиная', image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=800', description: 'Мебель для гостиной' },
            { id: 'spalnya', name: 'Спальня', image: 'https://images.unsplash.com/photo-1505693314120-0d443867891c?q=80&w=800', description: 'Мебель для спальни' },
            { id: 'ofis', name: 'Офис', image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=800', description: 'Офисная мебель' },
            { id: 'zakaz', name: 'На заказ', image: 'https://images.unsplash.com/photo-1611486212557-88be5ff6f941?q=80&w=800', description: 'Индивидуальные проекты' }
        ];
        
        await this.bulkInsert('categories', categories);
        
        // Seed products (36+ products)
        const products = [
            // Sofas
            { id: 'prod-001', sku: 'SF-001', name: 'Диван Milano', category: 'divany', price: 12000000, popular: true, images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1000'], description: 'Современный трехместный диван', materials: 'Велюр, дерево', dimensions: '220x95x85 см', style: 'Современный' },
            { id: 'prod-002', sku: 'SF-002', name: 'Диван Verona', category: 'divany', price: 15600000, popular: true, images: ['https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=1000'], description: 'Угловой диван премиум класса', materials: 'Кожа, металл', dimensions: '280x180x90 см', style: 'Классический' },
            { id: 'prod-003', sku: 'SF-003', name: 'Диван Roma', category: 'divany', price: 9600000, popular: false, images: ['https://images.unsplash.com/photo-1567016432779-094069958ea5?q=80&w=1000'], description: 'Компактный диван для небольших помещений', materials: 'Ткань, дерево', dimensions: '180x90x80 см', style: 'Скандинавский' },
            { id: 'prod-004', sku: 'SF-004', name: 'Диван Torino', category: 'divany', price: 18000000, popular: false, images: ['https://images.unsplash.com/photo-1550226891-ef816aed4a98?q=80&w=1000'], description: 'Модульный диван', materials: 'Велюр, ЛДСП', dimensions: '300x200x85 см', style: 'Модерн' },
            
            // Beds
            { id: 'prod-005', sku: 'BD-001', name: 'Кровать Aurora', category: 'krovati', price: 8400000, popular: true, images: ['https://images.unsplash.com/photo-1505693314120-0d443867891c?q=80&w=1000'], description: 'Кровать с мягким изголовьем', materials: 'Ткань, дерево, ЛДСП', dimensions: '160x200 см', style: 'Современный' },
            { id: 'prod-006', sku: 'BD-002', name: 'Кровать Bella', category: 'krovati', price: 10800000, popular: true, images: ['https://images.unsplash.com/photo-1616594039964-40891a909d99?q=80&w=1000'], description: 'Двуспальная кровать с подъемным механизмом', materials: 'Велюр, металл', dimensions: '180x200 см', style: 'Классический' },
            { id: 'prod-007', sku: 'BD-003', name: 'Кровать Luna', category: 'krovati', price: 7200000, popular: false, images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=1000'], description: 'Односпальная кровать', materials: 'Дерево', dimensions: '90x200 см', style: 'Скандинавский' },
            { id: 'prod-008', sku: 'BD-004', name: 'Кровать Stella', category: 'krovati', price: 14400000, popular: false, images: ['https://images.unsplash.com/photo-1617325267495-c006805f91d3?q=80&w=1000'], description: 'Кровать king-size с балдахином', materials: 'Дерево, ткань', dimensions: '200x200 см', style: 'Классический' },
            
            // Tables
            { id: 'prod-009', sku: 'TB-001', name: 'Стол Dining Pro', category: 'stoly', price: 4800000, popular: true, images: ['https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?q=80&w=1000'], description: 'Обеденный стол на 6 персон', materials: 'Дуб массив, металл', dimensions: '180x90x75 см', style: 'Лофт' },
            { id: 'prod-010', sku: 'TB-002', name: 'Стол Office Max', category: 'stoly', price: 3600000, popular: false, images: ['https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?q=80&w=1000'], description: 'Рабочий стол с ящиками', materials: 'ЛДСП, металл', dimensions: '140x70x75 см', style: 'Современный' },
            { id: 'prod-011', sku: 'TB-003', name: 'Стол Coffee Round', category: 'stoly', price: 2400000, popular: false, images: ['https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?q=80&w=1000'], description: 'Журнальный столик', materials: 'Мрамор, металл', dimensions: '80x80x45 см', style: 'Модерн' },
            { id: 'prod-012', sku: 'TB-004', name: 'Стол Console', category: 'stoly', price: 3000000, popular: false, images: ['https://images.unsplash.com/photo-1577140917170-285929fb55b7?q=80&w=1000'], description: 'Приставной стол', materials: 'Дерево', dimensions: '120x40x80 см', style: 'Скандинавский' },
            
            // Chairs
            { id: 'prod-013', sku: 'CH-001', name: 'Стул Classic', category: 'stulya', price: 720000, popular: false, images: ['https://images.unsplash.com/photo-1503602642458-92191106a5b3?q=80&w=1000'], description: 'Обеденный стул', materials: 'Дерево, ткань', dimensions: '45x50x85 см', style: 'Классический' },
            { id: 'prod-014', sku: 'CH-002', name: 'Стул Modern', category: 'stulya', price: 600000, popular: true, images: ['https://images.unsplash.com/photo-1592078615290-033ee584e267?q=80&w=1000'], description: 'Стул в стиле модерн', materials: 'Пластик, металл', dimensions: '45x48x82 см', style: 'Модерн' },
            { id: 'prod-015', sku: 'CH-003', name: 'Стул Office Pro', category: 'stulya', price: 1200000, popular: false, images: ['https://images.unsplash.com/photo-1505843490460-1c0bb6d53940?q=80&w=1000'], description: 'Офисное кресло', materials: 'Экокожа, металл', dimensions: '60x60x110 см', style: 'Офисный' },
            { id: 'prod-016', sku: 'CH-004', name: 'Стул Bar', category: 'stulya', price: 840000, popular: false, images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1000'], description: 'Барный стул', materials: 'Дерево, металл', dimensions: '40x40x105 см', style: 'Лофт' },
            
            // Kitchens
            { id: 'prod-017', sku: 'KT-001', name: 'Кухня Modern Line', category: 'kuhni', price: 36000000, popular: true, images: ['https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=1000'], description: 'Прямая кухня 3 метра', materials: 'МДФ эмаль, столешница камень', dimensions: '300x60x220 см', style: 'Современный' },
            { id: 'prod-018', sku: 'KT-002', name: 'Кухня Classic Wood', category: 'kuhni', price: 48000000, popular: false, images: ['https://images.unsplash.com/photo-1565538810643-b5bdb714032a?q=80&w=1000'], description: 'Угловая кухня с островом', materials: 'Массив дерева', dimensions: '400x300x220 см', style: 'Классический' },
            { id: 'prod-019', sku: 'KT-003', name: 'Кухня Compact', category: 'kuhni', price: 24000000, popular: false, images: ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=1000'], description: 'Маленькая кухня', materials: 'ЛДСП', dimensions: '200x60x220 см', style: 'Скандинавский' },
            { id: 'prod-020', sku: 'KT-004', name: 'Кухня Loft Industrial', category: 'kuhni', price: 42000000, popular: false, images: ['https://images.unsplash.com/photo-1556909212-d5b604d0c90d?q=80&w=1000'], description: 'Кухня в стиле лофт', materials: 'Металл, дерево', dimensions: '350x250x220 см', style: 'Лофт' },
            
            // Wardrobes
            { id: 'prod-021', sku: 'WR-001', name: 'Шкаф-купе Maxi', category: 'shkafy', price: 18000000, popular: true, images: ['https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?q=80&w=1000'], description: 'Шкаф-купе 3 двери', materials: 'ЛДСП, зеркала', dimensions: '200x60x240 см', style: 'Современный' },
            { id: 'prod-022', sku: 'WR-002', name: 'Гардеробная Walk-in', category: 'shkafy', price: 36000000, popular: false, images: ['https://images.unsplash.com/photo-1584622050111-993209c50f9b?q=80&w=1000'], description: 'Гардеробная система', materials: 'МДФ, стекло', dimensions: '300x200x240 см', style: 'Модерн' },
            { id: 'prod-023', sku: 'WR-003', name: 'Шкаф Classic', category: 'shkafy', price: 12000000, popular: false, images: ['https://images.unsplash.com/photo-1558997519-83ea9252edf8?q=80&w=1000'], description: 'Распашной шкаф', materials: 'Дерево', dimensions: '150x60x200 см', style: 'Классический' },
            { id: 'prod-024', sku: 'WR-004', name: 'Шкаф Mini', category: 'shkafy', price: 6000000, popular: false, images: ['https://images.unsplash.com/photo-1511143701718-1523dfea2cd7?q=80&w=1000'], description: 'Компактный шкаф', materials: 'ЛДСП', dimensions: '100x50x180 см', style: 'Скандинавский' },
            
            // Living room
            { id: 'prod-025', sku: 'LV-001', name: 'Стенка Modern', category: 'gostinaya', price: 24000000, popular: false, images: ['https://images.unsplash.com/photo-1550226891-ef816aed4a98?q=80&w=1000'], description: 'Гостиный гарнитур', materials: 'МДФ, стекло', dimensions: '300x40x200 см', style: 'Современный' },
            { id: 'prod-026', sku: 'LV-002', name: 'Тумба TV', category: 'gostinaya', price: 4800000, popular: true, images: ['https://images.unsplash.com/photo-1595428774223-ef52624120d2?q=80&w=1000'], description: 'Тумба под телевизор', materials: 'Дерево, металл', dimensions: '180x45x50 см', style: 'Лофт' },
            { id: 'prod-027', sku: 'LV-003', name: 'Комод Classic', category: 'gostinaya', price: 7200000, popular: false, images: ['https://images.unsplash.com/photo-1551298370-9d3d53f6a6e2?q=80&w=1000'], description: 'Комод с 6 ящиками', materials: 'Массив дерева', dimensions: '120x45x85 см', style: 'Классический' },
            { id: 'prod-028', sku: 'LV-004', name: 'Стеллаж Open', category: 'gostinaya', price: 5400000, popular: false, images: ['https://images.unsplash.com/photo-1594620302200-9a762244a156?q=80&w=1000'], description: 'Открытый стеллаж', materials: 'Дерево, металл', dimensions: '100x35x180 см', style: 'Лофт' },
            
            // Bedroom
            { id: 'prod-029', sku: 'BR-001', name: 'Комод Bedroom', category: 'spalnya', price: 6000000, popular: false, images: ['https://images.unsplash.com/photo-1532372320572-cda25653a26d?q=80&w=1000'], description: 'Прикроватный комод', materials: 'МДФ', dimensions: '80x45x70 см', style: 'Современный' },
            { id: 'prod-030', sku: 'BR-002', name: 'Тумба Night', category: 'spalnya', price: 2400000, popular: true, images: ['https://images.unsplash.com/photo-1532372320572-cda25653a26d?q=80&w=1000'], description: 'Прикроватная тумба', materials: 'Дерево', dimensions: '50x40x55 см', style: 'Скандинавский' },
            { id: 'prod-031', sku: 'BR-003', name: 'Туалетный столик', category: 'spalnya', price: 8400000, popular: false, images: ['https://images.unsplash.com/photo-1595428774223-ef52624120d2?q=80&w=1000'], description: 'Столик с зеркалом', materials: 'Дерево, зеркало', dimensions: '100x45x140 см', style: 'Классический' },
            { id: 'prod-032', sku: 'BR-004', name: 'Банкетка', category: 'spalnya', price: 3600000, popular: false, images: ['https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?q=80&w=1000'], description: 'Мягкая банкетка', materials: 'Велюр, дерево', dimensions: '100x40x45 см', style: 'Классический' },
            
            // Office
            { id: 'prod-033', sku: 'OF-001', name: 'Стол Executive', category: 'ofis', price: 9600000, popular: false, images: ['https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?q=80&w=1000'], description: 'Руководительский стол', materials: 'Шпон, металл', dimensions: '180x90x75 см', style: 'Офисный' },
            { id: 'prod-034', sku: 'OF-002', name: 'Стеллаж Office', category: 'ofis', price: 7200000, popular: false, images: ['https://images.unsplash.com/photo-1595428774223-ef52624120d2?q=80&w=1000'], description: 'Офисный стеллаж', materials: 'ЛДСП', dimensions: '120x40x200 см', style: 'Офисный' },
            { id: 'prod-035', sku: 'OF-003', name: 'Шкаф офисный', category: 'ofis', price: 10800000, popular: false, images: ['https://images.unsplash.com/photo-1558997519-83ea9252edf8?q=80&w=1000'], description: 'Шкаф для документов', materials: 'Металл', dimensions: '90x45x180 см', style: 'Офисный' },
            { id: 'prod-036', sku: 'OF-004', name: 'Переговорный стол', category: 'ofis', price: 15600000, popular: false, images: ['https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=1000'], description: 'Стол для переговоров', materials: 'Стекло, металл', dimensions: '240x120x75 см', style: 'Офисный' },
            
            // Custom
            { id: 'prod-037', sku: 'CS-001', name: 'Шкаф-купе индивидуальный', category: 'zakaz', price: 0, popular: false, images: ['https://images.unsplash.com/photo-1611486212557-88be5ff6f941?q=80&w=1000'], description: 'Изготовление по вашим размерам', materials: 'На выбор', dimensions: 'Индивидуальные', style: 'На заказ' },
            { id: 'prod-038', sku: 'CS-002', name: 'Кухня на заказ', category: 'zakaz', price: 0, popular: true, images: ['https://images.unsplash.com/photo-1556909114-44e3e70034e2?q=80&w=1000'], description: 'Кухня по вашим размерам', materials: 'На выбор', dimensions: 'Индивидуальные', style: 'На заказ' }
        ];
        
        await this.bulkInsert('products', products);
        
        // Seed sample orders
        const orders = [
            { id: 'ORD-001', customerId: 'CUST-001', customerName: 'Алишер Каримов', customerPhone: '+998 (90) 123-45-67', items: [{ productId: 'prod-001', quantity: 1, price: 12000000 }], total: 12000000, status: 'production', createdAt: '2026-10-15T10:30:00', address: 'Ташкент, ул. Примерная, 123' },
            { id: 'ORD-002', customerId: 'CUST-002', customerName: 'Мадина Рахимова', customerPhone: '+998 (91) 234-56-78', items: [{ productId: 'prod-005', quantity: 1, price: 8400000 }, { productId: 'prod-030', quantity: 2, price: 2400000 }], total: 13200000, status: 'ready', createdAt: '2026-10-18T14:20:00', address: 'Ташкент, ул. Новая, 45' },
            { id: 'ORD-003', customerId: 'CUST-003', customerName: 'Рустам Турсунов', customerPhone: '+998 (97) 345-67-89', items: [{ productId: 'prod-017', quantity: 1, price: 36000000 }], total: 36000000, status: 'delivery', createdAt: '2026-10-20T09:15:00', address: 'Ташкент, пр. Амира Темура, 78' },
            { id: 'ORD-004', customerId: 'CUST-001', customerName: 'Алишер Каримов', customerPhone: '+998 (90) 123-45-67', items: [{ productId: 'prod-009', quantity: 1, price: 4800000 }], total: 4800000, status: 'completed', createdAt: '2026-10-10T11:00:00', address: 'Ташкент, ул. Примерная, 123' },
            { id: 'ORD-005', customerId: 'CUST-004', customerName: 'Нигина Абдуллаева', customerPhone: '+998 (99) 456-78-90', items: [{ productId: 'prod-021', quantity: 1, price: 18000000 }], total: 18000000, status: 'new', createdAt: '2026-10-25T16:45:00', address: 'Ташкент, ул. Мира, 56' },
            { id: 'ORD-006', customerId: 'CUST-005', customerName: 'Фарход Саидов', customerPhone: '+998 (93) 567-89-01', items: [{ productId: 'prod-002', quantity: 1, price: 15600000 }], total: 15600000, status: 'agreement', createdAt: '2026-10-22T13:30:00', address: 'Ташкент, ул. Узбекистанская, 89' },
            { id: 'ORD-007', customerId: 'CUST-006', customerName: 'Шахноза Хасанова', customerPhone: '+998 (94) 678-90-12', items: [{ productId: 'prod-013', quantity: 4, price: 720000 }], total: 2880000, status: 'materials', createdAt: '2026-10-23T10:00:00', address: 'Ташкент, ул. Чиланзар, 34' },
            { id: 'ORD-008', customerId: 'CUST-007', customerName: 'Бахром Юлдашев', customerPhone: '+998 (95) 789-01-23', items: [{ productId: 'prod-025', quantity: 1, price: 24000000 }], total: 24000000, status: 'qc', createdAt: '2026-10-24T15:20:00', address: 'Ташкент, ул. Яшнабад, 67' },
            { id: 'ORD-009', customerId: 'CUST-008', customerName: 'Дилноза Рахимова', customerPhone: '+998 (96) 890-12-34', items: [{ productId: 'prod-026', quantity: 1, price: 4800000 }, { productId: 'prod-027', quantity: 1, price: 7200000 }], total: 12000000, status: 'production', createdAt: '2026-10-26T09:45:00', address: 'Ташкент, ул. Сергели, 23' },
            { id: 'ORD-010', customerId: 'CUST-009', customerName: 'Жасурbek Алимов', customerPhone: '+998 (98) 901-23-45', items: [{ productId: 'prod-033', quantity: 1, price: 9600000 }], total: 9600000, status: 'new', createdAt: '2026-10-28T14:00:00', address: 'Ташкент, ул. Мирзо Улугбек, 112' },
            { id: 'ORD-011', customerId: 'CUST-010', customerName: 'Мохигул Ташпулатова', customerPhone: '+998 (92) 012-34-56', items: [{ productId: 'prod-018', quantity: 1, price: 48000000 }], total: 48000000, status: 'agreement', createdAt: '2026-10-27T11:30:00', address: 'Ташкент, ул. Бектемир, 45' },
            { id: 'ORD-012', customerId: 'CUST-003', customerName: 'Рустам Турсунов', customerPhone: '+998 (97) 345-67-89', items: [{ productId: 'prod-034', quantity: 2, price: 7200000 }], total: 14400000, status: 'ready', createdAt: '2026-10-21T10:15:00', address: 'Ташкент, пр. Амира Темура, 78' }
        ];
        
        await this.bulkInsert('orders', orders);
        
        // Seed custom orders
        const customOrders = [
            { id: 'CUST-ORD-001', customerName: 'Азизбек Умаров', customerPhone: '+998 (90) 111-22-33', customerEmail: 'aziz@example.com', type: 'Шкаф-купе', width: 250, height: 240, depth: 60, material: 'ЛДСП Egger', color: 'Дуб сонома', surface: 'Матовая', extras: ['Зеркало', 'Подсветка'], quantity: 1, deadline: '2026-11-15', estimatedPrice: 21000000, status: 'calculation', comment: 'Нужна доставка до 15 ноября', createdAt: '2026-10-20T10:00:00' },
            { id: 'CUST-ORD-002', customerName: 'Малика Каримова', customerPhone: '+998 (91) 222-33-44', customerEmail: 'malika@example.com', type: 'Кухня', width: 400, height: 220, depth: 60, material: 'МДФ эмаль', color: 'Белый глянец', surface: 'Глянцевая', extras: ['Остров', 'Барная стойка'], quantity: 1, deadline: '2026-12-01', estimatedPrice: 54000000, status: 'agreement', comment: 'Хочет остров с мойкой', createdAt: '2026-10-22T14:30:00' },
            { id: 'CUST-ORD-003', customerName: 'Сардор Рахимов', customerPhone: '+998 (97) 333-44-55', customerEmail: 'sardor@example.com', type: 'Гардеробная', width: 300, height: 240, depth: 200, material: 'МДФ', color: 'Графит', surface: 'Матовая', extras: ['Зеркала', 'Выдвижные ящики', 'Пантограф'], quantity: 1, deadline: '2026-11-20', estimatedPrice: 42000000, status: 'new', comment: '', createdAt: '2026-10-25T09:15:00' },
            { id: 'CUST-ORD-004', customerName: 'Нилуфар Абдуллаева', customerPhone: '+998 (99) 444-55-66', customerEmail: 'nilufar@example.com', type: 'Прихожая', width: 180, height: 220, depth: 40, material: 'ЛДСП', color: 'Венге', surface: 'Матовая', extras: ['Зеркало', 'Пуф'], quantity: 1, deadline: '2026-11-10', estimatedPrice: 12600000, status: 'production', comment: 'Нужна срочная доставка', createdAt: '2026-10-18T16:00:00' },
            { id: 'CUST-ORD-005', customerName: 'Тимур Юлдашев', customerPhone: '+998 (93) 555-66-77', customerEmail: 'timur@example.com', type: 'Кухня', width: 350, height: 220, depth: 60, material: 'Пластик', color: 'Серый бетон', surface: 'Матовая', extras: ['Барная стойка'], quantity: 1, deadline: '2026-11-25', estimatedPrice: 39000000, status: 'new', comment: '', createdAt: '2026-10-26T11:45:00' },
            { id: 'CUST-ORD-006', customerName: 'Шахзода Хасанова', customerPhone: '+998 (94) 666-77-88', customerEmail: 'shakhzoda@example.com', type: 'Шкаф', width: 200, height: 240, depth: 60, material: 'ЛДСП', color: 'Белый', surface: 'Матовая', extras: ['Антресоли'], quantity: 1, deadline: '2026-11-12', estimatedPrice: 15000000, status: 'calculation', comment: 'Нужны антресоли до потолка', createdAt: '2026-10-27T13:20:00' },
            { id: 'CUST-ORD-007', customerName: 'Бахтиёр Саидов', customerPhone: '+998 (95) 777-88-99', customerEmail: 'bakhtiyor@example.com', type: 'Стенка', width: 300, height: 200, depth: 40, material: 'МДФ', color: 'Орех', surface: 'Матовая', extras: ['Подсветка', 'Стекло'], quantity: 1, deadline: '2026-11-18', estimatedPrice: 27000000, status: 'agreement', comment: 'Хочет LED подсветку', createdAt: '2026-10-23T10:30:00' },
            { id: 'CUST-ORD-008', customerName: 'Гульнора Турсунова', customerPhone: '+998 (96) 888-99-00', customerEmail: 'gulnora@example.com', type: 'Детская', width: 280, height: 240, depth: 60, material: 'ЛДСП', color: 'Розовый', surface: 'Матовая', extras: ['Кровать-чердак', 'Письменный стол'], quantity: 1, deadline: '2026-11-30', estimatedPrice: 33000000, status: 'new', comment: 'Для девочки 8 лет', createdAt: '2026-10-28T15:00:00' }
        ];
        
        await this.bulkInsert('customOrders', customOrders);
        
        // Seed customers
        const customers = [
            { id: 'CUST-001', name: 'Алишер Каримов', phone: '+998 (90) 123-45-67', email: 'alisher@example.com', ordersCount: 2, totalSpent: 16800000, lastOrder: '2026-10-15' },
            { id: 'CUST-002', name: 'Мадина Рахимова', phone: '+998 (91) 234-56-78', email: 'madina@example.com', ordersCount: 1, totalSpent: 13200000, lastOrder: '2026-10-18' },
            { id: 'CUST-003', name: 'Рустам Турсунов', phone: '+998 (97) 345-67-89', email: 'rustam@example.com', ordersCount: 2, totalSpent: 50400000, lastOrder: '2026-10-20' },
            { id: 'CUST-004', name: 'Нигина Абдуллаева', phone: '+998 (99) 456-78-90', email: 'nigina@example.com', ordersCount: 1, totalSpent: 18000000, lastOrder: '2026-10-25' },
            { id: 'CUST-005', name: 'Фарход Саидов', phone: '+998 (93) 567-89-01', email: 'farhod@example.com', ordersCount: 1, totalSpent: 15600000, lastOrder: '2026-10-22' },
            { id: 'CUST-006', name: 'Шахноза Хасанова', phone: '+998 (94) 678-90-12', email: 'shakhnoza@example.com', ordersCount: 1, totalSpent: 2880000, lastOrder: '2026-10-23' },
            { id: 'CUST-007', name: 'Бахром Юлдашев', phone: '+998 (95) 789-01-23', email: 'bakhtrom@example.com', ordersCount: 1, totalSpent: 24000000, lastOrder: '2026-10-24' },
            { id: 'CUST-008', name: 'Дилноза Рахимова', phone: '+998 (96) 890-12-34', email: 'dilnoza@example.com', ordersCount: 1, totalSpent: 12000000, lastOrder: '2026-10-26' },
            { id: 'CUST-009', name: 'Жасурбек Алимов', phone: '+998 (98) 901-23-45', email: 'jasurbek@example.com', ordersCount: 1, totalSpent: 9600000, lastOrder: '2026-10-28' },
            { id: 'CUST-010', name: 'Мохигул Ташпулатова', phone: '+998 (92) 012-34-56', email: 'mohigul@example.com', ordersCount: 1, totalSpent: 48000000, lastOrder: '2026-10-27' }
        ];
        
        await this.bulkInsert('customers', customers);
        
        // Seed materials (warehouse)
        const materials = [
            { id: 'MAT-001', name: 'ЛДСП Egger', sku: 'LDSPE-001', quantity: 150, unit: 'листов', minQuantity: 50, status: 'in_stock' },
            { id: 'MAT-002', name: 'МДФ эмаль', sku: 'MDFE-001', quantity: 80, unit: 'листов', minQuantity: 30, status: 'in_stock' },
            { id: 'MAT-003', name: 'Фанера ФК', sku: 'FNFK-001', quantity: 200, unit: 'листов', minQuantity: 100, status: 'in_stock' },
            { id: 'MAT-004', name: 'Кромка ПВХ 2мм', sku: 'KRMPVC-002', quantity: 500, unit: 'метров', minQuantity: 200, status: 'in_stock' },
            { id: 'MAT-005', name: 'Петли Blum', sku: 'PETBL-001', quantity: 35, unit: 'штук', minQuantity: 100, status: 'low_stock' },
            { id: 'MAT-006', name: 'Направляющие Hettich', sku: 'NAVHET-001', quantity: 120, unit: 'комплектов', minQuantity: 50, status: 'in_stock' },
            { id: 'MAT-007', name: 'Ручки мебельные', sku: 'RUCH-001', quantity: 25, unit: 'штук', minQuantity: 50, status: 'low_stock' },
            { id: 'MAT-008', name: 'Стекло закаленное 6мм', sku: 'STKL-006', quantity: 45, unit: 'м²', minQuantity: 20, status: 'in_stock' },
            { id: 'MAT-009', name: 'Зеркало 4мм', sku: 'ZRKL-004', quantity: 30, unit: 'м²', minQuantity: 15, status: 'in_stock' },
            { id: 'MAT-010', name: 'LED лента', sku: 'LED-001', quantity: 200, unit: 'метров', minQuantity: 100, status: 'in_stock' }
        ];
        
        await this.bulkInsert('materials', materials);
        
        // Seed production tasks
        const productionTasks = [
            { id: 'PROD-001', orderId: 'ORD-001', productName: 'Диван Milano', stage: 'assembly', responsible: 'Иванов П.', deadline: '2026-11-05', status: 'in_progress' },
            { id: 'PROD-002', orderId: 'ORD-003', productName: 'Кухня Modern Line', stage: 'cutting', responsible: 'Петров С.', deadline: '2026-11-08', status: 'in_progress' },
            { id: 'PROD-003', orderId: 'ORD-007', productName: 'Стул Classic x4', stage: 'finishing', responsible: 'Сидоров А.', deadline: '2026-11-02', status: 'in_progress' },
            { id: 'PROD-004', orderId: 'ORD-008', productName: 'Стенка Modern', stage: 'qc', responsible: 'Козлов М.', deadline: '2026-11-01', status: 'in_progress' },
            { id: 'PROD-005', orderId: 'ORD-009', productName: 'Тумба TV + Комод', stage: 'assembly', responsible: 'Иванов П.', deadline: '2026-11-10', status: 'in_progress' }
        ];
        
        await this.bulkInsert('production', productionTasks);
        
        // Seed settings
        const settings = [
            { key: 'companyName', value: 'FurnitureFlow' },
            { key: 'currencyRate', value: 12000 },
            { key: 'defaultCurrency', value: 'UZS' },
            { key: 'productionDays', value: 14 },
            { key: 'phone', value: '+998 (90) 123-45-67' },
            { key: 'email', value: 'info@furnitureflow.uz' },
            { key: 'address', value: 'Ташкент, ул. Примерная, 123' }
        ];
        
        await this.bulkInsert('settings', settings);
    }
    
    async bulkInsert(storeName, items) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            
            items.forEach(item => {
                store.add(item);
            });
            
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error);
        });
    }
    
    async countRecords(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.count();
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    // Generic CRUD operations
    async getAll(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async getById(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(id);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async add(storeName, item) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(item);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async update(storeName, item) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(item);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async delete(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(id);
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    
    async getByIndex(storeName, indexName, value) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const index = store.index(indexName);
            const request = index.getAll(value);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    // Export/Import
    async exportData() {
        const stores = ['products', 'categories', 'orders', 'customOrders', 'customers', 'materials', 'settings', 'production'];
        const data = {};
        
        for (const store of stores) {
            data[store] = await this.getAll(store);
        }
        
        return data;
    }
    
    async importData(data) {
        for (const [storeName, items] of Object.entries(data)) {
            // Clear existing data
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            await store.clear();
            
            // Import new data
            if (items.length > 0) {
                await this.bulkInsert(storeName, items);
            }
        }
    }
}