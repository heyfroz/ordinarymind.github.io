# ordinarymind.github.io

<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#10100f">
  <meta name="description" content="Felsefe, bilinç, metafizik ve varlık üzerine bağımsız yazılar ve düşünce notları.">
  <title>ÆTHER — Bağımsız Düşünce Arşivi</title>

  <style>
    /* =========================================================
       ÆTHER — Tek dosyalık kişisel yayın sitesi
       Renk, ölçü ve tipografi ayarları :root bölümünden değiştirilebilir.
       ========================================================= */

    @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap');

    :root {
      color-scheme: dark;
      --bg: #10100f;
      --bg-soft: #151513;
      --panel: #191916;
      --panel-hover: #1e1e1a;
      --text: #e8e5dc;
      --text-soft: #c1bdb2;
      --muted: #89877e;
      --faint: #626158;
      --line: rgba(224, 216, 194, .13);
      --accent: #c2a879;
      --accent-light: #ddc9a4;
      --serif: 'Playfair Display', Georgia, serif;
      --sans: 'DM Sans', Arial, sans-serif;
      --mono: 'DM Mono', monospace;
      --max: 1160px;
      --ease: cubic-bezier(.2,.7,.2,1);
    }

    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; scroll-padding-top: 100px; }
    body {
      margin: 0;
      background:
        radial-gradient(ellipse at 85% 5%, rgba(160, 132, 91, .075), transparent 28rem),
        var(--bg);
      color: var(--text);
      font-family: var(--sans);
      font-size: 15px;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    body.menu-open { overflow: hidden; }
    button, input { font: inherit; }
    button, a { -webkit-tap-highlight-color: transparent; }
    a { color: inherit; text-decoration: none; }
    button { color: inherit; }
    ::selection { color: #10100f; background: var(--accent-light); }
    .container { width: min(var(--max), calc(100% - 64px)); margin-inline: auto; }
    .eyebrow {
      display: inline-flex; align-items: center; gap: 11px;
      color: var(--accent); font: 11px var(--mono); letter-spacing: .17em;
      text-transform: uppercase;
    }
    .eyebrow::before { content: ''; width: 25px; height: 1px; background: var(--accent); opacity: .8; }
    .muted { color: var(--muted); }
    .serif { font-family: var(--serif); }
    .rule { height: 1px; background: var(--line); }

    /* Header */
    .site-header {
      position: sticky; top: 0; z-index: 50;
      height: 78px; border-bottom: 1px solid var(--line);
      background: rgba(16, 16, 15, .88); backdrop-filter: blur(18px);
    }
    .header-inner { height: 100%; display: flex; align-items: center; justify-content: space-between; }
    .brand { display: inline-flex; align-items: center; gap: 13px; min-width: 180px; }
    .brand-mark { width: 31px; height: 31px; color: var(--accent); }
    .brand-name { font: 20px var(--serif); letter-spacing: .19em; }
    .brand-sub { display: block; margin-top: -4px; color: var(--faint); font: 8px var(--mono); letter-spacing: .19em; }
    .desktop-nav { display: flex; align-items: center; gap: 35px; }
    .desktop-nav a, .header-action {
      color: var(--text-soft); font: 11px var(--mono); letter-spacing: .08em;
      text-transform: uppercase; transition: color .2s ease;
    }
    .desktop-nav a:hover, .desktop-nav a.active { color: var(--accent-light); }
    .header-action {
      display: inline-flex; align-items: center; gap: 10px;
      padding: 11px 15px; border: 1px solid var(--line); background: transparent;
      cursor: pointer; transition: border-color .2s ease, color .2s ease;
    }
    .header-action:hover { color: var(--accent-light); border-color: rgba(194,168,121,.55); }
    .header-action svg { width: 13px; height: 13px; }
    .menu-toggle { display: none; width: 42px; height: 42px; border: 1px solid var(--line); background: transparent; cursor: pointer; }
    .menu-toggle svg { width: 19px; height: 19px; }

    /* Hero */
    .hero { position: relative; padding: 108px 0 82px; overflow: hidden; }
    .hero-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(260px, .65fr); gap: 70px; align-items: center; }
    .hero h1 {
      max-width: 760px; margin: 25px 0 24px;
      font: 400 clamp(50px, 7.2vw, 94px)/1.04 var(--serif);
      letter-spacing: -.045em;
    }
    .hero h1 em { color: var(--accent-light); font-weight: 400; }
    .hero-copy { max-width: 570px; color: var(--text-soft); font-size: 15px; line-height: 1.95; }
    .hero-bottom { display: flex; align-items: center; flex-wrap: wrap; gap: 24px; margin-top: 36px; }
    .text-link { display: inline-flex; align-items: center; gap: 12px; color: var(--accent-light); font: 11px var(--mono); letter-spacing: .09em; text-transform: uppercase; }
    .text-link svg { width: 16px; height: 16px; transition: transform .2s var(--ease); }
    .text-link:hover svg { transform: translateX(5px); }
    .hero-note {
      position: relative; min-height: 310px; display: flex; flex-direction: column;
      justify-content: space-between; padding: 25px; border: 1px solid var(--line);
      background: linear-gradient(145deg, rgba(194,168,121,.08), rgba(255,255,255,.012) 55%, transparent);
      overflow: hidden;
    }
    .hero-note::before, .hero-note::after { content: ''; position: absolute; border: 1px solid rgba(194,168,121,.25); border-radius: 50%; pointer-events: none; }
    .hero-note::before { width: 260px; height: 260px; right: -78px; top: 15px; }
    .hero-note::after { width: 190px; height: 190px; right: -43px; top: 50px; }
    .note-top, .note-bottom { position: relative; z-index: 1; display: flex; justify-content: space-between; gap: 12px; color: var(--muted); font: 9px var(--mono); letter-spacing: .12em; text-transform: uppercase; }
    .note-symbol { position: relative; z-index: 1; align-self: center; color: var(--accent); font: 112px/.9 var(--serif); opacity: .83; transform: translateX(-5px); }
    .note-bottom span:last-child { color: var(--accent); }

    /* Intro strip */
    .meta-strip { border-block: 1px solid var(--line); background: rgba(255,255,255,.012); }
    .meta-inner { min-height: 66px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
    .meta-item { display: flex; align-items: center; gap: 12px; color: var(--muted); font: 10px var(--mono); letter-spacing: .1em; text-transform: uppercase; }
    .meta-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--accent); }

    /* Featured */
    .section { padding: 105px 0; }
    .section-heading { display: flex; justify-content: space-between; align-items: end; gap: 25px; margin-bottom: 38px; }
    .section-heading h2 { margin: 12px 0 0; font: 400 clamp(32px, 4vw, 48px)/1.15 var(--serif); letter-spacing: -.025em; }
    .section-heading p { max-width: 350px; margin: 0; color: var(--muted); font-size: 12px; line-height: 1.8; }
    .featured-card {
      display: grid; grid-template-columns: 1.02fr .98fr; min-height: 405px;
      border: 1px solid var(--line); background: var(--bg-soft); cursor: pointer;
      transition: border-color .25s ease, transform .25s var(--ease);
    }
    .featured-card:hover { border-color: rgba(194,168,121,.5); transform: translateY(-3px); }
    .featured-art { position: relative; min-height: 350px; overflow: hidden; background: #22211c; }
    .featured-art::before { content: ''; position: absolute; width: 340px; height: 340px; left: 50%; top: 50%; transform: translate(-50%,-50%); border: 1px solid rgba(220,199,160,.43); border-radius: 50%; box-shadow: 0 0 0 30px rgba(220,199,160,.025), 0 0 0 70px rgba(220,199,160,.02), inset 0 0 70px rgba(220,199,160,.04); }
    .featured-art::after { content: 'Æ'; position: absolute; left: 50%; top: 50%; transform: translate(-50%,-52%); color: rgba(222,203,166,.78); font: 170px var(--serif); }
    .art-caption { position: absolute; left: 25px; bottom: 23px; z-index: 1; color: rgba(235,225,204,.64); font: 9px var(--mono); letter-spacing: .16em; }
    .featured-content { display: flex; flex-direction: column; justify-content: center; padding: clamp(30px, 5vw, 65px); }
    .featured-content h3 { max-width: 470px; margin: 20px 0 15px; font: 400 clamp(31px, 3.5vw, 45px)/1.15 var(--serif); }
    .featured-content p { max-width: 470px; margin: 0; color: var(--muted); font-size: 13px; line-height: 1.9; }
    .featured-meta { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 28px; color: var(--faint); font: 9px var(--mono); letter-spacing: .08em; text-transform: uppercase; }
    .featured-content .text-link { margin-top: 35px; }

    /* Archive */
    .archive-section { padding: 15px 0 110px; }
    .archive-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin: 35px 0 28px; }
    .filters { display: flex; flex-wrap: wrap; gap: 8px; }
    .filter-btn {
      border: 1px solid var(--line); background: transparent; color: var(--muted);
      padding: 9px 13px; font: 10px var(--mono); letter-spacing: .04em; cursor: pointer;
      transition: all .2s ease;
    }
    .filter-btn:hover, .filter-btn.active { color: var(--bg); background: var(--accent); border-color: var(--accent); }
    .search-wrap { position: relative; width: min(270px, 100%); flex-shrink: 0; }
    .search-wrap svg { position: absolute; left: 13px; top: 50%; width: 15px; height: 15px; transform: translateY(-50%); color: var(--faint); pointer-events: none; }
    .search-input { width: 100%; height: 39px; padding: 0 13px 0 38px; border: 1px solid var(--line); outline: none; background: #141411; color: var(--text); font: 11px var(--sans); }
    .search-input::placeholder { color: var(--faint); }
    .search-input:focus { border-color: rgba(194,168,121,.6); }
    .archive-count { margin-bottom: 17px; color: var(--faint); font: 9px var(--mono); letter-spacing: .12em; text-transform: uppercase; }
    .article-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
    .article-card {
      min-height: 295px; display: flex; flex-direction: column; align-items: flex-start;
      padding: 25px; border: 1px solid var(--line); background: var(--bg-soft);
      cursor: pointer; transition: transform .25s var(--ease), border-color .25s ease, background .25s ease;
    }
    .article-card:hover { transform: translateY(-4px); border-color: rgba(194,168,121,.48); background: var(--panel-hover); }
    .card-top { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .card-category { color: var(--accent); font: 9px var(--mono); letter-spacing: .12em; text-transform: uppercase; }
    .card-index { color: var(--faint); font: 10px var(--mono); }
    .card-glyph { width: 100%; height: 70px; display: flex; align-items: center; justify-content: center; margin: 19px 0 14px; border-block: 1px solid var(--line); color: rgba(194,168,121,.62); font: 51px var(--serif); }
    .article-card h3 { margin: 0 0 10px; font: 400 22px/1.25 var(--serif); }
    .article-card p { margin: 0; color: var(--muted); font-size: 11px; line-height: 1.8; }
    .card-bottom { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: auto; padding-top: 23px; color: var(--faint); font: 9px var(--mono); letter-spacing: .05em; text-transform: uppercase; }
    .card-arrow { color: var(--accent); font-size: 15px; transition: transform .2s ease; }
    .article-card:hover .card-arrow { transform: translateX(4px); }
    .empty-state { display: none; padding: 55px 20px; border: 1px dashed var(--line); color: var(--muted); text-align: center; font-size: 13px; }

    /* Manifesto / about */
    .manifesto { padding: 80px 0 90px; border-block: 1px solid var(--line); background: linear-gradient(100deg, rgba(194,168,121,.055), transparent 65%); }
    .manifesto-grid { display: grid; grid-template-columns: .7fr 1.3fr; gap: 70px; align-items: start; }
    .manifesto-title { color: var(--muted); font: 10px var(--mono); letter-spacing: .15em; text-transform: uppercase; }
    .manifesto blockquote { margin: 0; max-width: 800px; font: 400 clamp(27px, 4vw, 43px)/1.35 var(--serif); letter-spacing: -.02em; }
    .manifesto blockquote em { color: var(--accent-light); }
    .manifesto-copy { margin: 25px 0 0; max-width: 610px; color: var(--muted); font-size: 12px; line-height: 2; }

    /* Footer */
    .site-footer { padding: 34px 0; }
    .footer-inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
    .footer-copy, .footer-note { color: var(--faint); font: 9px var(--mono); letter-spacing: .08em; text-transform: uppercase; }
    .footer-mark { color: var(--accent); font: 19px var(--serif); letter-spacing: .17em; }

    /* Article reading view */
    #articlePage { display: none; min-height: 70vh; }
    .reading-progress { position: fixed; top: 77px; left: 0; z-index: 49; width: 0; height: 2px; background: var(--accent); transition: width .08s linear; }
    .article-shell { width: min(850px, calc(100% - 48px)); margin: 0 auto; padding: 63px 0 110px; }
    .article-back { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 48px; border: 0; padding: 0; color: var(--muted); background: transparent; font: 10px var(--mono); letter-spacing: .1em; text-transform: uppercase; cursor: pointer; }
    .article-back:hover { color: var(--accent-light); }
    .article-back svg { width: 15px; height: 15px; }
    .article-header { padding-bottom: 38px; border-bottom: 1px solid var(--line); }
    .article-header h1 { max-width: 800px; margin: 20px 0 18px; font: 400 clamp(40px, 7vw, 70px)/1.08 var(--serif); letter-spacing: -.04em; }
    .article-deck { max-width: 690px; margin: 0; color: var(--text-soft); font-size: 16px; line-height: 1.8; }
    .article-byline { display: flex; flex-wrap: wrap; gap: 18px; margin-top: 27px; color: var(--faint); font: 9px var(--mono); letter-spacing: .1em; text-transform: uppercase; }
    .article-cover { position: relative; height: 210px; margin: 38px 0 48px; overflow: hidden; border: 1px solid var(--line); background: linear-gradient(120deg, #24221c, #171714); }
    .article-cover::before { content: ''; position: absolute; width: 260px; height: 260px; left: 50%; top: 50%; transform: translate(-50%,-50%); border: 1px solid rgba(220,199,160,.35); border-radius: 50%; box-shadow: 0 0 0 25px rgba(220,199,160,.025), 0 0 0 58px rgba(220,199,160,.025); }
    .article-cover::after { content: 'Æ'; position: absolute; left: 50%; top: 50%; transform: translate(-50%,-52%); color: rgba(222,203,166,.58); font: 115px var(--serif); }
    .article-body { color: #c9c5ba; font: 16px/2.05 var(--serif); }
    .article-body p { margin: 0 0 25px; }
    .article-body h2 { margin: 52px 0 18px; color: var(--text); font: 400 30px/1.25 var(--serif); }
    .article-body h3 { margin: 38px 0 14px; color: var(--text); font: 400 23px/1.3 var(--serif); }
    .article-body blockquote { margin: 38px 0; padding: 5px 0 5px 24px; border-left: 1px solid var(--accent); color: var(--accent-light); font: italic 22px/1.6 var(--serif); }
    .article-body ul { margin: 0 0 28px; padding-left: 22px; }
    .article-body li { margin: 8px 0; }
    .article-body strong { color: var(--text); font-weight: 600; }
    .article-end { margin-top: 55px; padding-top: 24px; border-top: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: 18px; }
    .article-end span { color: var(--faint); font: 9px var(--mono); letter-spacing: .1em; text-transform: uppercase; }
    .copy-link { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); padding: 9px 12px; color: var(--text-soft); background: transparent; font: 9px var(--mono); text-transform: uppercase; cursor: pointer; }
    .copy-link:hover { border-color: var(--accent); color: var(--accent-light); }
    .copy-link svg { width: 13px; height: 13px; }

    /* Mobile menu */
    .mobile-nav { display: none; position: fixed; inset: 78px 0 0; z-index: 48; padding: 30px 32px; background: rgba(16,16,15,.98); }
    .mobile-nav.open { display: flex; flex-direction: column; gap: 0; }
    .mobile-nav a { padding: 19px 0; border-bottom: 1px solid var(--line); color: var(--text); font: 25px var(--serif); }
    .mobile-nav .mobile-caption { margin-top: auto; color: var(--faint); font: 9px var(--mono); letter-spacing: .15em; }

    @media (max-width: 850px) {
      .hero-grid { grid-template-columns: 1fr; gap: 42px; }
      .hero-note { min-height: 220px; }
      .note-symbol { font-size: 85px; }
      .featured-card { grid-template-columns: 1fr; }
      .featured-art { min-height: 270px; }
      .article-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .manifesto-grid { grid-template-columns: 1fr; gap: 25px; }
    }
    @media (max-width: 620px) {
      .container { width: calc(100% - 40px); }
      .site-header { height: 70px; }
      .brand { min-width: 0; }
      .brand-name { font-size: 18px; }
      .desktop-nav, .header-action { display: none; }
      .menu-toggle { display: grid; place-items: center; }
      .mobile-nav { inset-top: 70px; top: 70px; padding-inline: 22px; }
      .hero { padding: 75px 0 62px; }
      .hero h1 { font-size: clamp(48px, 13vw, 68px); }
      .hero-copy { font-size: 13px; }
      .hero-note { min-height: 190px; }
      .meta-inner { justify-content: flex-start; flex-wrap: wrap; padding: 16px 0; gap: 12px 24px; }
      .meta-item { font-size: 8px; }
      .section { padding: 75px 0; }
      .section-heading { display: block; }
      .section-heading p { margin-top: 13px; }
      .featured-art { min-height: 220px; }
      .featured-art::before { width: 250px; height: 250px; }
      .featured-art::after { font-size: 130px; }
      .featured-content { padding: 28px 23px 32px; }
      .archive-section { padding-bottom: 75px; }
      .archive-toolbar { align-items: stretch; flex-direction: column; }
      .search-wrap { width: 100%; }
      .article-grid { grid-template-columns: 1fr; }
      .article-card { min-height: 260px; }
      .manifesto { padding: 65px 0; }
      .footer-inner { align-items: flex-start; flex-direction: column; }
      .article-shell { width: calc(100% - 40px); padding-top: 42px; }
      .article-back { margin-bottom: 35px; }
      .article-cover { height: 160px; margin: 30px 0 35px; }
      .article-body { font-size: 15px; }
      .article-body h2 { font-size: 26px; }
      .reading-progress { top: 69px; }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; }
    }
    @media print {
      body { background: #fff; color: #111; }
      .site-header, .site-footer, .reading-progress, .article-back, .article-cover, .article-end { display: none !important; }
      #articlePage { display: block !important; }
      .article-shell { width: 100%; padding: 0; }
      .article-body { color: #222; }
    }
  </style>
</head>
<body>
  <div class="reading-progress" id="readingProgress"></div>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="#home" aria-label="ÆTHER ana sayfa">
        <svg class="brand-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="15.5" stroke="currentColor" stroke-width=".8"/>
          <path d="M9 26.5 20 8l11 18.5M13.2 20h13.6" stroke="currentColor" stroke-width=".9"/>
          <circle cx="20" cy="20" r="2" fill="currentColor"/>
        </svg>
        <span><span class="brand-name">ÆTHER</span><span class="brand-sub">INDEPENDENT JOURNAL</span></span>
      </a>

      <nav class="desktop-nav" aria-label="Ana navigasyon">
        <a href="#home" class="active" data-nav="home">Ana sayfa</a>
        <a href="#archive" data-nav="archive">Yazılar</a>
        <a href="#about" data-nav="about">Hakkında</a>
      </nav>

      <a class="header-action" href="#archive">
        Arşivi keşfet
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </a>

      <button class="menu-toggle" id="menuToggle" aria-label="Menüyü aç" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
      </button>
    </div>
  </header>

  <nav class="mobile-nav" id="mobileNav" aria-label="Mobil navigasyon">
    <a href="#home">Ana sayfa</a>
    <a href="#archive">Yazılar</a>
    <a href="#about">Hakkında</a>
    <span class="mobile-caption">DÜŞÜNCEYE AÇIK BİR ALAN</span>
  </nav>

  <main id="homePage">
    <section class="hero" id="home">
      <div class="container hero-grid">
        <div>
          <span class="eyebrow">Bağımsız düşünce arşivi</span>
          <h1>Fikirlerin<br><em>ötesine</em> bak.</h1>
          <p class="hero-copy">
            Felsefe, bilinç, metafizik ve varlık üzerine notlar. Burada hazır cevaplardan çok,
            soruların kendisiyle; yerleşik kabullerden çok, onları mümkün kılan düşünce
            biçimleriyle ilgileniyoruz.
          </p>
          <div class="hero-bottom">
            <a class="text-link" href="#archive">Yazıları incele <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
            <span class="muted" style="font:9px var(--mono); letter-spacing:.1em;">OKUMAK · SORGULAMAK · YENİDEN DÜŞÜNMEK</span>
          </div>
        </div>
        <aside class="hero-note" aria-label="Yayın mottosu">
          <div class="note-top"><span>VOL. 01</span><span>EST. MMXXVI</span></div>
          <div class="note-symbol" aria-hidden="true">Æ</div>
          <div class="note-bottom"><span>THE INNER / THE OUTER</span><span>01 — ∞</span></div>
        </aside>
      </div>
    </section>

    <div class="meta-strip">
      <div class="container meta-inner">
        <div class="meta-item"><span class="meta-dot"></span> Bağımsız yayın</div>
        <div class="meta-item">Felsefe & düşünce</div>
        <div class="meta-item">Açık uçlu araştırma</div>
        <div class="meta-item">Dijital arşiv · 2026</div>
      </div>
    </div>

    <section class="section container" id="featuredSection">
      <div class="section-heading">
        <div>
          <span class="eyebrow">Editörün seçimi</span>
          <h2>Öne çıkan yazı</h2>
        </div>
        <p>Arşivden seçilmiş bir düşünce. Her metin, bir sonuca ulaşmaktan önce yeni bir soru açmayı amaçlar.</p>
      </div>
      <article class="featured-card" id="featuredCard" tabindex="0" role="button" aria-label="Öne çıkan yazıyı oku">
        <div class="featured-art"><span class="art-caption">FIG. 001 — THE QUESTION OF BEING</span></div>
        <div class="featured-content">
          <span class="eyebrow" id="featuredCategory">Ontoloji</span>
          <h3 id="featuredTitle">Ezoterik Ontoloji: Varlığın Görünmeyen Zemini</h3>
          <p id="featuredDescription">Varlığın özü, gerçekliğin kaynağı ve deneyimin sınırları üzerine bir araştırma.</p>
          <div class="featured-meta"><span id="featuredDate">14 Aralık 2026</span><span id="featuredRead">8 dakika okuma</span></div>
          <a class="text-link" href="#article/ezoterik-ontoloji" id="featuredLink">Yazıyı oku <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
        </div>
      </article>
    </section>

    <section class="archive-section container" id="archive">
      <div class="section-heading">
        <div>
          <span class="eyebrow">Düşünce arşivi</span>
          <h2>Son yazılar</h2>
        </div>
        <p>Konulara göre göz at, ilgini çeken kavramı ara veya arşivi kendi ritminde keşfet.</p>
      </div>

      <div class="archive-toolbar">
        <div class="filters" id="filters" aria-label="Kategori filtreleri">
          <button class="filter-btn active" data-category="Tümü">Tümü</button>
          <button class="filter-btn" data-category="Felsefe">Felsefe</button>
          <button class="filter-btn" data-category="Metafizik">Metafizik</button>
          <button class="filter-btn" data-category="Bilinç">Bilinç</button>
          <button class="filter-btn" data-category="Kuram">Kuram</button>
        </div>
        <label class="search-wrap">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.6" stroke="currentColor" stroke-width="1.2"/><path d="m13 13 4 4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>
          <input class="search-input" id="searchInput" type="search" placeholder="Yazılarda ara..." aria-label="Yazılarda ara">
        </label>
      </div>

      <div class="archive-count" id="archiveCount">04 METİN</div>
      <div class="article-grid" id="articleGrid"></div>
      <div class="empty-state" id="emptyState">Aramanla eşleşen bir yazı bulunamadı.</div>
    </section>

    <section class="manifesto" id="about">
      <div class="container manifesto-grid">
        <div class="manifesto-title">Bu arşivin yaklaşımı</div>
        <div>
          <blockquote>“Düşüncenin görevi yalnızca cevap vermek değil, <em>sorunun sınırlarını</em> da görünür kılmaktır.”</blockquote>
          <p class="manifesto-copy">
            ÆTHER; felsefi, metafizik ve psikolojik meseleleri özgürce incelemek için oluşturulmuş
            kişisel bir yayın alanıdır. Buradaki metinler nihai hakikat iddiası taşımaz. Amaç,
            iddiaları gerekçeleriyle ele almak, kavramları birbirinden ayırmak ve sezgiyi eleştirel
            düşünceyle birlikte değerlendirmektir.
          </p>
        </div>
      </div>
    </section>
  </main>

  <main id="articlePage" aria-live="polite">
    <article class="article-shell">
      <button class="article-back" id="articleBack" type="button">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M16 10H4m5 5-5-5 5-5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        Arşive dön
      </button>
      <header class="article-header">
        <span class="eyebrow" id="articleCategory">Metafizik</span>
        <h1 id="articleTitle">Yazı başlığı</h1>
        <p class="article-deck" id="articleDescription"></p>
        <div class="article-byline">
          <span>ÆTHER / EDITORIAL</span>
          <span id="articleDate"></span>
          <span id="articleReadTime"></span>
        </div>
      </header>
      <div class="article-cover" aria-hidden="true"></div>
      <div class="article-body" id="articleBody"></div>
      <div class="article-end">
        <span>Metnin sonu · ÆTHER arşivi</span>
        <button class="copy-link" id="copyLink" type="button">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M8 12.5 12.5 8m-6.8 1.2L4.3 10.6a3.3 3.3 0 0 0 4.7 4.7l1.6-1.6m.1-5.9 1.6-1.6a3.3 3.3 0 0 1 4.7 4.7l-1.4 1.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>
          Bağlantıyı kopyala
        </button>
      </div>
    </article>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span class="footer-copy">© 2026 ÆTHER — Bağımsız düşünce arşivi</span>
      <span class="footer-mark">ÆTHER</span>
      <span class="footer-note">Merakın başladığı yer</span>
    </div>
  </footer>

  <script>
    /* =========================================================
       YENİ YAZI EKLEME
       Aşağıdaki articles dizisine yeni bir nesne ekle.
       id: URL'de kullanılacak benzersiz kısa ad.
       body: HTML içerik. Paragraflar için <p>, ara başlık için <h2> kullan.
       ========================================================= */

    const articles = [
      {
        id: 'ezoterik-ontoloji',
        title: 'Ezoterik Ontoloji: Varlığın Görünmeyen Zemini',
        category: 'Metafizik',
        date: '14 Aralık 2026',
        readTime: '8 dakika okuma',
        glyph: 'Æ',
        description: 'Varlığın özü, gerçekliğin kaynağı ve deneyimin sınırları üzerine bir araştırma.',
        body: `
          <p>Ontoloji, en temel anlamıyla, neyin var olduğunu ve var olmanın ne anlama geldiğini araştırır. Ancak bu araştırma yalnızca görünen nesnelerin sınıflandırılmasıyla sınırlı değildir. Varlığın hangi temele dayandığı, deneyimin gerçekliği nasıl kurduğu ve fiziksel açıklamaların nerede yeterli olduğu da ontolojik soruların parçasıdır.</p>
          <p>Ezoterik bir yaklaşım, görünür dünyanın ardında başka bir düzen bulunduğunu varsayabilir. Fakat bu varsayımı doğrudan kanıtlanmış bir gerçek olarak sunmak yerine, hangi öncüllere dayandığını ve ne tür sonuçlar ürettiğini incelemek gerekir. Bir düşüncenin ilgi çekici olması, onu kendiliğinden doğru yapmaz.</p>
          <h2>Kaynak sorunu</h2>
          <p>Varlığın kaynağını açıklama girişimleri farklı biçimlerde ortaya çıkar: kimi yaklaşımlar maddi süreçleri temel alır, kimileri zihni veya bilinci önceliklendirir, kimileri ise bunların ikisini de daha kapsayıcı bir ilkenin görünümleri olarak yorumlar. Bu seçeneklerin her biri farklı bir başlangıç noktası seçer.</p>
          <blockquote>Bir açıklamanın gücü, yalnızca neyi açıkladığında değil, hangi soruları açıkta bıraktığında da ölçülür.</blockquote>
          <p>Burada önemli olan, bir yaklaşımı diğerinin yerine aceleyle geçirmek değildir. Önce “kaynak”, “öz”, “madde” ve “bilinç” kavramlarının hangi anlamda kullanıldığını belirlemek gerekir. Aynı sözcük, farklı sistemlerde farklı işlevler üstlenebilir.</p>
          <h2>Deneyim ve yorum</h2>
          <p>İnsanın içsel deneyimleri, kişisel anlam dünyasının oluşumunda güçlü bir yere sahiptir. Bununla birlikte, öznel bir deneyim ile dış dünyaya ilişkin doğrulanabilir bir iddia aynı epistemik statüde değildir. Deneyimin kişi için taşıdığı anlamı kabul etmek, ondan çıkarılan her metafizik sonucu da kabul etmeyi gerektirmez.</p>
          <p>Bu ayrım, ezoterik düşüncenin felsefi açıdan daha dikkatli kurulmasına yardımcı olur. Sezgi bir araştırma başlangıcı olabilir; fakat kavramsal açıklık, tutarlılık ve eleştiriye açıklık olmadan yeterli bir gerekçe hâline gelmez.</p>
          <h2>Açık kalan soru</h2>
          <p>Belki de asıl mesele, gerçekliğin tek bir tanımını ilan etmekten önce, kullandığımız tanımların sınırlarını görünür kılmaktır. Ontolojik araştırma bu nedenle kapanmış bir sistemden çok, sürekli gözden geçirilen bir düşünce faaliyeti olarak ele alınabilir.</p>
        `
      },
      {
        id: 'bilincin-sinirlari',
        title: 'Bilinç ve Maddenin Sınırları',
        category: 'Bilinç',
        date: '09 Aralık 2026',
        readTime: '6 dakika okuma',
        glyph: '◌',
        description: 'Zihinsel deneyimin fiziksel açıklamalarla ilişkisi ve açıklama probleminin doğası.',
        body: `
          <p>Bilinç üzerine düşünürken iki ayrı soruyu birbirine karıştırmak kolaydır: Beyinde hangi süreçler gerçekleşiyor ve bu süreçlere neden belirli bir öznel deneyim eşlik ediyor? İlk soru deneysel yöntemlerle araştırılabilir. İkinci soru ise deneysel bulguların yanı sıra kavramsal ve felsefi çözümlemeyi de gerektirir.</p>
          <h2>Açıklamak ve deneyimlemek</h2>
          <p>Bir deneyimin hangi koşullarda ortaya çıktığını açıklamak, o deneyimin nasıl hissedildiğini bütünüyle açıklamakla aynı şey değildir. Örneğin algının sinirsel mekanizmalarını incelemek son derece değerlidir; ancak üçüncü şahıs açıklaması ile birinci şahıs deneyimi arasındaki ilişki ayrıca ele alınmalıdır.</p>
          <p>Bu ayrım, fiziksel açıklamaların geçersiz olduğu anlamına gelmez. Yalnızca açıklamanın kapsamını ve hangi soruya cevap verdiğini netleştirmemiz gerektiğini gösterir.</p>
          <h2>İki uçtan kaçınmak</h2>
          <p>Bir tarafta bilincin bütün yönlerinin zaten çözüldüğünü varsaymak, diğer tarafta açıklanamayan her noktayı doğaüstü bir kanıt saymak bulunur. Her iki tutum da araştırmayı erken kapatır. Daha verimli yaklaşım, bilinenleri, bilinmeyenleri ve henüz spekülatif olan yorumları birbirinden ayırmaktır.</p>
          <blockquote>Bir problemin henüz çözülmemiş olması, önerilen her çözümün doğru olduğu anlamına gelmez.</blockquote>
          <p>Bilinç araştırmalarının felsefi değeri, bu ayrımları koruyarak farklı açıklama modellerini karşılaştırabilmesinde yatar.</p>
        `
      },
      {
        id: 'kaos-ve-olasilik',
        title: 'Kaos, Olasılık ve Alternatifler',
        category: 'Kuram',
        date: '02 Aralık 2026',
        readTime: '5 dakika okuma',
        glyph: '∞',
        description: 'Kaos kavramını düzensizlikten ibaret görmeyen alternatif bir düşünme denemesi.',
        body: `
          <p>Gündelik dilde kaos çoğu zaman düzensizlikle eş anlamlı kullanılır. Oysa bilimsel ve felsefi bağlamlarda kavram daha dikkatli ele alınmalıdır. Özellikle kaos teorisi, belirli dinamik sistemlerde başlangıç koşullarına duyarlılığı ve karmaşık davranış örüntülerini inceler.</p>
          <h2>Belirsizlik, rastlantı değildir</h2>
          <p>Bir sistemin uzun vadeli davranışını öngörmenin zorlaşması, sistemin kuralsız olduğu anlamına gelmez. Bazen kurallar belirli olduğu hâlde başlangıç koşullarındaki küçük farklılıklar sonuçlarda büyük değişimlere yol açabilir.</p>
          <p>Bu ayrım, kaosu metafor olarak kullanan düşünce sistemleri için de önemlidir. Metafor, yeni sorular üretmekte işe yarayabilir; ancak bilimsel bir terimin anlamını otomatik olarak devralmaz.</p>
          <h2>Alternatif düşünme</h2>
          <p>Alternatifler üretmek, düşüncenin olasılık alanını genişletir. Fakat her alternatif aynı ölçüde tutarlı veya açıklayıcı değildir. Bu nedenle seçenekleri yalnızca çoğaltmak değil, onları gerekçelerine göre değerlendirmek de gerekir.</p>
          <blockquote>Olasılıkların çoğalması, ölçütlerin ortadan kalkmasını gerektirmez.</blockquote>
          <p>Kaos üzerine düşünmenin verimli hâli, düzensizliği yüceltmek değil; düzen, belirsizlik ve öngörü arasındaki ilişkiyi daha iyi anlamaya çalışmaktır.</p>
        `
      },
      {
        id: 'suphe-yontemi',
        title: 'Şüphe Bir Yöntem Olarak',
        category: 'Felsefe',
        date: '26 Kasım 2026',
        readTime: '4 dakika okuma',
        glyph: '∴',
        description: 'Şüpheciliğin inkâr değil, iddiaları sınama disiplini olarak anlaşılması.',
        body: `
          <p>Şüphe etmek, her şeyi reddetmek değildir. Daha güçlü bir anlamıyla şüphe, bir iddianın hangi gerekçelerle savunulduğunu araştırma ve bu gerekçelerin yeterliliğini sınama yöntemidir.</p>
          <h2>Şüphenin ölçütü</h2>
          <p>Her iddiaya aynı soruları yöneltmek mümkündür: İddia tam olarak ne söylüyor? Hangi varsayımlara dayanıyor? Hangi kanıtlarla destekleniyor? Hangi koşullarda yanlışlanabilir veya yeniden değerlendirilmesi gerekir?</p>
          <p>Bu sorular yalnızca başkalarının fikirlerine değil, kişinin kendi düşüncelerine de yöneltilmelidir. Aksi hâlde şüphe, hakikati arama yöntemi olmaktan çıkıp yalnızca karşıt görüşleri eleme aracına dönüşür.</p>
          <h2>Eleştirel tutarlılık</h2>
          <p>Bir düşünceyi savunmak kadar, onun zayıf noktalarını tanımak da entelektüel dürüstlüğün parçasıdır. Fikir değiştirmek her zaman tutarsızlık değildir; yeni gerekçeler karşısında eski yargıyı gözden geçirmek bazen tutarlılığın gereğidir.</p>
          <blockquote>Şüphe, düşüncenin düşmanı değil; denetim mekanizmasıdır.</blockquote>
        `
      }
    ];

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
        if (location.hash === '#about') setTimeout(() => $('#about').scrollIntoView(), 30);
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
  </script>
</body>
</html>
