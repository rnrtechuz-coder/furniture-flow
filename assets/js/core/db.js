// assets/js/core/db.js
import { initialCategories, initialProducts, initialOrders, initialCustomOrders, initialCustomers, initialMaterials, initialProduction, initialReviews, initialProjects, initialEmployees } from './data.js';

const DB_NAME = 'FurnitureFlowDB';
const DB_VERSION = 1;

class DB {
    constructor() {
        this.db = null;
        this.opening = null;
    }

    async open() {
        if (this.db) return this.db;
        if (this.opening) return this.opening;
        this.opening = new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onerror = () => {
                this.opening = null;
                reject(req.error);
            };
            req.onsuccess = async () => {
                this.db = req.result;
                try {
                    await this.seedIfEmpty();
                    resolve(this.db);
                } catch (error) {
                    this.opening = null;
                    reject(error);
                }
            };
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                const stores = ['categories', 'products', 'orders', 'customOrders', 'customers', 'materials', 'production', 'reviews', 'projects', 'employees', 'images'];
                stores.forEach(name => {
                    if (!db.objectStoreNames.contains(name)) {
                        db.createObjectStore(name, { keyPath: 'id' });
                    }
                });
            };
        });
        return this.opening;
    }

    async getAll(store) {
        await this.open();
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(store, 'readonly');
            const req = tx.objectStore(store).getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => reject(req.error);
        });
    }

    async get(store, id) {
        await this.open();
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(store, 'readonly');
            const req = tx.objectStore(store).get(id);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async put(store, item) {
        await this.open();
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(store, 'readwrite');
            const req = tx.objectStore(store).put(item);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async add(store, item) {
        await this.open();
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(store, 'readwrite');
            const req = tx.objectStore(store).add(item);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async delete(store, id) {
        await this.open();
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(store, 'readwrite');
            const req = tx.objectStore(store).delete(id);
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    async clear(store) {
        await this.open();
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(store, 'readwrite');
            const req = tx.objectStore(store).clear();
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    async count(store) {
        await this.open();
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(store, 'readonly');
            const req = tx.objectStore(store).count();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async seedIfEmpty() {
        await this.open();
        const seeds = [
            ['categories', initialCategories],
            ['products', initialProducts],
            ['orders', initialOrders],
            ['customOrders', initialCustomOrders],
            ['customers', initialCustomers],
            ['materials', initialMaterials],
            ['production', initialProduction],
            ['reviews', initialReviews],
            ['projects', initialProjects],
            ['employees', initialEmployees]
        ];
        for (const [store, data] of seeds) {
            const count = await this.count(store);
            if (count === 0) {
                for (const item of data) {
                    await this.put(store, item);
                }
            }
        }
    }

    async resetAll() {
        await this.open();
        const stores = ['categories', 'products', 'orders', 'customOrders', 'customers', 'materials', 'production', 'reviews', 'projects', 'employees', 'images'];
        for (const store of stores) {
            await this.clear(store);
        }
        await this.seedIfEmpty();
    }

    async exportAll() {
        const data = {};
        const stores = ['categories', 'products', 'orders', 'customOrders', 'customers', 'materials', 'production', 'reviews', 'projects', 'employees'];
        for (const store of stores) {
            data[store] = await this.getAll(store);
        }
        return data;
    }

    async importAll(data) {
        for (const [store, items] of Object.entries(data)) {
            await this.clear(store);
            for (const item of items) {
                await this.put(store, item);
            }
        }
    }
}

export const db = new DB();