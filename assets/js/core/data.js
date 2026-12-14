const image = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;

export const initialCategories = [
    { id: 'divany', name: { ru: 'Диваны', uz: 'Divanlar', en: 'Sofas' }, image: image('photo-1555041469-a586c61ea9bc') },
    { id: 'krovati', name: { ru: 'Кровати', uz: 'Karavotlar', en: 'Beds' }, image: image('photo-1505693416388-ac5ce068fe85') },
    { id: 'stoly', name: { ru: 'Столы', uz: 'Stollar', en: 'Tables' }, image: image('photo-1530018607912-eff2daa1bac4') },
    { id: 'stulya', name: { ru: 'Стулья', uz: 'Stullar', en: 'Chairs' }, image: image('photo-1592078615290-033ee584e267') },
    { id: 'kuhni', name: { ru: 'Кухни', uz: 'Oshxonalar', en: 'Kitchens' }, image: image('photo-1556911220-bff31c812dba') },
    { id: 'shkafy', name: { ru: 'Шкафы', uz: 'Shkaflar', en: 'Wardrobes' }, image: image('photo-1595515106969-1ce29566ff1c') },
    { id: 'gostinaya', name: { ru: 'Гостиная', uz: 'Mehmonxona', en: 'Living room' }, image: image('photo-1618221195710-dd6b41faaea6') },
    { id: 'spalnya', name: { ru: 'Спальня', uz: 'Yotoqxona', en: 'Bedroom' }, image: image('photo-1505693416388-ac5ce068fe85') },
    { id: 'ofis', name: { ru: 'Офис', uz: 'Ofis', en: 'Office' }, image: image('photo-1497366754035-f200968a6e72') },
    { id: 'zakaz', name: { ru: 'На заказ', uz: 'Buyurtma asosida', en: 'Custom made' }, image: image('photo-1616486338812-3dadae4b4ace') }
];

export const initialProducts = [
    { id: 'prod-001', sku: 'SF-001', name: { ru: 'Диван Milano', uz: 'Milano divani', en: 'Milano sofa' }, category: 'divany', price: 12000000, popular: true, images: [image('photo-1555041469-a586c61ea9bc')], description: 'Современный трехместный диван с мягкой обивкой.', materials: 'Велюр, дерево', dimensions: '220×95×85 см', style: 'Современный' },
    { id: 'prod-002', sku: 'SF-002', name: { ru: 'Диван Verona', uz: 'Verona divani', en: 'Verona sofa' }, category: 'divany', price: 15600000, popular: true, images: [image('photo-1493663284031-b7e3aefcae8e')], description: 'Просторный угловой диван для гостиной.', materials: 'Ткань, дерево', dimensions: '280×180×90 см', style: 'Классический' },
    { id: 'prod-003', sku: 'BD-001', name: { ru: 'Кровать Aurora', uz: 'Aurora karavoti', en: 'Aurora bed' }, category: 'krovati', price: 8400000, popular: true, images: [image('photo-1505693416388-ac5ce068fe85')], description: 'Кровать с мягким изголовьем.', materials: 'Ткань, дерево', dimensions: '160×200 см', style: 'Современный' },
    { id: 'prod-004', sku: 'BD-002', name: { ru: 'Кровать Bella', uz: 'Bella karavoti', en: 'Bella bed' }, category: 'krovati', price: 10800000, popular: true, images: [image('photo-1505693416388-ac5ce068fe85')], description: 'Двуспальная кровать с подъемным механизмом.', materials: 'Велюр, металл', dimensions: '180×200 см', style: 'Классический' },
    { id: 'prod-005', sku: 'TB-001', name: { ru: 'Стол Dining Pro', uz: 'Dining Pro stoli', en: 'Dining Pro table' }, category: 'stoly', price: 4800000, popular: true, images: [image('photo-1530018607912-eff2daa1bac4')], description: 'Обеденный стол на шесть персон.', materials: 'Дуб, металл', dimensions: '180×90×75 см', style: 'Лофт' },
    { id: 'prod-006', sku: 'TB-002', name: { ru: 'Стол Coffee Round', uz: 'Coffee Round stoli', en: 'Coffee Round table' }, category: 'stoly', price: 2400000, popular: false, images: [image('photo-1533090481720-856c6e3c1fdc')], description: 'Круглый журнальный столик.', materials: 'Дерево, металл', dimensions: '80×80×45 см', style: 'Модерн' },
    { id: 'prod-007', sku: 'CH-001', name: { ru: 'Стул Classic', uz: 'Classic stuli', en: 'Classic chair' }, category: 'stulya', price: 720000, popular: true, images: [image('photo-1592078615290-033ee584e267')], description: 'Комфортный обеденный стул.', materials: 'Дерево, ткань', dimensions: '45×50×85 см', style: 'Классический' },
    { id: 'prod-008', sku: 'KT-001', name: { ru: 'Кухня Modern Line', uz: 'Modern Line oshxonasi', en: 'Modern Line kitchen' }, category: 'kuhni', price: 36000000, popular: true, images: [image('photo-1556911220-bff31c812dba')], description: 'Современная кухня с лаконичными фасадами.', materials: 'МДФ эмаль, камень', dimensions: '300×60×220 см', style: 'Современный' },
    { id: 'prod-009', sku: 'KT-002', name: { ru: 'Кухня Classic Wood', uz: 'Classic Wood oshxonasi', en: 'Classic Wood kitchen' }, category: 'kuhni', price: 48000000, popular: false, images: [image('photo-1565538810643-b5bdb714032a')], description: 'Кухня из натурального дерева.', materials: 'Массив дерева', dimensions: '400×300×220 см', style: 'Классический' },
    { id: 'prod-010', sku: 'WR-001', name: { ru: 'Шкаф Linea', uz: 'Linea shkafi', en: 'Linea wardrobe' }, category: 'shkafy', price: 14400000, popular: true, images: [image('photo-1595515106969-1ce29566ff1c')], description: 'Вместительный шкаф с лаконичным дизайном.', materials: 'ЛДСП, зеркало', dimensions: '240×60×220 см', style: 'Современный' },
    { id: 'prod-011', sku: 'LR-001', name: { ru: 'Тумба Loft', uz: 'Loft tumba', en: 'Loft cabinet' }, category: 'gostinaya', price: 3600000, popular: false, images: [image('photo-1618221195710-dd6b41faaea6')], description: 'Тумба для современной гостиной.', materials: 'Дерево, металл', dimensions: '160×45×55 см', style: 'Лофт' },
    { id: 'prod-012', sku: 'OF-001', name: { ru: 'Стол Office Max', uz: 'Office Max stoli', en: 'Office Max desk' }, category: 'ofis', price: 3600000, popular: false, images: [image('photo-1497366754035-f200968a6e72')], description: 'Рабочий стол с местом для хранения.', materials: 'ЛДСП, металл', dimensions: '140×70×75 см', style: 'Современный' }
];

