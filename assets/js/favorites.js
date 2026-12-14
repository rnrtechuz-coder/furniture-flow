// assets/js/modules/favorites.js

export class FavoritesManager {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('favorites')) || [];
    }
    
    save() {
        localStorage.setItem('favorites', JSON.stringify(this.items));
    }
    
    add(productId) {
        if (!this.items.includes(productId)) {
            this.items.push(productId);
            this.save();
        }
    }
    
    remove(productId) {
        this.items = this.items.filter(id => id !== productId);
        this.save();
    }
    
    toggle(productId) {
        if (this.items.includes(productId)) {
            this.remove(productId);
            return false;
        } else {
            this.add(productId);
            return true;
        }
    }
    
    isFavorite(productId) {
        return this.items.includes(productId);
    }
    
    getItems() {
        return this.items;
    }
}