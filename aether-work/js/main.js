import { ARTICLES, CATEGORIES } from './data.js';
import { PdfArchive } from './pdf-library.js';

const articles = ARTICLES;

const $ = (selector) => document.querySelector(selector);
    const articleGrid = $('#articleGrid');
    const searchInput = $('#searchInput');
    const emptyState = $('#emptyState');
    let activeCategory = 'Tümü';
    let currentArticle = null;

    function escapeHTML(value) {
      return String(value).replace(/[&<>"']/g, (char) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
      })[char]);
    }

    function renderArticles() {
      const query = searchInput.value.trim().toLocaleLowerCase('tr');
      const filtered = articles.filter((article) => {
        const categoryMatch = activeCategory === 'Tümü' || article.category === activeCategory;
        const searchable = `${article.title} ${article.description} ${article.category}`.toLocaleLowerCase('tr');
        return categoryMatch && searchable.includes(query);
      });

      articleGrid.innerHTML = filtered.map((article, index) => `
        <article class="article-card" tabindex="0" role="button" data-id="${escapeHTML(article.id)}" aria-label="${escapeHTML(article.title)} yazısını oku">
          <div class="card-top"><span class="card-category">${escapeHTML(article.category)}</span><span class="card-index">${String(index + 1).padStart(2, '0')}</span></div>
          <div class="card-glyph" aria-hidden="true">${escapeHTML(article.glyph || '·')}</div>
          <h3>${escapeHTML(article.title)}</h3>
          <p>${escapeHTML(article.description)}</p>
          <div class="card-bottom"><span>${escapeHTML(article.date)}</span><span class="card-arrow">↗</span></div>
        </article>
      `).join('');

      $('#archiveCount').textContent = `${String(filtered.length).padStart(2, '0')} METİN`;
      emptyState.style.display = filtered.length ? 'none' : 'block';
    }

    function renderFeatured() {
      const featured = articles[0];
      if (!featured) return;
      $('#featuredCategory').textContent = featured.category;
      $('#featuredTitle').textContent = featured.title;
      $('#featuredDescription').textContent = featured.description;
      $('#featuredDate').textContent = featured.date;
      $('#featuredRead').textContent = featured.readTime;
      $('#featuredLink').href = `#article/${featured.id}`;
      $('#featuredCard').dataset.id = featured.id;
    }

    function showHome(scrollToArchive = false) {
      $('#articlePage').style.display = 'none';
      $('#homePage').style.display = 'block';
      $('#readingProgress').style.width = '0';
      currentArticle = null;
      document.title = 'ÆTHER — Bağımsız Düşünce Arşivi';
      if (scrollToArchive) {
        setTimeout(() => $('#archive').scrollIntoView({ behavior: 'smooth' }), 30);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    function openArticle(id, updateHistory = true) {
      const article = articles.find((item) => item.id === id);
      if (!article) {
        showHome(false);
        return;
      }
      currentArticle = article;
      $('#homePage').style.display = 'none';
      $('#articlePage').style.display = 'block';
      $('#articleCategory').textContent = article.category;
      $('#articleTitle').textContent = article.title;
      $('#articleDescription').textContent = article.description;
      $('#articleDate').textContent = article.date;
      $('#articleReadTime').textContent = article.readTime;
      $('#articleBody').innerHTML = article.body;
      document.title = `${article.title} — ÆTHER`;
      if (updateHistory && location.hash !== `#article/${id}`) {
        history.pushState({ article: id }, '', `#article/${id}`);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
      closeMobileMenu();
    }

    function routeFromHash() {
      const match = location.hash.match(/^#article\/(.+)$/);
      if (match) openArticle(decodeURIComponent(match[1]), false);
      else {
        $('#articlePage').style.display = 'none';
        $('#homePage').style.display = 'block';
        currentArticle = null;
        document.title = 'ÆTHER — Bağımsız Düşünce Arşivi';
        if (location.hash === '#archive') setTimeout(() => $('#archive').scrollIntoView(), 30);
        if (location.hash === '#about') setTimeout(() => $('#about').scrollIntoView({ behavior: 'smooth' }), 30);
        if (location.hash === '#pdf-archive') setTimeout(() => $('#pdf-archive').scrollIntoView({ behavior: 'smooth' }), 30);
      }
    }

    function closeMobileMenu() {
      $('#mobileNav').classList.remove('open');
      $('#menuToggle').setAttribute('aria-expanded', 'false');
      $('#menuToggle').setAttribute('aria-label', 'Menüyü aç');
      document.body.classList.remove('menu-open');
    }

    // Category filters
    $('#filters').addEventListener('click', (event) => {
      const button = event.target.closest('.filter-btn');
      if (!button) return;
      activeCategory = button.dataset.category;
      document.querySelectorAll('.filter-btn').forEach((item) => item.classList.toggle('active', item === button));
      renderArticles();
    });

    // Search
    searchInput.addEventListener('input', renderArticles);

    // Open article cards, including keyboard activation
    articleGrid.addEventListener('click', (event) => {
      const card = event.target.closest('.article-card');
      if (card) openArticle(card.dataset.id);
    });
    articleGrid.addEventListener('keydown', (event) => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.article-card')) {
        event.preventDefault();
        openArticle(event.target.dataset.id);
      }
    });

    $('#featuredCard').addEventListener('click', (event) => {
      if (event.target.closest('a')) return;
      openArticle($('#featuredCard').dataset.id);
    });
    $('#featuredCard').addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') openArticle($('#featuredCard').dataset.id);
    });

    $('#articleBack').addEventListener('click', () => {
      history.pushState({}, '', '#archive');
      showHome(true);
    });
    window.addEventListener('popstate', routeFromHash);
    window.addEventListener('hashchange', routeFromHash);

    // Mobile navigation
    $('#menuToggle').addEventListener('click', () => {
      const open = $('#mobileNav').classList.toggle('open');
      $('#menuToggle').setAttribute('aria-expanded', String(open));
      $('#menuToggle').setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
      document.body.classList.toggle('menu-open', open);
    });
    $('#mobileNav').addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMobileMenu();
    });
    document.querySelectorAll('.desktop-nav a').forEach((link) => {
      link.addEventListener('click', () => {
        document.querySelectorAll('.desktop-nav a').forEach((item) => item.classList.toggle('active', item === link));
      });
    });

    // Reading progress indicator
    window.addEventListener('scroll', () => {
      if (!currentArticle) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? (window.scrollY / max) * 100 : 0;
      $('#readingProgress').style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }, { passive: true });

    // Copy the current article URL
    $('#copyLink').addEventListener('click', async () => {
      const button = $('#copyLink');
      try {
        await navigator.clipboard.writeText(location.href);
        button.lastChild.textContent = ' Kopyalandı';
      } catch (error) {
        button.lastChild.textContent = ' Bağlantı: ' + location.href;
      }
    });

    renderFeatured();
    renderArticles();
    routeFromHash();

// Kategori düğmeleri ve PDF arşivi aynı kategori listesini kullanır.
const categoryFilters = $('#filters');
categoryFilters.innerHTML = ['Tümü', ...CATEGORIES].map((category, index) => `
  <button class="filter-btn${index === 0 ? ' active' : ''}" data-category="${escapeHTML(category)}" type="button">${escapeHTML(category)}</button>
`).join('');

const pdfArchive = new PdfArchive({ categories: CATEGORIES });
pdfArchive.init();