export const initialOrders = [
    { id: 'ORD-DEMO-001', customerId: 'CUST-DEMO-001', customerName: 'Алишер Каримов', customerPhone: '+998 90 123 45 67', items: [{ productId: 'prod-001', quantity: 1, price: 12000000 }], total: 12000000, status: 'production', createdAt: '2026-10-12T10:00:00', address: 'Ташкент' },
    { id: 'ORD-DEMO-002', customerId: 'CUST-DEMO-002', customerName: 'Мадина Рахимова', customerPhone: '+998 91 234 56 78', items: [{ productId: 'prod-003', quantity: 1, price: 8400000 }], total: 8400000, status: 'ready', createdAt: '2026-10-18T14:20:00', address: 'Ташкент' }
];
export const initialCustomOrders = [];
export const initialCustomers = [
    { id: 'CUST-DEMO-001', name: 'Алишер Каримов', phone: '+998 90 123 45 67', email: 'alisher@example.com', ordersCount: 1, totalSpent: 12000000, lastOrder: '2026-10-12' },
    { id: 'CUST-DEMO-002', name: 'Мадина Рахимова', phone: '+998 91 234 56 78', email: 'madina@example.com', ordersCount: 1, totalSpent: 8400000, lastOrder: '2026-10-18' }
];
export const initialMaterials = [
    { id: 'MAT-001', sku: 'MAT-LDSP', name: 'ЛДСП Egger', quantity: 120, unit: 'листов', minQuantity: 30 },
    { id: 'MAT-002', sku: 'MAT-MDF', name: 'МДФ эмаль', quantity: 48, unit: 'листов', minQuantity: 15 },
    { id: 'MAT-003', sku: 'MAT-WOOD', name: 'Массив дуба', quantity: 22, unit: 'м²', minQuantity: 10 }
];
export const initialProduction = [
    { id: 'PRD-001', orderId: 'ORD-DEMO-001', productName: 'Диван Milano', stage: 'assembly', status: 'in-progress' },
    { id: 'PRD-002', orderId: 'ORD-DEMO-002', productName: 'Кровать Aurora', stage: 'qc', status: 'in-progress' }
];
export const initialReviews = [
    { id: 'REV-DEMO-001', name: 'Мадина', rating: 5, text: 'Очень понравилось качество и аккуратная установка. Мебель идеально подошла по размерам.', date: '2026-09-10', demo: true, approved: true },
    { id: 'REV-DEMO-002', name: 'Алишер', rating: 5, text: 'Помогли выбрать материалы и заранее согласовали каждый этап. Результат выглядит отлично.', date: '2026-08-22', demo: true, approved: true },
    { id: 'REV-DEMO-003', name: 'Нигина', rating: 4, text: 'Заказали кухню по индивидуальному проекту. Получилось красиво и функционально.', date: '2026-07-14', demo: true, approved: true }
];
export const initialProjects = [
    { id: 'PROJECT-001', title: { ru: 'Кухня в современном стиле', uz: 'Zamonaviy uslubdagi oshxona', en: 'Modern kitchen' }, location: { ru: 'Ташкент', uz: 'Toshkent', en: 'Tashkent' }, area: '18 м²', year: '2026', image: image('photo-1556911220-bff31c812dba') },
    { id: 'PROJECT-002', title: { ru: 'Спальня в тёплых оттенках', uz: 'Iliq ranglardagi yotoqxona', en: 'Warm-toned bedroom' }, location: { ru: 'Самарканд', uz: 'Samarqand', en: 'Samarkand' }, area: '22 м²', year: '2026', image: image('photo-1505693416388-ac5ce068fe85') },
    { id: 'PROJECT-003', title: { ru: 'Гостиная с модульным диваном', uz: 'Modulli divanli mehmonxona', en: 'Living room with modular sofa' }, location: { ru: 'Ташкент', uz: 'Toshkent', en: 'Tashkent' }, area: '28 м²', year: '2025', image: image('photo-1618221195710-dd6b41faaea6') },
    { id: 'PROJECT-004', title: { ru: 'Гардеробная по индивидуальному проекту', uz: 'Individual loyiha bo‘yicha garderob', en: 'Bespoke walk-in closet' }, location: { ru: 'Бухара', uz: 'Buxoro', en: 'Bukhara' }, area: '12 м²', year: '2025', image: image('photo-1595515106969-1ce29566ff1c') },
    { id: 'PROJECT-005', title: { ru: 'Рабочее пространство для офиса', uz: 'Ofis uchun ish maydoni', en: 'Office workspace' }, location: { ru: 'Ташкент', uz: 'Toshkent', en: 'Tashkent' }, area: '45 м²', year: '2025', image: image('photo-1497366754035-f200968a6e72') },
    { id: 'PROJECT-006', title: { ru: 'Квартира с мебелью на заказ', uz: 'Buyurtma mebellari bilan xonadon', en: 'Apartment with custom furniture' }, location: { ru: 'Фергана', uz: 'Farg‘ona', en: 'Fergana' }, area: '76 м²', year: '2024', image: image('photo-1616486338812-3dadae4b4ace') }
];
export const initialEmployees = [];

