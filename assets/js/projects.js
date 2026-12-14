// assets/js/projects.js
import { db } from './core/db.js';
import { i18n } from './core/i18n.js';
import app from './app.js';

async function render() {
    await app.ready;
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;
    const projects = await db.getAll('projects');
    grid.innerHTML = projects.map(pr => {
        const title = typeof pr.title === 'object' ? (pr.title[i18n.getLang()] || pr.title.ru) : pr.title;
        const location = typeof pr.location === 'object' ? (pr.location[i18n.getLang()] || pr.location.ru) : pr.location;
        return `
            <div class="project-card">
                <img src="${pr.image}" alt="${title}" loading="lazy">
                <div class="project-card-content">
                    <h3 class="project-card-title">${title}</h3>
                    <div class="project-card-location">${location} · ${pr.area} · ${pr.year}</div>
                </div>
            </div>
        `;
    }).join('');
}

render();
i18n.onChange(() => render());