export const statusLabels = {
    new: { ru: 'Новый', uz: 'Yangi', en: 'New' },
    calculation: { ru: 'Расчёт', uz: 'Hisob-kitob', en: 'Calculation' },
    agreement: { ru: 'Согласование', uz: 'Kelishuv', en: 'Agreement' },
    materials: { ru: 'Материалы', uz: 'Materiallar', en: 'Materials' },
    production: { ru: 'В производстве', uz: 'Ishlab chiqarishda', en: 'In production' },
    assembly: { ru: 'Сборка', uz: 'Yig‘ish', en: 'Assembly' },
    finishing: { ru: 'Отделка', uz: 'Yakuniy ishlov', en: 'Finishing' },
    qc: { ru: 'Проверка качества', uz: 'Sifat nazorati', en: 'Quality check' },
    ready: { ru: 'Готов', uz: 'Tayyor', en: 'Ready' },
    delivery: { ru: 'Доставка', uz: 'Yetkazib berish', en: 'Delivery' },
    completed: { ru: 'Завершён', uz: 'Yakunlangan', en: 'Completed' },
    cancelled: { ru: 'Отменён', uz: 'Bekor qilingan', en: 'Cancelled' }
};
export const productionStages = [
    { id: 'materials', label: statusLabels.materials },
    { id: 'production', label: statusLabels.production },
    { id: 'assembly', label: statusLabels.assembly },
    { id: 'finishing', label: statusLabels.finishing },
    { id: 'qc', label: statusLabels.qc },
    { id: 'ready', label: statusLabels.ready }
];
