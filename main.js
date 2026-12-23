/* =========================================================
   قالب فروشگاهی لادینو — JavaScript خالص (بدون فریم‌ورک)
   فایل مشترک تمام صفحات
   ========================================================= */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const PAGE = document.body.dataset.page || 'home';
  /* دو صفحهٔ پیگیری به یکی تبدیل شدند؛ لینک‌های قدیمی همچنان کار می‌کنند */
  if (PAGE === 'track') { location.replace('order-tracking.html' + location.search); return; }

  /* ---------- گذار بین صفحات (پردهٔ ورود) ---------- */
  const veilReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (['product', 'checkout', 'account'].includes(PAGE)) document.body.classList.add('veil-dark');
  const veilLogo = document.createElement('div');
  veilLogo.className = 'veil-logo';
  veilLogo.setAttribute('aria-hidden', 'true');
  veilLogo.innerHTML = `<div class="veil-logo-inner">
    <img src="assets/logo.svg" alt="" width="72" height="72">
    <span class="veil-logo-name">لادینو</span>
    <span class="veil-logo-bar"><i></i></span>
  </div>`;
  document.body.prepend(veilLogo);
  document.body.classList.add('veil-live');
  let veilSettled = false;
  function veilLeave() {
    if (veilSettled) return;
    veilSettled = true;
    document.body.classList.add('veil-leave');
    document.documentElement.classList.add('page-ready');
    setTimeout(() => document.body.classList.add('veil-done'), 560);
  }
  const introPlays = PAGE === 'home' && !document.documentElement.classList.contains('no-intro');
  if (veilReduced || introPlays) {
    document.body.classList.add('veil-done');
    document.documentElement.classList.add('page-ready');
  } else {
    /* منتظر تصویرها نمی‌مانیم تا جابه‌جایی بین صفحات کند نشود */
    setTimeout(veilLeave, 230);
  }
  let navigating = false;
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    /* برگشت با دکمهٔ Back: پرده، قفل اسکرول و پنل‌های باز باید برداشته شوند */
    navigating = false;
    document.body.style.overflow = '';
    document.body.classList.remove('veil-force');
    document.body.classList.add('veil-done');
    document.documentElement.classList.add('page-ready');
    $$('.drawer.open, .drawer-backdrop.show, .mobile-search.open').forEach(el => el.classList.remove('open', 'show'));
    const mini = $('#miniCart');
    if (mini) mini.style.transform = 'translateX(-105%)';
    document.dispatchEvent(new CustomEvent('ladino:cart'));
    updateCartBadge(false);
    updateWishBadge(false);
  });
  document.addEventListener('click', (e) => {
    if (veilReduced || navigating || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (e.target.closest('button, [data-wish], [data-add], [data-qv], [data-compare], [data-share], input, select, textarea')) return;
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank' || a.hasAttribute('download')) return;
    let url;
    try { url = new URL(href, location.href); } catch (_) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    navigating = true;
    const b = document.body;
    b.classList.remove('veil-done', 'veil-leave');
    b.classList.add('veil-force', 'veil-noanim', 'veil-enter');
    void b.offsetWidth;
    b.classList.remove('veil-noanim', 'veil-enter');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { location.href = url.href; }, 440);
  });

  /* ---------- نوار پیشرفت اسکرول ---------- */
  const prog = document.createElement('div');
  prog.className = 'scroll-progress';
  document.body.appendChild(prog);
  const setProg = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', setProg, { passive: true });
  window.addEventListener('resize', setProg);
  setProg();

  /* ---------- هدر و فوتر یکپارچه (تمام صفحات مجزا) ---------- */
  /* ---------- مجموعهٔ آیکون لادینو: شبکهٔ ۲۴، خط ۱٫۷ و لایهٔ دوم کم‌رنگ ----------
     در HTML با <span data-icon="نام"></span> و در JavaScript با svg('نام') */
  const ICONS = {
    menu: '<path d="M4 7h16M4 12h10.5M4 17h16"/>',
    close: '<path d="m6.5 6.5 11 11m0-11-11 11"/>',
    arrow: '<path d="M19.5 12h-15m6-6.2L4.3 12l6.2 6.2"/>',
    up: '<path d="M12 19.5v-15m-6.2 6L12 4.3l6.2 6.2"/>',
    chevron: '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
    check: '<path d="m4.5 12.5 5 5 10-10.5"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m20.3 20.3-4.6-4.6"/>',
    user: '<circle cx="12" cy="8" r="3.9"/><path d="M4.5 20.2c1.1-3.7 4-5.6 7.5-5.6s6.4 1.9 7.5 5.6"/>',
    cart: '<path d="M5.2 8h13.6l1.1 11.2a1.2 1.2 0 0 1-1.2 1.3H5.3a1.2 1.2 0 0 1-1.2-1.3Z"/><path d="M8.6 10.6V7.1a3.4 3.4 0 0 1 6.8 0v3.5"/>',
    heart: '<path d="M12 20.2 4.4 13a4.75 4.75 0 0 1 6.7-6.75l.9.9.9-.9a4.75 4.75 0 0 1 6.7 6.75Z"/>',
    fire: '<path d="M12.4 3c.5 2.9-.8 4.6-2.4 6.2s-3.5 3.2-3.5 6a5.5 5.5 0 0 0 11 0c0-1.7-.6-3.2-1.6-4.4-.4 1-1.1 1.6-2 1.8.9-3.4-.1-7.2-1.5-9.6Z"/>',
    home: '<path d="M3.5 11 12 4l8.5 7M5.5 9.6V20h13V9.6"/><path d="M9.8 20v-5.2h4.4V20"/>',
    shop: '<path d="M3.5 9.2 5.2 4h13.6l1.7 5.2a2.1 2.1 0 0 1-4.25 0 2.1 2.1 0 0 1-4.25 0 2.1 2.1 0 0 1-4.25 0 2.1 2.1 0 0 1-4.25 0Z"/><path d="M5 11.8V20h14v-8.2M9.5 20v-4.5h5V20"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    listIcon: '<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/>',
    truck: '<path d="M2.5 6h11v10.5h-11zM13.5 9.5h4l3.5 3.8v3.2h-7.5"/><circle cx="6.5" cy="17.8" r="1.8"/><circle cx="17" cy="17.8" r="1.8"/>',
    return: '<path d="M4.5 9h10a5.2 5.2 0 0 1 0 10.4H9"/><path d="m8.5 5-4 4 4 4"/>',
    shield: '<path d="M12 3.2 5 6v5.4c0 4.6 2.9 7.8 7 9.4 4.1-1.6 7-4.8 7-9.4V6Z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M6.5 14.8h4"/>',
    phone: '<path d="M6.6 3.8h2.6l1.5 4.2-2 1.4a11 11 0 0 0 5.9 5.9l1.4-2 4.2 1.5v2.6a2.2 2.2 0 0 1-2.4 2.2C10.5 19 5 13.5 4.4 6.2a2.2 2.2 0 0 1 2.2-2.4Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.5 8 6 8-6"/>',
    pin: '<path d="M12 21s6.8-5.8 6.8-11.2a6.8 6.8 0 0 0-13.6 0C5.2 15.2 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    chat: '<path d="M20.5 11.6a8 8 0 0 1-11.7 7.1L4 20l1.3-4.6a8 8 0 1 1 15.2-3.8Z"/><path d="M9 11.6h.01M12.5 11.6h.01M16 11.6h.01"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.5-1.2 1-1.2 1.9M12 16.8h.01"/>',
    box: '<path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2Z"/><path d="m4 7.2 8 4.2 8-4.2M12 11.4V21M8 5.1l8 4.2"/>',
    tag: '<path d="M4 12.5V5a1 1 0 0 1 1-1h7.5l7.8 7.8a1.2 1.2 0 0 1 0 1.7l-6.8 6.8a1.2 1.2 0 0 1-1.7 0Z"/><circle cx="8.6" cy="8.6" r="1.4"/>',
    gift: '<path d="M4 10.5h16V20H4zM3 7h18v3.5H3zM12 7v13"/><path d="M12 7C10.5 3.5 7 3.2 7 5.2S10 7 12 7Zm0 0c1.5-3.5 5-3.8 5-1.8S14 7 12 7Z"/>',
    ruler: '<path d="M3.5 16 16 3.5 20.5 8 8 20.5Z"/><path d="m7.5 12 2 2m1-5 2 2m1-5 2 2"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5"/>',
    book: '<path d="M12 6.5C9.5 4.5 6.5 4.5 3.5 6v13c3-1.5 6-1.5 8.5.5 2.5-2 5.5-2 8.5-.5V6c-3-1.5-6-1.5-8.5.5Z"/><path d="M12 6.5v13"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15Z"/><path d="M10 20.8a2 2 0 0 0 4 0"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L12 16.8l-5.3 2.8 1.1-5.8-4.3-4.1 5.9-.8Z"/>',
    sparkle: '<path d="M12 3.5c.8 4.7 3.8 7.7 8.5 8.5-4.7.8-7.7 3.8-8.5 8.5-.8-4.7-3.8-7.7-8.5-8.5 4.7-.8 7.7-3.8 8.5-8.5Z"/>',
    eye: '<path d="M2.5 12S6 5.8 12 5.8s9.5 6.2 9.5 6.2-3.5 6.2-9.5 6.2S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    eyeOff: '<path d="M4 4l16 16M9.5 6.2A9.7 9.7 0 0 1 12 5.8c6 0 9.5 6.2 9.5 6.2a17 17 0 0 1-2.8 3.5M6.2 8A17 17 0 0 0 2.5 12S6 18.2 12 18.2c1.4 0 2.7-.3 3.8-.8M10 10a2.8 2.8 0 0 0 4 4"/>',
    compare: '<path d="M8 5v13m-3.5-3.5L8 18l3.5-3.5M16 19V6m-3.5 3.5L16 6l3.5 3.5"/>',
    share: '<circle cx="17.5" cy="6" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18" r="2.5"/><path d="m8.7 10.8 6.6-3.6M8.7 13.2l6.6 3.6"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5m4-5v5"/>',
    hanger: '<path d="m12 9-8.4 5.8c-1 .7-.5 2.2.7 2.2h15.4c1.2 0 1.7-1.5.7-2.2Z"/><path d="M12 9V7.8a2.3 2.3 0 1 0-2.3-2.3"/>',
    tshirt: '<path d="M8.5 4 3.5 6.8l1.8 4.4 2.4-.9V20h8.6v-9.7l2.4.9 1.8-4.4L15.5 4c-.5 1.6-1.9 2.5-3.5 2.5S9 5.6 8.5 4Z"/>',
    dress: '<path d="M9.5 3.5 9 8l1.5 2.5-5 10h13l-5-10L15 8l-.5-4.5M9 8h6"/>',
    shoe: '<path d="m3 8.5 3.5 1.2c.8 1.6 2.3 2.2 3.8 1.4l3.4 2.6c2 1.1 6.3.7 7.3 3.3v1.5H3Z"/><path d="M3 15.8h17.6M11 12.5l1.2-1.4m1.3 2.9 1.2-1.4"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.9"/><path d="M17.2 6.8h.01"/>',
    telegram: '<path d="M20.5 4.5 3.5 11.2l5.2 1.9v6l3-3.7 5.6 4.1Z"/><path d="m8.7 13.1 8-5.6"/>',
    whatsapp: '<path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z"/><path d="M8.8 8.5c.5 3.2 3.5 6.2 6.7 6.7l1-1.5-2-1-1 .8c-1.2-.6-2.2-1.6-2.8-2.8l.8-1-1-2Z"/>'
  };
  const DUOTONE = new Set(['cart', 'heart', 'user', 'search', 'home', 'shop', 'grid', 'truck', 'shield', 'card', 'phone', 'mail', 'pin', 'clock', 'chat', 'help', 'box', 'tag', 'gift', 'ruler', 'lock', 'book', 'bell', 'star', 'sparkle', 'hanger', 'tshirt', 'dress', 'shoe']);
  function svg(name, extra = '') {
    const body = ICONS[name] || '';
    /* لایهٔ کم‌رنگ همان شکل اول آیکون است؛ pathLength برای انیمیشن «کشیده‌شدن» */
    const soft = DUOTONE.has(name) ? `<g class="ic-soft">${body.slice(0, body.indexOf('/>') + 2)}</g>` : '';
    return `<svg class="ic ic-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${extra} aria-hidden="true">${soft}${body.replace(/<(path|circle|rect) /g, '<$1 pathLength="1" ')}</svg>`;
  }
  /* ناوبری سبک هدر: فقط صفحات اصلی، بقیه در فوتر و منوی موبایل */
  const NAV_ITEMS = [
    ['index.html', 'خانه', 'home', ''],
    ['shop.html', 'فروشگاه', 'shop', ''],
    ['shop.html?sale=1', 'شگفت‌انگیزها', '', 'hot'],
    ['about.html', 'درباره ما', 'about', ''],
    ['contact.html', 'تماس', 'contact', '']
  ];
  function shellHeader() {
    const links = NAV_ITEMS.map(([href, label, nav, cls]) =>
      `<li><a href="${href}" ${nav ? `data-nav="${nav}"` : ''} class="${cls}">${cls === 'hot' ? `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS.fire}</svg>` : ''}${label}</a></li>`
    ).join('');
    return `
      <div class="topbar">
        <div class="topbar-track">
          <div class="topbar-item">
            <span>ارسال رایگان برای خرید بالای <b>۱٬۵۰۰٬۰۰۰ تومان</b></span>
            <span>حراج پاییزه تا <b>۴۰٪ تخفیف</b></span>
            <span>۷ روز ضمانت بازگشت کالا</span>
            <span>قالب نمایشی؛ پرداخت واقعی انجام نمی‌شود</span>
          </div>
          <div class="topbar-item" aria-hidden="true">
            <span>ارسال رایگان برای خرید بالای <b>۱٬۵۰۰٬۰۰۰ تومان</b></span>
            <span>حراج پاییزه تا <b>۴۰٪ تخفیف</b></span>
            <span>۷ روز ضمانت بازگشت کالا</span>
            <span>قالب نمایشی؛ پرداخت واقعی انجام نمی‌شود</span>
          </div>
        </div>
      </div>
      <header class="site-header">
        <div class="container header-main">
          <button class="icon-btn menu-toggle" id="menuToggle" type="button" aria-label="باز کردن منو" aria-expanded="false" aria-controls="drawer">${svg('menu')}</button>
          <a class="brand" href="index.html" aria-label="لادینو — صفحه اصلی">
            <img src="assets/logo.svg" alt="" width="46" height="46">
            <span><span class="brand-name">لادینو</span><span class="brand-sub">فروشگاه آنلاین پوشاک</span></span>
          </a>
          <form class="search-box" data-search-form role="search">
            <input type="search" placeholder="جستجو در لادینو؛ مثلاً پالتو قرمز…" aria-label="جستجوی محصول">
            ${svg('search')}
          </form>
          <div class="header-actions">
            <a class="hbtn" href="wishlist.html" aria-label="علاقه‌مندی‌ها">
              ${svg('heart')}
              <span class="hbtn-label">علاقه‌مندی‌ها</span>
              <span class="wish-count">۰</span>
            </a>
            <a class="hbtn" href="login.html" aria-label="ورود یا ثبت‌نام" data-account-link>
              ${svg('user')}
              <span class="hbtn-label">ورود</span>
            </a>
            <a class="hbtn" href="cart.html" aria-label="سبد خرید">
              ${svg('cart')}
              <span class="hbtn-label">سبد خرید</span>
              <span class="cart-count">۰</span>
            </a>
          </div>
        </div>
        <nav class="site-nav" aria-label="ناوبری اصلی">
          <div class="container nav-inner">
            <ul class="nav-links">${links}</ul>
      </div>
    </nav>
      </header>
      <aside class="drawer" id="drawer" aria-label="منوی موبایل">
        <div class="drawer-head">
          <a class="brand" href="index.html"><img src="assets/logo.svg" alt="" width="40" height="40"><span><span class="brand-name" style="font-size:1.4rem">لادینو</span></span></a>
          <button class="icon-btn" type="button" data-drawer-close aria-label="بستن منو">${svg('close')}</button>
        </div>
        <nav class="drawer-links" aria-label="لینک‌های منو">
          <div class="drawer-cats">
            ${[['men', 'مردانه', 'tshirt'], ['women', 'زنانه', 'dress'], ['set', 'ست و استایل', 'hanger'], ['sport', 'ورزشی', 'shoe']]
              .map(([cat, label, icon]) => `<a href="shop.html?cat=${cat}">${svg(icon)}<span>${label}</span></a>`).join('')}
          </div>
          ${[['index.html', 'home', 'خانه', 'home'], ['shop.html', 'shop', 'فروشگاه', 'shop'], ['sale.html', 'tag', 'شگفت‌انگیزها', 'sale'],
             ['new-arrivals.html', 'sparkle', 'تازه رسیده‌ها', 'new-arrivals'], ['blog.html', 'book', 'مجلهٔ مد', 'blog'],
             ['order-tracking.html', 'truck', 'پیگیری سفارش', 'order-tracking'], ['support.html', 'chat', 'پشتیبانی', 'support'],
             ['about.html', 'hanger', 'درباره ما', 'about'], ['contact.html', 'phone', 'تماس با ما', 'contact']]
            .map(([href, icon, label, nav]) => `<a href="${href}" data-nav="${nav}">${svg(icon)}${label}</a>`).join('')}
        </nav>
        <div class="drawer-foot">
          <form class="search-box" data-search-form role="search" style="display:block;max-width:none">
            <input type="search" placeholder="جستجو در لادینو…" aria-label="جستجوی محصول">
            ${svg('search')}
          </form>
          <a class="btn btn-red btn-block" href="login.html" data-account-link data-account-text>ورود | ثبت‌نام</a>
        </div>
      </aside>
      <div class="drawer-backdrop" id="drawerBackdrop"></div>`;
  }
  /* فوتر فشرده: سه ستون کوتاه (در موبایل باز و بسته می‌شوند)؛ فهرست کامل صفحه‌ها در sitemap.html */
  function shellFooter() {
    const columns = [
      ['فروشگاه', 'shop.html:همهٔ محصولات|sale.html:شگفت‌انگیزها|new-arrivals.html:تازه رسیده‌ها|collections.html:کالکشن‌ها'],
      ['راهنمای خرید', 'order-tracking.html:پیگیری سفارش|shipping.html:ارسال و تحویل|returns.html:بازگشت کالا|size-guide.html:راهنمای سایز'],
      ['لادینو', 'about.html:درباره ما|blog.html:مجلهٔ مد|faq.html:پرسش‌های متداول|contact.html:تماس با ما']
    ].map(([title, links]) => `<div class="ft-col">
        <button class="ft-head" type="button" aria-expanded="false">${title}${svg('chevron')}</button>
        <div class="ft-links">${links.split('|').map(s => { const [h, t] = s.split(':'); return `<a href="${h}">${t}</a>`; }).join('')}</div>
      </div>`).join('');
    const social = [['instagram', 'اینستاگرام'], ['telegram', 'تلگرام'], ['whatsapp', 'واتس‌اپ']]
      .map(([icon, name]) => `<a href="contact.html" aria-label="${name} لادینو">${svg(icon)}</a>`).join('');
    return `
      <footer class="site-footer">
        <div class="container">
          <div class="ft-main">
            <div class="ft-brand">
              <a class="brand" href="index.html">
                <img src="assets/logo.svg" alt="" width="38" height="38">
                <span class="brand-name">لادینو</span>
              </a>
              <p>از تیشرت تا پالتو، با ارسال به سراسر ایران و ۷ روز ضمانت بازگشت.</p>
            </div>
            ${columns}
          </div>
          <div class="ft-contact">
            <a class="ft-chip" href="tel:+982188452010">${svg('phone')}<span dir="ltr">۰۲۱–۸۸۴۵۲۰۱۰</span></a>
            <a class="ft-chip" href="mailto:hello@ladino.shop">${svg('mail')}<span dir="ltr">hello@ladino.shop</span></a>
            <span class="ft-chip">${svg('clock')}همه‌روزه ۹ تا ۲۱</span>
            <span class="ft-socials">${social}</span>
          </div>
          <div class="ft-bottom">
            <span>© <span id="year">۱۴۰۵</span> فروشگاه لادینو</span>
            <nav aria-label="لینک‌های حقوقی"><a href="privacy.html">حریم خصوصی</a><a href="terms.html">قوانین</a><a href="sitemap.html">نقشهٔ سایت</a></nav>
          </div>
        </div>
      </footer>`;
  }
  /* فوتر باریک صفحات خرید و حساب: به‌جای فوتر بزرگ، فقط لوگو، چند لینک و کپی‌رایت */
  function slimFooter() {
    return `<footer class="slim-footer">
      <div class="container">
        <a class="slim-brand" href="index.html"><img src="assets/logo.svg" alt="" width="30" height="30">لادینو</a>
        <nav class="slim-links" aria-label="لینک‌های سریع">
          <a href="support.html">پشتیبانی</a>
          <a href="faq.html">پرسش‌های متداول</a>
          <a href="privacy.html">حریم خصوصی</a>
          <a href="terms.html">قوانین</a>
          <a href="contact.html">تماس</a>
        </nav>
        <span class="slim-copy">© <span id="year">۱۴۰۴</span> فروشگاه لادینو</span>
      </div>
    </footer>`;
  }
  /* نوار پایین موبایل */
  function tabBar() {
    return `<nav class="tabbar" aria-label="دسترسی سریع">
      <a class="tab" href="index.html" data-nav="home">${svg('home')}<span>خانه</span></a>
      <button class="tab" type="button" data-open-menu>${svg('grid')}<span>دسته‌ها</span></button>
      <a class="tab tab-cart" href="cart.html" data-nav="cart"><span class="tab-fab">${svg('cart')}<span class="cart-count">۰</span></span><span>سبد خرید</span></a>
      <a class="tab" href="wishlist.html" data-nav="wishlist"><span class="tab-ic">${svg('heart')}<span class="wish-count">۰</span></span><span>علاقه‌مندی</span></a>
      <a class="tab" href="login.html" data-nav="account" data-account-link>${svg('user')}<span>حساب من</span></a>
    </nav>`;
  }
  const NO_FOOTER_PAGES = ['login', 'register', 'account'];
  const SLIM_FOOTER_PAGES = ['cart', 'checkout', 'wishlist'];

  /* هدر، فوتر و اجزای شناور فقط از این‌جا ساخته می‌شوند؛ نسخه‌های ثابت داخل HTML کنار می‌روند */
  $$('.topbar, .site-header, .drawer, .drawer-backdrop, .site-footer, .slim-footer, .to-top, .toast').forEach(el => el.remove());
  document.body.insertAdjacentHTML('afterbegin', shellHeader());
  const footerHTML = NO_FOOTER_PAGES.includes(PAGE) ? '' : SLIM_FOOTER_PAGES.includes(PAGE) ? slimFooter() : shellFooter();
  document.body.insertAdjacentHTML('beforeend', `${footerHTML}
    <button class="to-top" id="toTop" type="button" aria-label="بازگشت به بالا">${svg('up')}</button>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>
    ${tabBar()}`);

  /* ---------- ابزارهای کمکی ---------- */
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const faNum = (n) => Number(n).toLocaleString('fa-IR');
  const faPrice = (n) => Number(n).toLocaleString('fa-IR');
  const faPercent = (n) => '٪' + Number(n).toLocaleString('fa-IR');
  const discountOf = (p) => (p.old ? Math.round((1 - p.price / p.old) * 100) : 0);
  const qs = (key) => new URLSearchParams(location.search).get(key);

  /* جستجو با «ی» و «ک» عربی و با یا بدون نیم‌فاصله هم نتیجه می‌دهد */
  const norm = (s) => String(s).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/ى/g, 'ی').replace(/[ً-ٰٟ]/g, '').replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/\u200c/g, '').replace(/\s+/g, ' ').trim();
  const matchesQuery = (p, q) => norm([p.name, p.brand || '', CATS[p.cat] || '',
    (typeof COLLECTIONS !== 'undefined' && (COLLECTIONS.find(c => c.id === p.collection) || {}).name) || '',
    ...(p.colors || []).map(c => c[0]), ...(p.sizes || [])].join(' ')).includes(norm(q));

  /* صفحه‌کلید فارسی رقم فارسی می‌فرستد؛ پیش از اعتبارسنجی به رقم لاتین تبدیل می‌شود */
  const toLatinDigits = (s) => s.replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632);
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.matches || !el.matches('input[type="tel"], input[type="email"], input[inputmode="numeric"], #trackCode, #otCode, #epPhone')) return;
    const value = toLatinDigits(el.value);
    if (value === el.value) return;
    const pos = el.selectionStart;
    el.value = value;
    if (pos !== null) el.setSelectionRange(pos, pos);
  }, true);

  /* ---------- کدهای تخفیف واقعی ---------- */
  const COUPON_KEY = 'ladino-coupon-v1';
  const COUPONS = {
    LADINO10: { type: 'pct', value: 10, max: 1000000, label: '۱۰٪ تخفیف روی کل سفارش' },
    NOOR20:   { type: 'pct', value: 20, max: 600000, label: '۲۰٪ تخفیف (حداکثر ۶۰۰٬۰۰۰ تومان)' },
    WELCOME:  { type: 'fixed', value: 150000, label: '۱۵۰٬۰۰۰ تومان تخفیف خوش‌آمدگویی' }
  };
  /* ثابت‌های ارسال و سقف تعداد — تنها منبع محاسبه در سبد و تسویه */
  const SHIP_FREE_THRESHOLD = 1500000;
  const SHIP_PRICE = 45000;
  const MAX_QTY = 99;
  function getCoupon() {
    const v = safeGet(COUPON_KEY, null);
    const code = typeof v === 'string' ? v.trim().toUpperCase() : '';
    return COUPONS[code] ? code : null;
  }
  function setCoupon(code) {
    const c = typeof code === 'string' ? code.trim().toUpperCase() : '';
    if (!COUPONS[c]) return false;
    return safeSet(COUPON_KEY, c);
  }
  function clearCoupon() { try { localStorage.removeItem(COUPON_KEY); } catch (e) {} }
  function couponDiscount(code, sub) {
    const c = COUPONS[code];
    if (!c || sub <= 0) return 0;
    const raw = c.type === 'pct' ? Math.round(sub * c.value / 100) : c.value;
    return Math.min(raw, c.max || Infinity, sub);
  }

  const PX = (id, w, h) =>
    `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

  const CATS = { men: 'مردانه', women: 'زنانه', set: 'ست و استایل', sport: 'ورزشی' };

  /* ---------- دادهٔ محصولات ---------- */
  const PRODUCTS = [
    { id: 'p1', name: 'کت جین یقه‌دار «رادین»', cat: 'men', price: 2450000, old: 2900000, rate: 4.8, votes: 132, img: PX(6764019, 700, 720), img2: PX(6764728, 700, 720), badge: 'hot', colors: [['آبی دنیم', '#5b7c99'], ['مشکی', '#23252b']], sizes: ['M', 'L', 'XL', 'XXL'], desc: 'کت جین مردانه با یقهٔ کلاسیک و دوخت تقویت‌شده؛ پارچهٔ دنیم ضخیم با شست‌وشوی سنگ‌شور که با هر استایلی از تیشرت تا پیراهن ست می‌شود.' },
    { id: 'p2', name: 'تیشرت نخی سفید «پایه»', cat: 'men', price: 349000, old: 450000, rate: 4.5, votes: 210, img: PX(37704850, 700, 720), img2: PX(37704840, 700, 720), badge: '', colors: [['سفید', '#f4f2ee'], ['مشکی', '#23252b'], ['طوسی', '#9b97a0']], sizes: ['S', 'M', 'L', 'XL'], desc: 'تیشرت ۱۰۰٪ نخ پنبه با گرماژ ۱۸۰؛ برش راسته، یقهٔ گرد مقاوم و رنگی که بعد از شست‌وشو زرد نمی‌شود. پایهٔ کمد لباس هر کسی.' },
    { id: 'p3', name: 'تیشرت سبز «مازو»', cat: 'men', price: 389000, old: null, rate: 4.2, votes: 64, img: PX(9594692, 700, 720), img2: PX(37704840, 700, 720), badge: 'new', colors: [['سبز یشمی', '#4f7a5e'], ['سفید', '#f4f2ee']], sizes: ['S', 'M', 'L', 'XL', 'XXL'], desc: 'تیشرت سبز یشمی از نخ ارگانیک با رنگ ثابت و تنفس بالا؛ مناسب استفادهٔ روزمره و لایه‌بندی زیر پیراهن یا کت.' },
    { id: 'p4', name: 'تیشرت نارنجی «نارنج»', cat: 'women', price: 329000, old: 410000, rate: 4.4, votes: 88, img: PX(36392069, 700, 720), img2: PX(9594692, 700, 720), badge: '', colors: [['نارنجی', '#e0763c'], ['کرم', '#e8dcc8']], sizes: ['S', 'M', 'L'], desc: 'تیشرت زنانه با رنگ پرانرژی نارنجی، پارچهٔ نرم و سبک؛ انتخابی عالی برای روزهای آفتابی و استایل‌های کژوال.' },
    { id: 'p5', name: 'ست روزمره تیشرت و جین «شهر»', cat: 'set', price: 1290000, old: 1600000, rate: 4.6, votes: 75, img: PX(5975344, 700, 720), img2: PX(15369377, 700, 720), badge: '', colors: [['طوسی', '#8d8a92'], ['مشکی', '#23252b']], sizes: ['M', 'L', 'XL'], desc: 'ست کامل تیشرت و شلوار جین برای استفادهٔ روزمره؛ ست‌کردن بدون فکر با قیمت به‌صرفه‌تر از خرید تکی.' },
    { id: 'p6', name: 'پیراهن جین و کتان «رُز»', cat: 'men', price: 980000, old: null, rate: 4.1, votes: 40, img: PX(15369377, 700, 720), img2: PX(5975344, 700, 720), badge: 'new', colors: [['صورتی چرک', '#d8a7b1'], ['سفید', '#f4f2ee']], sizes: ['M', 'L', 'XL', 'XXL'], desc: 'پیراهن کتان با رنگ صورتی چرک و شلوار جین زغالی؛ ترکیبی جسورانه برای استایل‌های خیابانی.' },
    { id: 'p7', name: 'تیشرت و جین زنانه «پینک»', cat: 'women', price: 890000, old: 1150000, rate: 4.7, votes: 156, img: PX(19220726, 700, 720), img2: PX(19220718, 700, 720), badge: 'hot', colors: [['صورتی', '#e8a9c0'], ['آبی', '#7fa8c9']], sizes: ['S', 'M', 'L', 'XL'], desc: 'ست تیشرت صورتی و شلوار جین فاق‌بلند؛ راحت، خوش‌فرم و همیشه مد. پرفروش‌ترین ست زنانهٔ لادینو.' },
    { id: 'p8', name: 'استایل کژوال «نیلوفر»', cat: 'set', price: 1080000, old: null, rate: 4.3, votes: 52, img: PX(19220718, 700, 720), img2: PX(19220726, 700, 720), badge: '', colors: [['صورتی', '#e8a9c0'], ['مشکی', '#23252b']], sizes: ['S', 'M', 'L'], desc: 'ست کژوال زنانه شامل تیشرت و جین مام‌استایل؛ ساده، کاربردی و مناسب محل کار و دورهمی.' },
    { id: 'p9', name: 'پالتو پاییزه «باران»', cat: 'women', price: 3890000, old: 4600000, rate: 4.9, votes: 98, img: PX(1579933, 700, 720), img2: PX(7818313, 700, 720), badge: 'hot', colors: [['قرمز لاکی', '#b3122f'], ['شتری', '#b98d5f']], sizes: ['S', 'M', 'L', 'XL'], desc: 'پالتو بلند زنانه با پارچهٔ پشمی گرم و آستر کامل؛ همراه شال هم‌جنس. امضای استایل پاییزی شما.' },
    { id: 'p10', name: 'پالتو قرمز «انار»', cat: 'women', price: 4250000, old: 5100000, rate: 4.8, votes: 120, img: PX(7818313, 700, 720), img2: PX(1579933, 700, 720), badge: '', colors: [['قرمز اناری', '#c21836'], ['مشکی', '#23252b']], sizes: ['S', 'M', 'L'], desc: 'پالتو قرمز اناری با فرم آزاد و کمربند پارچه‌ای؛ در باد و باران هم خوش‌فرم می‌ماند و در عکس‌ها می‌درخشد.' },
    { id: 'p11', name: 'کت چرم «شب»', cat: 'men', price: 5900000, old: 6800000, rate: 4.9, votes: 67, img: PX(41222370, 700, 720), img2: PX(25643224, 700, 720), badge: '', colors: [['مشکی', '#23252b'], ['قهوه‌ای', '#5d4632']], sizes: ['M', 'L', 'XL'], desc: 'کت چرم با آستر ساتن و زیپ‌های فلزی مات؛ سرمایه‌ای چندساله برای کمد لباس مردانه.' },
    { id: 'p12', name: 'ست دنیم «خیابان»', cat: 'set', price: 1750000, old: null, rate: 4.2, votes: 35, img: PX(27658383, 700, 720), img2: PX(6764725, 700, 720), badge: 'new', colors: [['آبی دنیم', '#5b7c99'], ['زغالی', '#3a3d45']], sizes: ['M', 'L', 'XL', 'XXL'], desc: 'ست سرتاپا دنیم با کلاه کپ؛ استایلی یکدست و جسورانه برای عاشقان جین.' },
    { id: 'p13', name: 'ست اسپرت «تکاور»', cat: 'sport', price: 1650000, old: 2100000, rate: 4.5, votes: 143, img: PX(6764725, 700, 720), img2: PX(20286714, 700, 720), badge: '', colors: [['آبی', '#4a6f9b'], ['مشکی', '#23252b']], sizes: ['M', 'L', 'XL', 'XXL'], desc: 'ست ورزشی با پارچهٔ کشسان و خشک‌شوندگی سریع؛ مناسب تمرین، پیاده‌روی و استفادهٔ روزمره.' },
    { id: 'p14', name: 'ست ورزشی «ساحل»', cat: 'sport', price: 1190000, old: null, rate: 4.0, votes: 29, img: PX(20286714, 700, 720), img2: PX(6764725, 700, 720), badge: 'new', colors: [['سرمه‌ای', '#2e3f63'], ['طوسی', '#9b97a0']], sizes: ['S', 'M', 'L', 'XL'], desc: 'ست سبک تابستانی با شلوارک و پیراهن دنیم؛ خنک، راحت و آمادهٔ هر سفر.' },
    { id: 'p15', name: 'بافت یقه‌گرد زرشکی «مهتاب»', cat: 'women', price: 1190000, old: 1990000, rate: 4.8, votes: 174, img: PX(6665272, 700, 720), img2: PX(6665272, 700, 720), badge: 'hot', colors: [['زرشکی', '#6d1f2f'], ['کرم', '#e8dcc8']], sizes: ['S', 'M', 'L', 'XL'], desc: 'بافت یقه‌گرد زرشکی با بافت درشت و گرم؛ روی پیراهن یا به‌تنهایی، برای روزهای سرد پاییز.' },
    { id: 'p16', name: 'بافت یقه‌اسکی قهوه‌ای «گندم»', cat: 'women', price: 1350000, old: null, rate: 4.6, votes: 61, img: PX(7760233, 700, 720), img2: PX(7760233, 700, 720), badge: 'new', colors: [['قهوه‌ای', '#7a5640'], ['مشکی', '#23252b']], sizes: ['S', 'M', 'L'], desc: 'بافت یقه‌اسکی نرم با ایستایی خوب یقه؛ زیر پالتو و کت حجم اضافه نمی‌سازد.' },
    { id: 'p17', name: 'بافت صورتی «شکوفه»', cat: 'women', price: 980000, old: 1290000, rate: 4.7, votes: 109, img: PX(12421124, 700, 720), img2: PX(12421124, 700, 720), badge: '', colors: [['صورتی', '#e8a9c0'], ['سفید', '#f4f2ee']], sizes: ['S', 'M', 'L', 'XL'], desc: 'بافت صورتی سبک با آستین آزاد؛ لطیف روی پوست و خوش‌فرم کنار شلوار جین.' },
    { id: 'p18', name: 'هودی مشکی «شهاب»', cat: 'men', price: 790000, old: 1100000, rate: 4.7, votes: 268, img: PX(28701960, 700, 720), img2: PX(28701960, 700, 720), badge: 'hot', colors: [['مشکی', '#23252b'], ['طوسی', '#9b97a0']], sizes: ['M', 'L', 'XL', 'XXL'], desc: 'هودی دورس مشکی با کلاه دولایه و جیب کانگورویی؛ داخل کرکی و گرم برای هر روز.' },
    { id: 'p19', name: 'هودی سفید «برف»', cat: 'men', price: 820000, old: null, rate: 4.5, votes: 83, img: PX(8217400, 700, 720), img2: PX(8217400, 700, 720), badge: 'new', colors: [['سفید', '#f4f2ee'], ['طوسی', '#9b97a0']], sizes: ['M', 'L', 'XL'], desc: 'هودی سفید با برش راسته و کش‌بافت محکم؛ ساده و آمادهٔ ست‌شدن با هر رنگی.' },
    { id: 'p20', name: 'هودی نارنجی «آفتاب»', cat: 'men', price: 760000, old: 950000, rate: 4.3, votes: 47, img: PX(30720840, 700, 720), img2: PX(30720840, 700, 720), badge: '', colors: [['نارنجی', '#e0763c'], ['مشکی', '#23252b']], sizes: ['M', 'L', 'XL', 'XXL'], desc: 'هودی نارنجی پررنگ برای استایل خیابانی؛ پارچهٔ دورس ضخیم با رنگ ثابت.' },
    { id: 'p21', name: 'کت‌وشلوار صورتی «ترمه»', cat: 'women', price: 3450000, old: 4300000, rate: 4.9, votes: 58, img: PX(14016818, 700, 720), img2: PX(14016818, 700, 720), badge: '', colors: [['صورتی', '#e0569b'], ['مشکی', '#23252b']], sizes: ['S', 'M', 'L'], desc: 'کت‌وشلوار زنانه با سرشانهٔ ساختارمند و رنگ جسور؛ برای مهمانی و قرارهای رسمی.' },
    { id: 'p22', name: 'کت‌وشلوار مشکی «نگین»', cat: 'women', price: 3690000, old: null, rate: 4.8, votes: 72, img: PX(20447402, 700, 720), img2: PX(20447402, 700, 720), badge: 'new', colors: [['مشکی', '#23252b'], ['سفید', '#f4f2ee']], sizes: ['S', 'M', 'L', 'XL'], desc: 'کت‌وشلوار مشکی با خط برش تمیز؛ از محل کار تا مهمانی شب همراه شماست.' },
    { id: 'p23', name: 'ست ورزشی طوسی «گام»', cat: 'sport', price: 1290000, old: 1690000, rate: 4.6, votes: 118, img: PX(41270821, 700, 720), img2: PX(41270821, 700, 720), badge: '', colors: [['طوسی', '#9b97a0'], ['مشکی', '#23252b']], sizes: ['S', 'M', 'L', 'XL'], desc: 'ست گرمکن و شلوار طوسی با پارچهٔ کشسان؛ راحت برای تمرین و پیاده‌روی.' },
    { id: 'p24', name: 'ست ورزشی قرمز «شعله»', cat: 'sport', price: 1450000, old: 1950000, rate: 4.7, votes: 137, img: PX(37124614, 700, 720), img2: PX(37124614, 700, 720), badge: 'hot', colors: [['قرمز', '#c8202f'], ['مشکی', '#23252b']], sizes: ['S', 'M', 'L', 'XL'], desc: 'ست گرمکن قرمز با زیپ سرتاسری؛ پررنگ، سبک و آمادهٔ حرکت.' }
  ];
  /* تعداد پسند نمونه برای کادر «موردعلاقه‌ترین‌ها» و مرتب‌سازی فروشگاه */
  const LIKES = { p1: 286, p2: 241, p3: 74, p4: 132, p5: 118, p6: 59, p7: 305, p8: 97, p9: 388, p10: 451, p11: 342, p12: 66, p13: 154, p14: 41, p15: 412, p16: 203, p17: 327, p18: 296, p19: 128, p20: 83, p21: 264, p22: 219, p23: 147, p24: 278 };
  PRODUCTS.forEach(p => { p.likes = LIKES[p.id] || 0; });
  /* برند، کالکشن و موجودی نمایشی — در ابتدای فایل مقداردهی می‌شوند تا فیلتر فروشگاه و کارت‌ها از ابتدا به آن دسترسی داشته باشند */
  const BRANDS = ['نخ‌ریس', 'آرمان‌بافت', 'پوشا', 'ژین‌پوش', 'مه‌دوخت', 'تار و پود'];
  const COLLECTIONS = [
    { id: 'autumn', name: 'پاییزه ۱۴۰۴', desc: 'پالتوهای گرم، رنگ‌های خاکی و بافت‌های پشمی', img: PX(1579933, 900, 600) },
    { id: 'denim', name: 'دنیم خیابانی', desc: 'جین‌های شست‌شور و کت‌های ماندگار برای هر روز', img: PX(6764019, 900, 600) },
    { id: 'essential', name: 'پایه‌های کمد', desc: 'تیشرت‌ها و ست‌های ساده‌ای که همیشه کار می‌کنند', img: PX(37704850, 900, 600) },
    { id: 'night', name: 'شب و چرم', desc: 'کت‌های چرم و استایل‌های رسمی با جزئیات ظریف', img: PX(41222370, 900, 600) }
  ];
  PRODUCTS.forEach((p, i) => {
    p.brand = BRANDS[i % BRANDS.length];
    p.collection = COLLECTIONS[i % COLLECTIONS.length].id;
    p.stock = (i % 7 === 6) ? 0 : 5 + (i * 3) % 20;
    /* فقط تصاویر واقعی همین محصول؛ هرگز شناسهٔ ترتیبی Pexels ساخته نمی‌شود */
    p.images = [...new Set([p.img, p.img2])];
  });
  const byId = (id) => PRODUCTS.find(p => p.id === id) || PRODUCTS[0];

  /* ---------- اعلان (Toast) ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.innerHTML =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 2.6 6.6L21 11l-6.4 2.4L12 20l-2.6-6.6L3 11l6.4-2.4L12 2Z"/></svg>' +
      '<span></span>';
    $('span', toastEl).textContent = msg.replace(/[✦♥]/g, '').trim();
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
  }

  /* ---------- علاقه‌مندی‌ها (Wishlist) ---------- */
  const USER_KEY = 'ladino-user-v1';
  const ORDERS_KEY = 'ladino-orders-v1';
  /* ⚠ DEMO ONLY — DJB2 یک هش رمز عبور امن نیست و هرگز نباید برای حساب واقعی استفاده شود.
     این تابع فقط برای شبیه‌سازی محلی ورود/ثبت‌نام در قالب استاتیک است؛
     در فروشگاه واقعی رمز عبور باید سمت سرور با Argon2id/bcrypt ذخیره شود. */
  function hashPass(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return 'ld_' + h.toString(16);
  }
  function safeGet(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; }
    catch (e) { try { localStorage.removeItem(key); } catch (x) {} return fallback; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { console.warn('[LADINO] ذخیره‌سازی محلی ممکن نشد:', key, e); return false; }
  }
  function getUser() {
    const u = safeGet(USER_KEY, null);
    return u && typeof u === 'object' && typeof u.name === 'string' && u.name.trim() && typeof u.email === 'string' && u.email.includes('@') ? { name: u.name, email: u.email, phone: typeof u.phone === 'string' ? u.phone : '' } : null;
  }
  function setUser(u) { safeSet(USER_KEY, u); syncAccountUI(); }
  function logout() { try { localStorage.removeItem(USER_KEY); } catch (e) {} toast('از حساب کاربری خارج شدید'); location.href = 'index.html'; }
  function getOrders() {
    const v = safeGet(ORDERS_KEY, []);
    if (!Array.isArray(v)) return [];
    return v.filter(o => o && typeof o === 'object' && typeof o.code === 'string' && o.code && Number.isFinite(Number(o.total)))
      .map(o => ({
        code: o.code,
        date: typeof o.date === 'string' ? o.date : '',
        count: Math.max(0, parseInt(o.count, 10) || 0),
        total: Number(o.total),
        status: typeof o.status === 'string' && o.status ? o.status : 'سفارش نمایشی ثبت شد',
        demo: o.demo !== false,
        paid: o.paid === true,
        items: Array.isArray(o.items) ? o.items.filter(i => i && typeof i.id === 'string').map(i => ({
          id: i.id,
          name: typeof i.name === 'string' ? i.name : 'کالا',
          size: typeof i.size === 'string' ? i.size : '',
          color: typeof i.color === 'string' ? i.color : '',
          qty: Math.min(MAX_QTY, Math.max(1, parseInt(i.qty, 10) || 1)),
          price: Number(i.price) || 0
        })) : []
      }));
  }
  function syncAccountUI() {
    const u = getUser();
    $$('[data-account-link]').forEach(a => {
      a.href = u ? 'account.html' : 'login.html';
      const lbl = $('.hbtn-label', a);
      if (lbl) lbl.textContent = u ? u.name.split(' ')[0] : 'ورود';
      a.setAttribute('aria-label', u ? 'حساب کاربری ' + u.name : 'ورود یا ثبت‌نام');
      if (u && a.hasAttribute('data-account-text')) a.textContent = 'حساب من';
    });
  }

  const WISH_KEY = 'ladino-wish-v1';
  function getWish() {
    const v = safeGet(WISH_KEY, []);
    if (!Array.isArray(v)) return [];
    return [...new Set(v.filter(id => typeof id === 'string' && PRODUCTS.some(p => p.id === id)))];
  }
  function saveWish(list) {
    safeSet(WISH_KEY, [...new Set(list)]);
    updateWishBadge(true);
  }
  function toggleWish(id) {
    const list = getWish();
    const on = list.includes(id);
    saveWish(on ? list.filter(x => x !== id) : [...list, id]);
    toast(on ? ' از علاقه‌مندی‌ها حذف شد' : 'به علاقه‌مندی‌ها اضافه شد ♥');
    return !on;
  }
  /* نشان تعداد هم در هدر و هم در نوار پایین موبایل به‌روز می‌شود */
  function setBadge(selector, count, pop) {
    $$(selector).forEach(badge => {
      badge.textContent = faNum(count);
      badge.classList.toggle('show', count > 0);
      if (pop && count > 0) { badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop'); }
    });
  }
  function updateWishBadge(pop) {
    setBadge('.wish-count', getWish().length, pop);
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wish]');
    if (!btn) return;
    e.preventDefault();
    const id = btn.dataset.wish;
    const on = toggleWish(id);
    $$(`[data-wish="${id}"]`).forEach(b => {
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    document.dispatchEvent(new CustomEvent('ladino:wish', { detail: { id, on, btn } }));
    renderWishPage();
  });

  /* ---------- سبد خرید ---------- */
  const CART_KEY = 'ladino-cart-v1';
  function findProduct(id) { return PRODUCTS.find(p => p.id === id) || null; }
  /* پاک‌سازی سبد بازیابی‌شده از Storage: فقط محصول معتبر، تعداد صحیح و سایز/رنگ موجود نگه داشته می‌شود */
  function sanitizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    const merged = [];
    const indexByKey = new Map();
    raw.forEach(item => {
      if (!item || typeof item !== 'object') return;
      const prod = findProduct(item.id);
      if (!prod) return;
      let qty = parseInt(item.qty, 10);
      if (!Number.isFinite(qty) || qty < 1) return;
      qty = Math.min(MAX_QTY, qty);
      const size = prod.sizes.includes(item.size) ? item.size : prod.sizes[0];
      const color = prod.colors.some(c => c[0] === item.color) ? item.color : prod.colors[0][0];
      const key = `${prod.id}|${size}|${color}`;
      if (indexByKey.has(key)) {
        const cur = merged[indexByKey.get(key)];
        cur.qty = Math.min(MAX_QTY, cur.qty + qty);
      } else {
        indexByKey.set(key, merged.length);
        merged.push({ id: prod.id, qty, size, color });
      }
    });
    return merged;
  }
  function getCart() { return sanitizeCart(safeGet(CART_KEY, [])); }
  function saveCart(items) {
    if (!safeSet(CART_KEY, sanitizeCart(items))) toast('ذخیرهٔ سبد در مرورگر ممکن نشد؛ فضای ذخیره‌سازی را بررسی کنید');
    updateCartBadge(true);
    document.dispatchEvent(new CustomEvent('ladino:cart'));
  }
  /* همگام‌سازی بین تب‌های باز: تغییر سبد/علاقه‌مندی در تبی دیگر در این تب هم دیده می‌شود */
  window.addEventListener('storage', (e) => {
    if (e.key === CART_KEY) {
      updateCartBadge(false);
      if (PAGE === 'checkout') location.reload();
      else document.dispatchEvent(new CustomEvent('ladino:cart'));
    } else if (e.key === WISH_KEY) {
      updateWishBadge(false);
    } else if (e.key === 'ladino-compare-v1') {
      document.dispatchEvent(new CustomEvent('ladino:compare'));
    }
  });
  function addToCart(id, qty = 1, size = null, color = null) {
    const product = findProduct(id);
    if (!product) { toast('این محصول یافت نشد'); return false; }
    if (product.stock === 0) { toast('این محصول فعلاً ناموجود است'); return false; }
    qty = parseInt(qty, 10);
    if (!Number.isFinite(qty) || qty < 1) qty = 1;
    qty = Math.min(MAX_QTY, qty);
    /* افزودن سریع و افزودن از صفحهٔ محصول باید یک ردیف سبد بسازند */
    if (!product.sizes.includes(size)) size = product.sizes[0];
    if (!product.colors.some(c => c[0] === color)) color = product.colors[0][0];
    const items = getCart();
    const found = items.find(i => i.id === id && i.size === size && i.color === color);
    if (found) {
      if (found.qty >= MAX_QTY) { toast('حداکثر تعداد مجاز برای این کالا رسیده است'); return false; }
      found.qty = Math.min(MAX_QTY, found.qty + qty);
    } else items.push({ id, qty, size, color });
    saveCart(items);
    toast('به سبد خرید اضافه شد');
    return true;
  }
  function updateCartBadge(pop) {
    setBadge('.cart-count', getCart().reduce((s, i) => s + i.qty, 0), pop);
  }

  /* ---------- ساخت کارت محصول ---------- */
  const STARS = '★★★★★';
  function starsHTML(rate) {
    return `<span class="stars" aria-hidden="true">${STARS}<span class="stars-fill" style="width:${(rate / 5) * 100}%">${STARS}</span></span>`;
  }
  function cardHTML(p) {
    const off = discountOf(p);
    const flag = p.badge === 'hot' ? '<span class="p-flag p-flag-hot">پرفروش</span>'
      : p.badge === 'new' ? '<span class="p-flag p-flag-new">جدید</span>' : '';
    return `
      <article class="p-card reveal">
        <a class="p-media" href="product.html?id=${p.id}" aria-label="${esc(p.name)}">
          <img class="p-img" src="${p.img}" alt="${esc(p.name)}" width="700" height="720" decoding="async" loading="lazy">
          ${p.img2 !== p.img ? `<img class="p-img p-img-hover" src="${p.img2}" alt="" width="700" height="720" decoding="async" loading="lazy" aria-hidden="true">` : ''}
          ${flag}
          <button class="wish-btn ${getWish().includes(p.id) ? 'is-active' : ''}" type="button" data-wish="${p.id}" aria-label="افزودن به علاقه‌مندی‌ها" aria-pressed="${getWish().includes(p.id)}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4 4.2 13a4.7 4.7 0 0 1 6.6-6.7l1.2 1.2 1.2-1.2a4.7 4.7 0 0 1 6.6 6.7L12 20.4Z"/></svg>
          </button>
        </a>
        <div class="p-body">
          <h3 class="p-name"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
          <div class="p-rate">${starsHTML(p.rate)}<b>${p.rate.toLocaleString('fa-IR')}</b><span>(${faNum(p.votes)} نظر)</span></div>
          <div class="p-buy">
            <button type="button" class="p-add" data-add="${p.id}" aria-label="افزودن ${esc(p.name)} به سبد خرید">
              ${svg('cart')}
            </button>
            <div class="p-pricecol">
              ${p.old ? `<del class="p-old">${faPrice(p.old)}</del>` : ''}
              <div class="p-pricerow">
                ${off ? `<span class="p-off">${faPercent(off)}</span>` : ''}
                <span class="p-price">${faPrice(p.price)}<small>تومان</small></span>
              </div>
            </div>
          </div>
        </div>
      </article>`;
  }
  function renderCards(container, list, opts = {}) {
    if (!container) return;
    container.innerHTML = list.slice(0, opts.limit || list.length).map(cardHTML).join('');
    observeReveals(container);
  }

  /* ---------- افزودن سریع از کارت‌ها ---------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    e.preventDefault();
    addToCart(btn.dataset.add, 1);
    btn.classList.add('added');
    setTimeout(() => btn.classList.remove('added'), 900);
  });

  /* ---------- آشکارسازی هنگام اسکرول ---------- */
  const revealObserver = ('IntersectionObserver' in window)
    ? new IntersectionObserver((entries, obs) => {
        entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); obs.unobserve(en.target); } });
      }, { threshold: .08, rootMargin: '0px 0px -30px 0px' })
    : null;
  function observeReveals(scope = document) {
    $$('.reveal, .wipe, .strip', scope).filter(el => !el.classList.contains('is-visible')).forEach(el => {
      if (revealObserver && !calmMotion) revealObserver.observe(el);
      else el.classList.add('is-visible');
    });
  }
  observeReveals();

  /* ---------- هدر، منوی موبایل، دکمهٔ بالا ---------- */
  const header = $('.site-header');
  const toTop = $('#toTop');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 12);
    if (toTop) toTop.classList.toggle('visible', y > 600);
  }, { passive: true });
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const drawer = $('#drawer');
  const drawerBackdrop = $('#drawerBackdrop');
  const menuToggle = $('#menuToggle');
  function focusSafe(el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (_) {} }
  }
  let drawerOpener = null;
  function toggleDrawer(open) {
    if (!drawer) return;
    const wasOpen = drawer.classList.contains('open');
    drawer.classList.toggle('open', open);
    if (drawerBackdrop) drawerBackdrop.classList.toggle('show', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (menuToggle) menuToggle.setAttribute('aria-expanded', String(open));
    if (open && !wasOpen) {
      drawerOpener = document.activeElement;
      focusSafe($('[data-drawer-close]', drawer));
    } else if (!open && wasOpen && drawerOpener) {
      focusSafe(drawerOpener);
      drawerOpener = null;
    }
  }
  if (menuToggle) menuToggle.addEventListener('click', () => toggleDrawer(!drawer.classList.contains('open')));
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => toggleDrawer(false));
  $$('[data-drawer-close]').forEach(b => b.addEventListener('click', () => toggleDrawer(false)));
  $$('.drawer-links a').forEach(a => a.addEventListener('click', () => toggleDrawer(false)));

  $$('[data-open-menu]').forEach(b => b.addEventListener('click', () => toggleDrawer(true)));

  /* لینک فعال در ناوبری */
  const NAV_ALIAS = { login: 'account', register: 'account' };
  $$('.nav-links a, .drawer-links a, .tabbar a').forEach(a => {
    if (a.dataset.nav === (NAV_ALIAS[PAGE] || PAGE)) a.classList.add('active');
  });

  /* جستجو توسط لایهٔ LADINO PRO (پایین فایل) یکپارچه به search.html هدایت می‌شود */

  /* ورود (نمایشی) */
  /* دکمهٔ ورود در صفحات پیشین به پشتیبانی هدایت می‌شود (ردیف بالاتر) */

  updateCartBadge(false);
  updateWishBadge(false);

  /* آکوردئون عمومی (در صفحات FAQ، راهنما، پشتیبانی…) */
  $$('.faq-item').forEach(item => {
    const btn = $('.faq-q', item), ans = $('.faq-a', item);
    if (!btn || !ans) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      const group = item.closest('.faq-group') || document;
      $$('.faq-item.open', group).forEach(i => {
        i.classList.remove('open');
        const b = $('.faq-q', i), a = $('.faq-a', i);
        if (b) b.setAttribute('aria-expanded', 'false');
        if (a) a.style.maxHeight = '0px';
      });
      if (willOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        ans.style.maxHeight = ans.scrollHeight + 'px';
      }
    });
  });
  window.addEventListener('resize', () => $$('.faq-item.open').forEach(i => {
    const a = $('.faq-a', i);
    if (a) a.style.maxHeight = a.scrollHeight + 'px';
  }));

  /* =========================================================
     صفحهٔ خانه
     ========================================================= */
  if (PAGE === 'home') {
    /* کادرهای صفحهٔ اصلی و رگال متحرک در لایهٔ homeStage (انتهای فایل) ساخته می‌شوند */
    renderCards($('#newGrid'), [...PRODUCTS].reverse().filter(p => p.badge === 'new'), { limit: 4 });

    /* شمارش معکوس تا پایان روز */
    const cd = { h: $('#cdH'), m: $('#cdM'), s: $('#cdS') };
    if (cd.h && cd.m && cd.s) {
      const two = (n) => String(n).padStart(2, '0').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
      const tick = () => {
        const now = new Date();
        const end = new Date(); end.setHours(24, 0, 0, 0);
        let diff = Math.max(0, Math.floor((end - now) / 1000));
        const h = Math.floor(diff / 3600), m = Math.floor((diff % 3600) / 60), s = diff % 60;
        [[cd.h, h], [cd.m, m], [cd.s, s]].forEach(([el, n]) => {
          const v = two(n);
          if (el.textContent === v) return;
          el.textContent = v;
          if (!calmMotion && el.animate) el.animate(
            [{ transform: 'translateY(-55%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
            { duration: 280, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        });
      };
      tick(); setInterval(tick, 1000);
    }

    /* خبرنامه */
    const newsForm = $('#newsForm');
    if (newsForm) newsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('input', newsForm);
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('لطفاً یک ایمیل معتبر وارد کنید'); return; }
      const list = (() => { try { return JSON.parse(localStorage.getItem('ladino-news-v1')) || []; } catch (err) { return []; } })();
      if (!list.includes(email)) {
        list.push(email);
        try { localStorage.setItem('ladino-news-v1', JSON.stringify(list)); } catch (err) {}
      }
      input.value = '';
      toast('عضویت شما در خبرنامه ثبت شد ✦');
    });
  }

  /* =========================================================
     صفحهٔ فروشگاه
     ========================================================= */
  if (PAGE === 'shop') {
    const grid = $('#shopGrid');
    const empty = $('#shopEmpty');
    const countEl = $('#resultCount');
    const sortSel = $('#sortSelect');
    const priceRange = $('#priceRange');
    const priceLabel = $('#priceLabel');
    const MAX_PRICE = 6000000;

    /* شمارش دسته‌ها و برندها */
    $$('[data-cat-check]').forEach(chk => {
      const n = PRODUCTS.filter(p => p.cat === chk.value).length;
      const cnt = chk.closest('.check-row').querySelector('.check-count');
      if (cnt) cnt.textContent = faNum(n);
    });
    $$('[data-brand-check]').forEach(chk => {
      const n = PRODUCTS.filter(p => p.brand === chk.value).length;
      const cnt = chk.closest('.check-row')?.querySelector('.check-count');
      if (cnt) cnt.textContent = faNum(n);
    });

    /* پارامترهای URL */
    const q = (qs('q') || '').trim();
    const cat = qs('cat');
    const saleOnly = qs('sale') === '1';
    const searchInput = $('#shopSearch');
    if (q && searchInput) searchInput.value = q;
    if (q) $('#pageTitle').textContent = `نتایج جستجوی «${q}»`;
    if (cat && CATS[cat]) {
      $('#pageTitle').textContent = 'فروشگاه لادینو · ' + CATS[cat];
      const chk = $(`[data-cat-check][value="${cat}"]`);
      if (chk) chk.checked = true;
    }
    if (saleOnly) {
      const chk = $('#saleCheck');
      if (chk) chk.checked = true;
      $('#pageTitle').textContent = 'شگفت‌انگیزها · تخفیف‌دارها';
    }

    const brandParam = qs('brand');
    if (brandParam) {
      const chk = $(`[data-brand-check][value="${brandParam}"]`);
      if (chk) chk.checked = true;
    }

    /* لینک «مشاهده همه»ی کادرهای صفحهٔ اصلی: ?sort=loved ، ?sort=rated ، ?max=1000000 */
    const sortParam = qs('sort');
    if (sortSel && Array.from(sortSel.options).some(o => o.value === sortParam)) sortSel.value = sortParam;
    const maxParam = Number(qs('max'));
    if (priceRange && maxParam >= 300000) priceRange.value = Math.min(maxParam, MAX_PRICE);

    /* چیپ‌های سایز و رنگ (اعمال زندهٔ فیلتر) */
    $$('.shop-sidebar .chip').forEach(chip => chip.addEventListener('click', () => { chip.classList.toggle('active'); apply(); }));
    $$('.shop-sidebar .dot').forEach(dot => dot.addEventListener('click', () => {
      const wasActive = dot.classList.contains('active');
      $$('.shop-sidebar .dot').forEach(d => d.classList.remove('active'));
      if (!wasActive) dot.classList.add('active');
      apply();
    }));
    if (priceRange && priceLabel) {
      const update = () => { priceLabel.textContent = 'تا ' + faPrice(priceRange.value) + ' تومان'; };
      priceRange.addEventListener('input', update); update();
    }

    function selectedCats() {
      const checked = $$('[data-cat-check]').filter(c => c.checked).map(c => c.value);
      return checked.length ? checked : Object.keys(CATS);
    }
    function apply() {
      let list = PRODUCTS.filter(p => selectedCats().includes(p.cat));
      const brands = $$('[data-brand-check]').filter(c => c.checked).map(c => c.value);
      if (brands.length) list = list.filter(p => brands.includes(p.brand));
      const stockChk = $('#stockCheck');
      if (stockChk && stockChk.checked) list = list.filter(p => p.stock > 0);
      if ($('#saleCheck') && $('#saleCheck').checked) list = list.filter(p => p.old);
      if (priceRange) list = list.filter(p => p.price <= Number(priceRange.value));
      const term = (searchInput ? searchInput.value : q).trim();
      if (term) list = list.filter(p => matchesQuery(p, term));
      const sizes = $$('.shop-sidebar .chip.active').map(c => c.dataset.size);
      if (sizes.length) list = list.filter(p => p.sizes.some(s => sizes.includes(s)));
      const activeColor = $('.shop-sidebar .dot.active');
      if (activeColor && activeColor.dataset.color) {
        list = list.filter(p => p.colors.some(c => c[0].includes(activeColor.dataset.color)));
      }
      const sort = sortSel ? sortSel.value : 'popular';
      if (sort === 'cheap') list.sort((a, b) => a.price - b.price);
      else if (sort === 'expensive') list.sort((a, b) => b.price - a.price);
      else if (sort === 'newest') list.sort((a, b) => ((b.badge === 'new') - (a.badge === 'new')) || (PRODUCTS.indexOf(b) - PRODUCTS.indexOf(a)));
      else if (sort === 'loved') list.sort((a, b) => b.likes - a.likes);
      else if (sort === 'rated') list.sort((a, b) => b.rate - a.rate || b.votes - a.votes);
      else list.sort((a, b) => b.votes - a.votes);
      renderCards(grid, list);
      if (countEl) countEl.innerHTML = `<b>${faNum(list.length)}</b> کالا`;
      if (empty) empty.style.display = list.length ? 'none' : 'block';
      if (grid) grid.style.display = list.length ? 'grid' : 'none';
    }

    $$('[data-cat-check]').forEach(c => c.addEventListener('change', apply));
    $$('[data-brand-check]').forEach(c => c.addEventListener('change', apply));
    const stockChkEl = $('#stockCheck');
    if (stockChkEl) stockChkEl.addEventListener('change', apply);
    const saleChk = $('#saleCheck');
    if (saleChk) saleChk.addEventListener('change', apply);
    if (sortSel) sortSel.addEventListener('change', apply);
    if (priceRange) { priceRange.addEventListener('input', apply); priceRange.addEventListener('change', apply); }
    if (searchInput) {
      searchInput.addEventListener('input', apply);
      searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') apply(); });
    }
    const clearBtn = $('#clearFilters');
    if (clearBtn) clearBtn.addEventListener('click', () => {
      $$('[data-cat-check]').forEach(c => { c.checked = false; });
      $$('[data-brand-check]').forEach(c => { c.checked = false; });
      if (stockChkEl) stockChkEl.checked = false;
      if (saleChk) saleChk.checked = false;
      if (priceRange) { priceRange.value = MAX_PRICE; priceRange.dispatchEvent(new Event('input')); }
      if (searchInput) searchInput.value = '';
      $$('.shop-sidebar .chip.active').forEach(c => c.classList.remove('active'));
      $$('.shop-sidebar .dot.active').forEach(c => c.classList.remove('active'));
      apply();
    });
    const filterToggle = $('#filterToggle');
    const sidebar = $('.shop-sidebar');
    if (filterToggle && sidebar) filterToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      filterToggle.setAttribute('aria-expanded', String(sidebar.classList.contains('open')));
    });
    apply();
  }

  /* =========================================================
     صفحهٔ محصول
     ========================================================= */
  if (PAGE === 'product') {
    const rawId = qs('id');
    const p = rawId ? findProduct(rawId) : PRODUCTS[0];
    let size = p ? p.sizes[0] : '';
    let color = p ? p.colors[0][0] : '';
    let qty = 1;
    if (!p) {
      document.title = 'محصول یافت نشد | لادینو';
      const tEl = $('#pdTitle'); if (tEl) tEl.textContent = 'این محصول یافت نشد';
      const pnEl = $('#priceNow'); if (pnEl) pnEl.textContent = '—';
      const giEl = $('#galleryImg'); if (giEl) { giEl.removeAttribute('src'); giEl.alt = ''; }
      const crumbEl = $('#pdCrumbName'); if (crumbEl) crumbEl.textContent = 'یافت نشد';
      ['#pdAdd', '#pdBuy'].forEach(sel => { const b = $(sel); if (b) b.disabled = true; });
      const addEl = $('#pdAdd'); if (addEl) addEl.textContent = 'فعلاً ناموجود است';
      renderCards($('#relatedGrid'), [...PRODUCTS].sort((a, b) => b.votes - a.votes), { limit: 4 });
    } else {

    /* گالری */
    const mainImg = $('#galleryImg');
    const galleryBox = $('#galleryBox');
    const thumbsWrap = $('#thumbs');
    if (mainImg && thumbsWrap) {
      mainImg.src = p.img; mainImg.alt = p.name;
      thumbsWrap.innerHTML = [...new Set([p.img, p.img2])].map((src, i) =>
        `<button class="thumb ${i === 0 ? 'active' : ''}" type="button" data-src="${src}" aria-pressed="${i === 0}" aria-label="نمای ${i === 0 ? 'اول' : 'دوم'}"><img src="${src}" alt=""></button>`
      ).join('');
      $$('.thumb', thumbsWrap).forEach(t => t.addEventListener('click', () => {
        $$('.thumb', thumbsWrap).forEach(x => { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
        t.classList.add('active'); t.setAttribute('aria-pressed', 'true');
        mainImg.src = t.dataset.src;
      }));
      if (galleryBox) {
        galleryBox.addEventListener('mousemove', (e) => {
          const r = galleryBox.getBoundingClientRect();
          mainImg.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
        });
        galleryBox.addEventListener('click', () => galleryBox.classList.toggle('zoom'));
        galleryBox.setAttribute('role', 'button');
        galleryBox.setAttribute('tabindex', '0');
        galleryBox.setAttribute('aria-label', 'بزرگ‌نمایی تصویر محصول');
        galleryBox.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); galleryBox.classList.toggle('zoom'); }
        });
      }
    }

    /* اطلاعات */
    const off = discountOf(p);
    $('#pdTitle').textContent = p.name;
    const colorNameEl = $('#colorName'), sizeNameEl = $('#sizeName');
    if (colorNameEl) colorNameEl.textContent = color;
    if (sizeNameEl) sizeNameEl.textContent = size;
    $('#pdCatLink').textContent = CATS[p.cat];
    $('#pdCatLink').href = `shop.html?cat=${p.cat}`;
    $('#pdRate').innerHTML = `${starsHTML(p.rate)}<b>${p.rate.toLocaleString('fa-IR')}</b><span>(${faNum(p.votes)} نظر)</span>`;
    $('#priceNow').innerHTML = `${faPrice(p.price)} <small>تومان</small>`;
    const ratingBig = $('#pdRatingBig'), ratingStars = $('#pdRatingStars'), sku = $('#pdSku');
    if (ratingBig) ratingBig.textContent = p.rate.toLocaleString('fa-IR');
    if (ratingStars) ratingStars.innerHTML = starsHTML(p.rate);
    if (sku) sku.textContent = 'LDN-' + (1000 + Number(p.id.slice(1)));
    const oldWrap = $('#priceOldWrap');
    if (p.old) {
      oldWrap.innerHTML = `<del class="price-old">${faPrice(p.old)}</del><span class="save-note">سود شما از این خرید: ${faPrice(p.old - p.price)} تومان</span>`;
      const pill = $('#pdOff');
      if (pill) { pill.textContent = faPercent(off); pill.style.display = 'inline-block'; }
    } else if (oldWrap) {
      oldWrap.innerHTML = '<span class="save-note" style="background:#e8f7ef;color:#157a45;">قیمت ویژهٔ لادینو</span>';
    }

    /* رنگ و سایز */
    const swWrap = $('#swatches');
    if (swWrap) {
      swWrap.innerHTML = p.colors.map(([name, hex], i) =>
        `<button class="dot ${i === 0 ? 'active' : ''}" type="button" data-color="${name}" title="${name}" aria-label="رنگ ${name}" aria-pressed="${i === 0}" style="background:${hex}"></button>`
      ).join('');
      $$('.dot', swWrap).forEach(d => d.addEventListener('click', () => {
        $$('.dot', swWrap).forEach(x => { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
        d.classList.add('active'); d.setAttribute('aria-pressed', 'true');
        color = d.dataset.color;
        $('#colorName').textContent = color;
      }));
    }
    const sizeWrap = $('#sizes');
    if (sizeWrap) {
      sizeWrap.innerHTML = p.sizes.map((s, i) =>
        `<button class="size-btn ${i === 0 ? 'active' : ''}" type="button" data-size="${s}" aria-pressed="${i === 0}">${s}</button>`
      ).join('');
      $$('.size-btn', sizeWrap).forEach(b => b.addEventListener('click', () => {
        $$('.size-btn', sizeWrap).forEach(x => { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('active'); b.setAttribute('aria-pressed', 'true');
        size = b.dataset.size;
        $('#sizeName').textContent = size;
      }));
    }

    /* تعداد */
    const qtyVal = $('#qtyVal'); if (qtyVal) qtyVal.setAttribute('aria-live', 'polite');
    const setQty = (n) => { qty = Math.min(9, Math.max(1, n)); if (qtyVal) qtyVal.textContent = faNum(qty); };
    const qPlus = $('#qtyPlus'), qMinus = $('#qtyMinus');
    if (qPlus) qPlus.addEventListener('click', () => setQty(qty + 1));
    if (qMinus) qMinus.addEventListener('click', () => setQty(qty - 1));
    setQty(1);

    /* افزودن و خرید */
    const addBtn = $('#pdAdd');
    if (addBtn) addBtn.addEventListener('click', () => addToCart(p.id, qty, size, color));
    const buyBtn = $('#pdBuy');
    if (buyBtn) buyBtn.addEventListener('click', () => { if (addToCart(p.id, qty, size, color)) location.href = 'cart.html'; });

    /* تب‌ها */
    $$('.tab-btn').forEach(b => b.setAttribute('aria-selected', String(b.classList.contains('active'))));
    $$('.tab-btn').forEach(btn => btn.addEventListener('click', () => {
      $$('.tab-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      $$('.tab-panel').forEach(pn => pn.classList.remove('active'));
      btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
      const panel = $(btn.dataset.tab);
      if (panel) panel.classList.add('active');
    }));

    /* توضیحات و مشخصات */
    const descEl = $('#tabDescBody');
    if (descEl) {
      descEl.innerHTML = `
        <p>${esc(p.desc)}</p>
        <h3>چرا این محصول لادینو؟</h3>
        <ul>
          <li>پارچهٔ درجه یک با کنترل کیفیت سه‌مرحله‌ای</li>
          <li>دوخت تمیز و یراق‌آلات بادوام</li>
          <li>۷ روز ضمانت بازگشت بدون قید و شرط</li>
          <li>ارسال سریع از انبار تهران</li>
        </ul>`;
    }
    const specEl = $('#tabSpecBody');
    if (specEl) {
      specEl.innerHTML = `
        <table class="spec-table"><tbody>
          <tr><td>دسته‌بندی</td><td>${esc(CATS[p.cat])}</td></tr>
          <tr><td>سایزهای موجود</td><td>${esc(p.sizes.join(' ، '))}</td></tr>
          <tr><td>رنگ‌های موجود</td><td>${esc(p.colors.map(c => c[0]).join(' ، '))}</td></tr>
          <tr><td>جنس پارچه</td><td>نخ پنبهٔ مرغوب / مخلوط پلی‌استر</td></tr>
          <tr><td>کشور تولید</td><td>ایران</td></tr>
          <tr><td>گارانتی</td><td>۷ روز بازگشت کالا</td></tr>
        </tbody></table>`;
    }

    /* محصولات مرتبط */
    renderCards($('#relatedGrid'), PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).concat(PRODUCTS.filter(x => x.cat !== p.cat)), { limit: 4 });

    const crumbName = $('#pdCrumbName');
    if (crumbName) crumbName.textContent = p.name;
    document.title = `${p.name} | فروشگاه لادینو`;
    }
  }

  /* =========================================================
     صفحهٔ سبد خرید
     ========================================================= */
  if (PAGE === 'cart') {
    const listWrap = $('#cartList');
    const summaryWrap = $('#cartSummary');
    const emptyWrap = $('#cartEmpty');
    const FREE_SHIP = SHIP_FREE_THRESHOLD;
    const SHIP_COST_VALUE = SHIP_PRICE;

    function render() {
      const items = getCart();
      const hasItems = items.length > 0;
      if (listWrap) listWrap.style.display = hasItems ? 'grid' : 'none';
      if (summaryWrap) summaryWrap.style.display = hasItems ? 'grid' : 'none';
      if (emptyWrap) emptyWrap.style.display = hasItems ? 'none' : 'block';
      if (!hasItems) return;

      listWrap.innerHTML = items.map((i, idx) => {
        const p = byId(i.id);
        const cHex = (p.colors.find(c => c[0] === i.color) || p.colors[0])[1];
        return `
          <div class="cart-item">
            <a class="ci-media" href="product.html?id=${p.id}"><img src="${p.img}" alt="${esc(p.name)}" width="104" height="104" loading="lazy"></a>
            <div class="ci-info">
              <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
              <div class="ci-variant">
                <span>سایز: <b>${esc(i.size || p.sizes[0])}</b></span>
                <span>رنگ: <i class="v-dot" style="background:${cHex}"></i> ${esc(i.color || p.colors[0][0])}</span>
              </div>
            </div>
            <div class="ci-side">
              <div class="ci-price">${faPrice(p.price * i.qty)} <small>تومان</small></div>
              <div class="ci-qty qty">
                <button type="button" data-inc="${idx}" aria-label="افزایش تعداد">+</button>
                <b>${faNum(i.qty)}</b>
                <button type="button" data-dec="${idx}" aria-label="کاهش تعداد">−</button>
              </div>
              <button class="ci-remove" type="button" data-remove="${idx}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13"/></svg>
                حذف از سبد
              </button>
            </div>
          </div>`;
      }).join('');

      /* جمع‌ها */
      const subtotal = items.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
      const discount = items.reduce((s, i) => { const pr = byId(i.id); return s + ((pr.old || pr.price) - pr.price) * i.qty; }, 0);
      const shipping = subtotal >= FREE_SHIP ? 0 : SHIP_COST_VALUE;
      const code = getCoupon();
      const couponVal = couponDiscount(code, subtotal);
      $('#sumSubtotal').textContent = faPrice(subtotal) + ' تومان';
      $('#sumDiscount').textContent = discount > 0 ? faPrice(discount) + ' تومان' : '—';
      const couponRow = $('#sumCouponRow');
      if (couponRow) {
        couponRow.style.display = couponVal > 0 ? 'flex' : 'none';
        $('#sumCoupon').textContent = '− ' + faPrice(couponVal) + ' تومان';
        $('#sumCouponCode').textContent = code;
      }
      const cRemove = $('#couponRemove');
      if (cRemove) cRemove.style.display = couponVal > 0 ? 'inline-block' : 'none';
      const shipEl = $('#sumShip');
      shipEl.textContent = shipping === 0 ? 'رایگان' : faPrice(shipping) + ' تومان';
      shipEl.closest('.sum-row').classList.toggle('free', shipping === 0);
      $('#sumTotal').innerHTML = `${faPrice(subtotal - couponVal + shipping)} <small>تومان</small>`;
      const remain = Math.max(0, FREE_SHIP - subtotal);
      $('#shipNote').textContent = remain > 0
        ? `تنها ${faPrice(remain)} تومان تا ارسال رایگان مانده است`
        : 'ارسال سفارش شما رایگان شد';
      $('#shipFill').style.width = Math.min(100, (subtotal / FREE_SHIP) * 100) + '%';
    }

    if (listWrap) listWrap.addEventListener('click', (e) => {
      const items = getCart();
      const inc = e.target.closest('[data-inc]');
      const dec = e.target.closest('[data-dec]');
      const rem = e.target.closest('[data-remove]');
      if (inc) { const it = items[+inc.dataset.inc]; if (it && it.qty < MAX_QTY) { it.qty++; saveCart(items); render(); } else if (it) toast('حداکثر تعداد مجاز برای این کالا رسیده است'); }
      if (dec) {
        const i = +dec.dataset.dec;
        items[i].qty = Math.max(1, items[i].qty - 1); /* کاهش تعداد تا ۱؛ حذف فقط با دکمهٔ حذف و تأیید */
        saveCart(items); render();
      }
      if (rem) { items.splice(+rem.dataset.remove, 1); saveCart(items); render(); toast('از سبد حذف شد'); }
    });

    const couponForm = $('#couponForm');
    if (couponForm) couponForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#couponInput');
      const code = input.value.trim().toUpperCase();
      if (!code) { toast('کد تخفیف را وارد کنید'); return; }
      if (!COUPONS[code]) { toast('کد تخفیف معتبر نیست؛ کدهای فعال: LADINO10، NOOR20، WELCOME'); return; }
      setCoupon(code);
      input.value = '';
      render();
      toast(`کد ${code} اعمال شد: ${COUPONS[code].label} ✦`);
    });
    const couponRemove = $('#couponRemove');
    if (couponRemove) couponRemove.addEventListener('click', () => {
      clearCoupon(); render(); toast('کد تخفیف حذف شد');
    });
    const couponHint = $('#couponHint');
    if (couponHint && getCoupon()) couponHint.textContent = 'کد فعال: ' + getCoupon();

    /* هر تغییری در سبد (از جمله سبد کشویی و پنجرهٔ تأیید حذف) همین صفحه را هم به‌روز می‌کند */
    document.addEventListener('ladino:cart', render);

    const checkoutBtn = $('#checkoutBtn');
    if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
      if (!getCart().length) { toast('سبد خرید شما خالی است'); return; }
      location.href = 'checkout.html';
    });
    render();
  }

  /* =========================================================
     صفحهٔ علاقه‌مندی‌ها (Wishlist)
     ========================================================= */
  function renderWishPage() {
    if (PAGE !== 'wishlist' || !$('#wishGrid')) return;
    const grid = $('#wishGrid');
    const empty = $('#wishEmpty');
    const count = $('#wishCount');
    const ids = getWish().filter(id => PRODUCTS.some(p => p.id === id));
    const list = ids.map(byId);
    if (grid) grid.innerHTML = list.map(cardHTML).join('');
    if (count) count.textContent = faNum(list.length) + ' کالا';
    if (empty) empty.style.display = list.length ? 'none' : 'block';
    if (grid) grid.style.display = list.length ? 'grid' : 'none';
    observeReveals(grid || document);
  }
  if (PAGE === 'wishlist') {
    renderWishPage();
    const clear = $('#wishClear');
    if (clear) clear.addEventListener('click', () => {
      saveWish([]); renderWishPage(); toast('فهرست علاقه‌مندی‌ها خالی شد');
    });
  }

  /* =========================================================
     صفحات پشتیبانی / تماس / پیگیری سفارش
     ========================================================= */
  if (['contact', 'support', 'track'].includes(PAGE)) {
    /* پیش‌پر کردن کد سفارش و موضوع از پارامترهای URL */
    const preCode = qs('code');
    if (preCode && $('#trackCode')) $('#trackCode').value = preCode;
    const preSubject = qs('subject');
    if (preSubject && $('#sSubject')) {
      const opt = Array.from($('#sSubject').options).find(o => o.value === preSubject);
      if (opt) $('#sSubject').value = preSubject;
    }
  }
  function bindSimpleForms(scope = document) {
    $$('form[data-simple-form]', scope).forEach(form => {
      const check = () => {
        let ok = true;
        $$('input, textarea, select', form).forEach(el => {
          if (!el.hasAttribute('required')) return;
          const rawVal = el.value.trim();
          const valid = el.type === 'email'
            ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawVal)
            : (el.type === 'tel' || el.name === 'phone')
              ? /^09\d{9}$/.test(rawVal.replace(/\D/g, ''))
              : rawVal.length >= (el.tagName === 'TEXTAREA' ? 10 : 2);
          const field = el.closest('.field');
          if (field) {
            field.classList.toggle('invalid', !valid);
            el.setAttribute('aria-invalid', String(!valid));
            const err = $('.field-error', field);
            if (err) err.textContent = valid ? '' : 'لطفاً این فیلد را به‌درستی پر کنید.';
          }
          if (!valid) ok = false;
        });
        return ok;
      };
      $$('input, textarea, select', form).forEach(el => {
        el.addEventListener('blur', check);
        el.addEventListener('input', () => { const f = el.closest('.field'); if (f && f.classList.contains('invalid')) check(); });
      });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!check()) { toast('لطفاً فیلدهای مشخص‌شده را بررسی کنید'); return; }
        form.reset();
        toast(form.dataset.success || 'درخواست نمایشی شما در مرورگر ثبت شد ✦');
      });
    });
  }

  bindSimpleForms();

  if (PAGE === 'contact') {
    const form = $('#contactForm');
    if (form) {
      const rules = {
        name: v => v.trim().length >= 2 ? '' : 'لطفاً نام خود را وارد کنید.',
        email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'ایمیل واردشده معتبر نیست.',
        subject: v => v ? '' : 'لطفاً موضوع را انتخاب کنید.',
        message: v => v.trim().length >= 10 ? '' : 'پیام باید حداقل ۱۰ کاراکتر باشد.'
      };
      const check = (name) => {
        const input = form.elements[name]; if (!input) return true;
        const err = rules[name](input.value);
        const fld = input.closest('.field'); if (!fld) return !err;
        fld.classList.toggle('invalid', !!err);
        const fe = $('.field-error', fld); if (fe) fe.textContent = err;
        return !err;
      };
      Object.keys(rules).forEach(n => {
        const input = form.elements[n]; if (!input) return;
        input.addEventListener('blur', () => check(n));
        input.addEventListener('input', () => { if (input.closest('.field').classList.contains('invalid')) check(n); });
      });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!Object.keys(rules).map(check).every(Boolean)) { toast('لطفاً فیلدهای مشخص‌شده را بررسی کنید'); return; }
        form.reset();
        toast('پیام نمایشی شما در مرورگر ثبت شد؛ ارسال واقعی انجام نمی‌شود ✦');
      });
    }
    /* آکوردئون به‌صورت سراسری در بالای فایل ثبت شده است */
  }

  /* =========================================================
     ورود / ثبت‌نام / حساب کاربری (ذخیرهٔ واقعی در مرورگر)
     ========================================================= */
  function readUsers() {
    const v = safeGet('ladino-users-v1', []);
    return Array.isArray(v) ? v.filter(u => u && u.email && u.password) : [];
  }
  function writeUsers(list) { return safeSet('ladino-users-v1', list); }
  syncAccountUI();

  if (PAGE === 'login') {
    const form = $('#loginForm');
    if (getUser() && !qs('switch')) location.href = 'account.html';
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.elements.email.value.trim().toLowerCase();
      const pass = form.elements.password.value;
      const field = (name, msg, bad) => {
        const el = form.elements[name].closest('.field');
        if (!el) return false;
        el.classList.toggle('invalid', bad);
        const fe = $('.field-error', el); if (fe) fe.textContent = bad ? msg : '';
        return !bad;
      };
      const okEmail = field('email', 'ایمیل معتبر وارد کنید', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
      const okPass = field('password', 'رمز عبور را وارد کنید', !pass);
      if (!okEmail || !okPass) return;
      const users = readUsers();
      if (!users.some(u => u.email === 'demo@ladino.shop')) {
        users.push({ name: 'کاربر آزمایشی لادینو', email: 'demo@ladino.shop', phone: '09120000000', password: hashPass('123456') });
        writeUsers(users);
      }
      const user = readUsers().find(u => u.email === email && u.password === hashPass(pass));
      if (!user) {
        field('password', 'ایمیل یا رمز عبور اشتباه است. اگر حساب ندارید، ثبت‌نام کنید.', true);
        return;
      }
      setUser({ name: user.name, email: user.email, phone: user.phone || '' });
      toast(`خوش آمدید، ${user.name} ✦`);
      const nxt = qs('next') || '';
      location.href = /^[\w-]+\.html([?#].*)?$/.test(nxt) ? nxt : 'account.html';
    });
  }

  if (PAGE === 'register') {
    const form = $('#registerForm');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim().toLowerCase();
      const phone = form.elements.phone.value.trim();
      const pass = form.elements.password.value;
      const pass2 = form.elements.password2.value;
      const agree = form.elements.agree.checked;
      const setErr = (n, msg, bad) => {
        const el = form.elements[n].closest('.field');
        if (!el) return false;
        el.classList.toggle('invalid', bad);
        const fe = $('.field-error', el); if (fe) fe.textContent = bad ? msg : '';
        return !bad;
      };
      let ok = true;
      ok = setErr('name', 'نام باید حداقل ۲ کاراکتر باشد', name.length < 2) && ok;
      ok = setErr('email', 'ایمیل معتبر وارد کنید', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) && ok;
      ok = setErr('phone', 'شمارهٔ موبایل معتبر وارد کنید (۱۱ رقم، شروع با ۰۹)', !/^09\d{9}$/.test(phone.replace(/\D/g, ''))) && ok;
      ok = setErr('password', 'رمز عبور حداقل ۶ کاراکتر باشد', pass.length < 6) && ok;
      ok = setErr('password2', 'دو رمز عبور یکسان نیستند', pass !== pass2) && ok;
      if (!agree) { toast('برای ثبت‌نام باید قوانین را بپذیرید'); return; }
      if (!ok) return;
      const users = readUsers();
      if (users.some(u => u.email === email)) {
        setErr('email', 'این ایمیل قبلاً ثبت شده است؛ وارد شوید.', true);
        return;
      }
      users.push({ name, email, phone, password: hashPass(pass) });
      writeUsers(users);
      setUser({ name, email, phone });
      toast(`ثبت‌نام شما کامل شد، ${name} ✦`);
      location.href = 'account.html';
    });
  }

  if (PAGE === 'account') {
    const u = getUser();
    if (!u) { location.href = 'login.html'; return; }
    $('#accName').textContent = u.name;
    const accName2 = $('#accName2');
    if (accName2) accName2.textContent = u.name;
    const accEmail = $('#accEmail');
    if (accEmail) accEmail.textContent = u.email;
    const accEmail2 = $('#accEmail2');
    if (accEmail2) accEmail2.textContent = u.email;
    const accAvatar = $('#accAvatar');
    if (accAvatar) accAvatar.textContent = u.name.trim().charAt(0);
    $('#accPhone').textContent = u.phone || 'ثبت نشده';
    const orders = getOrders();
    $('#accOrderCount').textContent = faNum(orders.length);
    $('#accWishCount').textContent = faNum(getWish().length);
    const wrap = $('#accOrders');
    if (wrap) wrap.innerHTML = orders.length ? orders.map(o => `
      <div class="cart-item" style="grid-template-columns:1fr auto;align-items:center">
        <div>
          <h3 style="font-size:.95rem">سفارش ${esc(o.code)}</h3>
          <div class="ci-variant"><span>تاریخ: ${esc(o.date)}</span><span>${faNum(o.count)} کالا</span><span>مبلغ: <b>${faPrice(o.total)} تومان</b></span></div>
          <div class="ord-status">${svg('check')} ${esc(o.status)}</div>
        </div>
        <a class="btn btn-outline btn-sm" href="order-tracking.html?code=${encodeURIComponent(o.code)}">پیگیری</a>
      </div>`).join('') : '<p style="color:var(--muted);font-size:.88rem">هنوز سفارشی ثبت نکرده‌اید. <a href="shop.html" style="color:var(--red);font-weight:700">به فروشگاه بروید</a></p>';
    $$('[data-logout]').forEach(b => b.addEventListener('click', logout));
  }

  /* =========================================================
     تسویه و پرداخت (Checkout)
     ========================================================= */
  if (PAGE === 'checkout') {
    const u = getUser();
    const items = getCart();
    const wrap = $('#checkoutWrap');
    const empty = $('#checkoutEmpty');
    const FREE_SHIP = SHIP_FREE_THRESHOLD, SHIP_COST = SHIP_PRICE;
    function calc() {
      const sub = items.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
      const disc = items.reduce((s, i) => { const p = byId(i.id); return s + ((p.old || p.price) - p.price) * i.qty; }, 0);
      const cVal = couponDiscount(getCoupon(), sub);
      const ship = sub >= FREE_SHIP || sub === 0 ? 0 : SHIP_COST;
      return { sub, disc, cVal, ship, total: sub - cVal + ship };
    }
    if (wrap) wrap.style.display = items.length ? 'grid' : 'none';
    if (empty) empty.style.display = items.length ? 'none' : 'block';
    if (items.length) {
      const c = calc();
      $('#coName').value = u ? u.name : '';
      $('#coEmail').value = u ? u.email : '';
      $('#coPhone').value = u ? u.phone : '';
      $('#coItems').innerHTML = items.map(i => {
        const p = byId(i.id);
        return `<div class="sum-row"><span>${esc(p.name)} (${esc(i.size || p.sizes[0])} · ${faNum(i.qty)} عدد)</span><b>${faPrice(p.price * i.qty)} تومان</b></div>`;
      }).join('');
      $('#coSub').textContent = faPrice(c.sub) + ' تومان';
      $('#coDisc').textContent = c.disc ? faPrice(c.disc) + ' تومان' : '—';
      const coCouponRow = $('#coCouponRow');
      if (coCouponRow) {
        coCouponRow.style.display = c.cVal > 0 ? 'flex' : 'none';
        $('#coCoupon').textContent = '− ' + faPrice(c.cVal) + ' تومان';
        $('#coCouponCode').textContent = getCoupon();
      }
      $('#coShip').textContent = c.ship ? faPrice(c.ship) + ' تومان' : 'رایگان';
      $('#coTotal').innerHTML = `${faPrice(c.total)} <small>تومان</small>`;
      const bankAmount = $('#bankAmount');
      if (bankAmount) bankAmount.textContent = faPrice(c.total) + ' تومان';

      /* انتخاب روش پرداخت (پیشفرض: درگاه پرداخت) */
      const gwBox = $('#payGatewayBox'), bankBox = $('#payBankBox');
      function setMethod(method, notify) {
        const isBank = method === 'bank';
        if (gwBox) gwBox.style.display = isBank ? 'none' : 'block';
        if (bankBox) bankBox.style.display = isBank ? 'block' : 'none';
        $$('[data-method-card]').forEach(card => card.classList.toggle('selected', card.dataset.methodCard === method));
        if (notify) toast(isBank
          ? 'روش کارت‌به‌کارت (نمایشی) انتخاب شد؛ در فروشگاه واقعی مبلغ را واریز کنید'
          : 'پرداخت آنلاین در این قالب فعال نیست؛ سفارش فقط به‌صورت نمایشی ثبت می‌شود');
      }
      $$('input[name="method"]').forEach(radio => radio.addEventListener('change', () => {
        if (radio.checked) setMethod(radio.value, true);
      }));
      $$('[data-method-card]').forEach(card => card.addEventListener('click', () => {
        const radio = $(`input[name="method"][value="${card.dataset.methodCard}"]`);
        if (radio) { radio.checked = true; radio.dispatchEvent(new Event('change')); }
      }));
      const copyBtn = $('#copyBankCard');
      if (copyBtn) copyBtn.addEventListener('click', () => {
        const num = '6037-****-****-1234';
        if (navigator.clipboard) navigator.clipboard.writeText(num).catch(() => {});
        toast('شمارهٔ کارت نمایشی لادینو کپی شد');
      });
      setMethod('gateway', false);

      const form = $('#checkoutForm');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const method = form.elements.method.value;
        const bad = (n, msg, cond) => {
          const el = form.elements[n].closest('.field');
          if (!el) return false;
          el.classList.toggle('invalid', cond);
          const fe = $('.field-error', el); if (fe) fe.textContent = cond ? msg : '';
          return !cond;
        };
        let ok = true;
        ok = bad('name', 'نام گیرنده را وارد کنید', form.elements.name.value.trim().length < 2) && ok;
        ok = bad('phone', 'شمارهٔ موبایل معتبر وارد کنید (۱۱ رقم، شروع با ۰۹)', !/^09\d{9}$/.test(form.elements.phone.value.replace(/\D/g, ''))) && ok;
        ok = bad('email', 'ایمیل واردشده معتبر نیست', form.elements.email.value.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.elements.email.value.trim())) && ok;
        ok = bad('address', 'آدرس کامل تحویل را وارد کنید (حداقل ۱۰ کاراکتر)', form.elements.address.value.trim().length < 10) && ok;
        /* پرداخت واقعی در قالب استاتیک وجود ندارد؛ هیچ شماره‌کارت، تاریخ انقضا یا CVV دریافت/ذخیره نمی‌شود */
        if (!ok) { toast('لطفاً فیلدها را تکمیل کنید'); return; }
        const code = 'LDN-' + Math.floor(100000 + Math.random() * 900000);
        const orders = getOrders();
        orders.unshift({ code, date: new Date().toLocaleDateString('fa-IR'), count: items.reduce((s, i) => s + i.qty, 0), total: c.total,
          demo: true, paid: false, method,
          status: method === 'bank' ? 'سفارش نمایشی ثبت شد · در انتظار تأیید فرضی کارت‌به‌کارت' : 'سفارش نمایشی ثبت شد · پرداخت آنلاین انجام نشده است',
          items: items.map(i => { const pr = byId(i.id); return { id: pr.id, name: pr.name, size: i.size, color: i.color, qty: i.qty, price: pr.price }; }) });
        if (!safeSet(ORDERS_KEY, orders)) { toast('ثبت سفارش در مرورگر ممکن نشد؛ فضای ذخیره‌سازی را بررسی کنید'); return; }
        saveCart([]);
        clearCoupon();
        $('#checkoutDone').style.display = 'block';
        $('#doneCode').textContent = code;
        const dt = $('#doneTrack');
        if (dt) dt.href = 'order-tracking.html?code=' + encodeURIComponent(code);
        wrap.style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        toast('سفارش نمایشی شما ثبت شد؛ پرداخت واقعی انجام نشده است ✦');
      });
    }
  }

  /* سال جاری */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().toLocaleDateString('fa-IR', { year: 'numeric' });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleDrawer(false); });

  /* =========================================================
     LADINO PRO — لایهٔ ارتقای تجربه و موتور صفحات
     ========================================================= */
  (function proLayer() {
    const ps = (name) => svg(name === 'list' ? 'listIcon' : name);

    /* ---------- دادهٔ تکمیلی محصولات (برند، کالکشن، موجودی) ---------- */
    /* برند، کالکشن و موجودی در ابتدای فایل (کنار دادهٔ محصولات) مقداردهی شده‌اند */

    const getJSON = (k, d) => safeGet(k, d);
    const setJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    const setSession = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    const getSession = (k, d) => { try { const v = JSON.parse(sessionStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };

    /* ---------- مقایسه و مشاهده‌شدهٔ اخیر ---------- */
    const COMPARE_KEY = 'ladino-compare-v1';
    const RECENT_KEY = 'ladino-recent-v1';
    const getCompare = () => { const v = getJSON(COMPARE_KEY, []); return Array.isArray(v) ? [...new Set(v.filter(id => typeof id === 'string' && findProduct(id)))].slice(0, 4) : []; };
    const saveCompare = (v) => { setJSON(COMPARE_KEY, v.slice(0, 4)); renderCompareBar(); };
    const toggleCompare = (id) => {
      const list = getCompare();
      const on = list.includes(id);
      if (on) saveCompare(list.filter(x => x !== id));
      else if (list.length >= 4) { toast('حداکثر ۴ محصول قابل مقایسه است'); return; }
      else { saveCompare([...list, id]); toast('به فهرست مقایسه اضافه شد'); }
      $$('[data-compare]').forEach(b => {
        const active = getCompare().includes(b.dataset.compare);
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    };
    const trackRecent = (id) => {
      const list = getJSON(RECENT_KEY, []);
      const next = [id, ...(Array.isArray(list) ? list : []).filter(x => x !== id)].slice(0, 8);
      setJSON(RECENT_KEY, next);
    };
    if (PAGE === 'product' && findProduct(qs('id'))) trackRecent(qs('id'));

    /* ---------- تزریق اجزای مشترک جدید به هدر/فوتر ---------- */
    function injectShellExtras() {
      const nav = $('.site-nav');
      if (nav && !$('.mega-panel')) {
        const mega = document.createElement('div');
        mega.className = 'mega-panel';
        mega.innerHTML = `<div class="container mega-grid">
          <div class="mega-col"><h4>${ps('dress')}زنانه</h4>
            <a href="shop.html?cat=women">همهٔ پوشاک زنانه</a><a href="shop.html?q=پالتو">پالتو و کاپشن</a>
            <a href="shop.html?q=تیشرت">تیشرت و بلوز</a><a href="shop.html?q=جین">شلوار جین</a>
            <a href="collections.html">کالکشن‌های فصلی</a></div>
          <div class="mega-col"><h4>${ps('tshirt')}مردانه</h4>
            <a href="shop.html?cat=men">همهٔ پوشاک مردانه</a><a href="shop.html?q=جین">کت و جین</a>
            <a href="shop.html?q=چرم">کت چرم</a><a href="shop.html?q=تیشرت">تیشرت و پیراهن</a>
            <a href="size-guide.html">راهنمای سایز</a></div>
          <div class="mega-col"><h4>${ps('hanger')}ست و ورزشی</h4>
            <a href="shop.html?cat=set">ست و استایل</a><a href="shop.html?cat=sport">پوشاک ورزشی</a>
            <a href="outfit-ideas.html">ایده‌های ست لباس</a><a href="lookbook.html">گالری استایل</a>
            <a href="compare.html">مقایسه محصولات</a></div>
          <div class="mega-col"><h4>${ps('sparkle')}بیشتر از لادینو</h4>
            <a href="brands.html">برندهای همکار</a><a href="sale.html">شگفت‌انگیزها</a>
            <a href="new-arrivals.html">تازه رسیده‌ها</a><a href="best-sellers.html">پرفروش‌ترین‌ها</a>
            <a href="blog.html">مجلهٔ مد و استایل</a>
            <a class="mega-promo" href="special-offers.html" style="margin-top:.7rem"><strong>تا ۴۰٪ تخفیف</strong><span>پیشنهادهای ویژهٔ فصل ${ps('arrow')}</span></a></div>
        </div>`;
        nav.after(mega);
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'mega-trigger';
        trigger.textContent = 'دسته‌ها ';
        trigger.innerHTML += ps('chevron');
        trigger.setAttribute('aria-expanded', 'false');
        $('.nav-inner', nav).prepend(trigger);
        const closeMega = () => { mega.classList.remove('open'); trigger.setAttribute('aria-expanded', 'false'); };
        /* فقط دکمهٔ «دسته‌ها» منو را باز می‌کند، نه عبور ماوس از کل ناوبری */
        let openedByHover = false;
        trigger.addEventListener('pointerenter', (e) => {
          if (e.pointerType !== 'mouse') return;
          openedByHover = true;
          mega.classList.add('open'); trigger.setAttribute('aria-expanded', 'true');
        });
        trigger.addEventListener('pointerleave', () => { openedByHover = false; });
        trigger.addEventListener('click', () => {
          if (openedByHover) { openedByHover = false; return; }
          const open = mega.classList.toggle('open');
          trigger.setAttribute('aria-expanded', String(open));
        });
        nav.parentElement.addEventListener('mouseleave', closeMega);
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMega(); });
        document.addEventListener('click', (e) => { if (!mega.contains(e.target) && !trigger.contains(e.target) && !nav.contains(e.target)) closeMega(); });
      }

      $$('.search-box').forEach(box => {
        if ($('.search-suggest', box)) return;
        const dd = document.createElement('div');
        dd.className = 'search-suggest';
        box.appendChild(dd);
        const input = $('input', box);
        input.setAttribute('autocomplete', 'off');
        input.addEventListener('input', () => {
          const q = input.value.trim();
          if (q.length < 2) { dd.classList.remove('show'); return; }
          const matches = PRODUCTS.filter(p => matchesQuery(p, q)).slice(0, 5);
          dd.innerHTML = `<div class="ss-head">پیشنهادهای لادینو</div>` +
            (matches.length ? matches.map(p => `<button class="ss-item" type="button" data-go="product.html?id=${p.id}">
              <img src="${p.img}" alt=""><span>${esc(p.name)}</span><b>${faPrice(p.price)}</b></button>`).join('')
              : `<div class="ss-head">محصولی با این عنوان یافت نشد؛ جستجوی کامل را ببینید.</div>`) +
            `<button class="ss-item" type="button" data-go="search.html?q=${encodeURIComponent(q)}"><span>مشاهدهٔ همهٔ نتایج برای «${esc(q)}»</span>${ps('arrow')}</button>`;
          dd.classList.add('show');
        });
        dd.addEventListener('click', (e) => {
          const b = e.target.closest('[data-go]');
          if (b) location.href = b.dataset.go;
        });
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') { dd.classList.remove('show'); return; }
          if (e.key === 'Enter' && input.value.trim()) location.href = 'search.html?q=' + encodeURIComponent(input.value.trim());
        });
        document.addEventListener('click', (e) => { if (!box.contains(e.target)) dd.classList.remove('show'); });
      });

      if (!$('#miniCart') && !NO_FOOTER_PAGES.includes(PAGE)) {
        const drawer = document.createElement('div');
        drawer.id = 'miniCart';
        drawer.className = 'drawer';
        drawer.style.insetInlineStart = 'auto';
        drawer.style.insetInlineEnd = '0';
        drawer.style.transform = 'translateX(-105%)';
        drawer.innerHTML = `<div class="mini-cart-head"><h3 class="display">سبد خرید من</h3>
          <button class="icon-btn" type="button" id="miniCartClose" aria-label="بستن سبد">${ps('close')}</button></div>
          <div class="mini-cart-body" id="miniCartBody"></div>
          <div class="mini-cart-foot" id="miniCartFoot"></div>`;
        document.body.appendChild(drawer);
        const bd = document.createElement('div');
        bd.className = 'drawer-backdrop';
        bd.id = 'miniCartBackdrop';
        document.body.appendChild(bd);
        let miniOpener = null;
        const openMini = () => {
          renderMiniCart();
          miniOpener = document.activeElement;
          drawer.classList.add('open');
          drawer.style.transform = 'none';
          bd.classList.add('show');
          document.body.style.overflow = 'hidden';
          focusSafe($('#miniCartClose', drawer));
        };
        const closeMini = () => {
          const wasOpen = drawer.classList.contains('open');
          drawer.classList.remove('open');
          drawer.style.transform = 'translateX(-105%)';
          bd.classList.remove('show');
          document.body.style.overflow = '';
          if (wasOpen) { focusSafe(miniOpener); miniOpener = null; }
        };
        if (!['cart', 'checkout'].includes(PAGE)) $$('.header-actions a[href="cart.html"]').forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); openMini(); }));
        $('#miniCartClose', drawer).addEventListener('click', closeMini);
        bd.addEventListener('click', closeMini);
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMini(); });
      }

      if (!$('#mobileSearch')) {
        const ms = document.createElement('div');
        ms.id = 'mobileSearch';
        ms.className = 'mobile-search';
        ms.innerHTML = `<div class="mobile-search-bar">
          <input type="search" id="msInput" placeholder="جستجوی پوشاک، برند یا دسته…" aria-label="جستجو">
          <button class="icon-btn" type="button" id="msClose" aria-label="بستن جستجو">${ps('close')}</button>
        </div><div class="mobile-search-body" id="msBody"><div class="ss-head">جستجوهای پرطرفدار</div>
          <div class="chips"><a class="chip" href="search.html?q=پالتو">پالتو</a><a class="chip" href="search.html?q=جین">جین</a>
          <a class="chip" href="search.html?q=تیشرت">تیشرت</a><a class="chip" href="search.html?q=چرم">چرم</a></div></div>`;
        document.body.appendChild(ms);
        const mBtn = document.createElement('button');
        mBtn.className = 'icon-btn menu-toggle';
        mBtn.type = 'button';
        mBtn.id = 'mobileSearchBtn';
        mBtn.setAttribute('aria-label', 'جستجو');
        mBtn.innerHTML = ps('search');
        const headerActions = $('.header-actions');
        if (headerActions) headerActions.prepend(mBtn);
        const msDefaultBody = $('#msBody', ms).innerHTML;
        const openMs = () => {
          $('#msInput', ms).value = '';
          $('#msBody', ms).innerHTML = msDefaultBody;
          ms.classList.add('open');
          document.body.style.overflow = 'hidden';
          setTimeout(() => focusSafe($('#msInput', ms)), 50);
        };
        const closeMs = () => {
          if (!ms.classList.contains('open')) return;
          ms.classList.remove('open');
          document.body.style.overflow = '';
          focusSafe(mBtn);
        };
        mBtn.addEventListener('click', openMs);
        $('#msClose', ms).addEventListener('click', closeMs);
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMs(); });
        $('#msInput', ms).addEventListener('input', () => {
          const q = $('#msInput', ms).value.trim();
          const body = $('#msBody', ms);
          if (q.length < 2) { body.innerHTML = msDefaultBody; return; }
          body.innerHTML = PRODUCTS.filter(p => matchesQuery(p, q)).slice(0, 6)
            .map(p => `<button class="ss-item" type="button" data-go="product.html?id=${p.id}"><img src="${p.img}" alt=""><span>${esc(p.name)}</span><b>${faPrice(p.price)}</b></button>`).join('') +
            `<button class="ss-item" type="button" data-go="search.html?q=${encodeURIComponent(q)}"><span>همهٔ نتایج</span>${ps('arrow')}</button>`;
        });
        $('#msInput', ms).addEventListener('keydown', (e) => {
          const q = e.target.value.trim();
          if (e.key === 'Enter' && q) location.href = 'search.html?q=' + encodeURIComponent(q);
        });
        ms.addEventListener('click', (e) => {
          const b = e.target.closest('[data-go]');
          if (b) location.href = b.dataset.go;
        });
      }

      if (!$('#compareBar')) {
        const bar = document.createElement('div');
        bar.id = 'compareBar';
        bar.className = 'compare-bar';
        bar.innerHTML = `<div class="container"><strong style="font-size:.86rem">مقایسه (<span id="cmpCount">۰</span>)</strong>
          <div class="compare-items" id="cmpItems"></div>
          <a class="btn btn-red btn-sm" href="compare.html">مقایسه کنم</a>
          <button class="btn btn-ghost-white btn-sm" id="cmpClear" type="button">پاک‌کردن</button></div>`;
        document.body.appendChild(bar);
        $('#cmpClear', bar).addEventListener('click', () => { saveCompare([]); toast('فهرست مقایسه خالی شد'); });
      }
      if (!$('#proModals')) {
        const m = document.createElement('div');
        m.id = 'proModals';
        m.innerHTML = `<div class="modal" id="qvModal" role="dialog" aria-modal="true" aria-hidden="true">
            <div class="modal-backdrop" data-close-modal></div>
            <div class="qv-panel"><button class="icon-btn qv-close" type="button" data-close-modal aria-label="بستن">${ps('close')}</button>
              <img id="qvImg" src="assets/logo.svg" alt=""><div class="qv-body" id="qvBody"></div></div></div>
          <div class="modal" id="confirmModal" role="dialog" aria-modal="true" aria-hidden="true">
            <div class="modal-backdrop" data-close-modal></div>
            <div class="dialog-panel"><button class="icon-btn dialog-close" type="button" data-close-modal aria-label="بستن">${ps('close')}</button>
              <h3 id="dlgTitle">تأیید عملیات</h3><p id="dlgText"></p>
              <div class="dialog-actions"><button class="btn btn-outline" type="button" data-close-modal>انصراف</button>
              <button class="btn btn-red" type="button" id="dlgOk">تأیید</button></div></div></div>`;
        document.body.appendChild(m);
        m.addEventListener('click', (e) => { if (e.target.closest('[data-close-modal]')) closeProModals(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeProModals(); });
      }
    }
    let lastModalFocus = null;
    function closeProModals() {
      const wasOpen = $$('#proModals .modal.is-open').length > 0;
      $$('#proModals .modal').forEach(m => { m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true'); });
      document.body.style.overflow = '';
      if (wasOpen) { focusSafe(lastModalFocus); lastModalFocus = null; }
    }
    function openDialog(title, text, onOk) {
      lastModalFocus = document.activeElement;
      $('#dlgTitle').textContent = title;
      $('#dlgText').textContent = text;
      const modal = $('#confirmModal');
      modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      focusSafe($('.dialog-close', modal));
      const ok = $('#dlgOk');
      const fresh = ok.cloneNode(true);
      ok.replaceWith(fresh);
      fresh.addEventListener('click', () => { closeProModals(); onOk(); });
    }
    function openQuickView(id) {
      lastModalFocus = document.activeElement;
      const p = byId(id);
      $('#qvImg').src = p.img; $('#qvImg').alt = p.name;
      const off = discountOf(p);
      $('#qvBody').innerHTML = `
        <span class="eyebrow">${esc(CATS[p.cat])} · ${esc(p.brand || '')}</span>
        <h3>${esc(p.name)}</h3>
        <div class="p-rate">${starsHTML(p.rate)}<b>${p.rate.toLocaleString('fa-IR')}</b><span>(${faNum(p.votes)} نظر)</span></div>
        <div class="price-row" style="display:flex;align-items:center;gap:.6rem">
          <span class="price-now" style="font-size:1.35rem">${faPrice(p.price)} <small>تومان</small></span>
          ${p.old ? `<del class="price-old">${faPrice(p.old)}</del><span class="p-off">${faPercent(off)}</span>` : ''}
        </div>
        <p style="font-size:.86rem;color:var(--ink-2)">${esc(p.desc)}</p>
        <div class="p-colors">${p.colors.map(c => `<i style="background:${c[1]};width:20px;height:20px" title="${esc(c[0])}"></i>`).join('')}</div>
        <div style="display:flex;gap:.6rem;flex-wrap:wrap">
          <button class="btn btn-red" type="button" id="qvAdd">افزودن به سبد</button>
          <a class="btn btn-outline" href="product.html?id=${p.id}">مشاهدهٔ جزئیات کامل</a>
        </div>`;
      $('#qvAdd').addEventListener('click', () => { if (addToCart(p.id, 1, p.sizes[0], p.colors[0][0])) closeProModals(); });
      if (p.stock === 0) { $('#qvAdd').disabled = true; $('#qvAdd').textContent = 'فعلاً ناموجود'; }
      const modal = $('#qvModal');
      modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      focusSafe($('.qv-close', modal));
    }
    function renderMiniCart() {
      const items = getCart();
      const body = $('#miniCartBody'), foot = $('#miniCartFoot');
      if (!body || !foot) return;
      if (!items.length) {
        body.innerHTML = `<div class="empty" style="padding:2.5rem 1rem"><h3>سبد خرید خالی است</h3><p>محصول دلخواهتان را پیدا کنید.</p><a class="btn btn-red btn-sm" href="shop.html">رفتن به فروشگاه</a></div>`;
        foot.innerHTML = '';
        return;
      }
      body.innerHTML = items.map((i, idx) => {
        const p = byId(i.id);
        return `<div class="mini-item"><img src="${p.img}" alt="${esc(p.name)}"><div><strong>${esc(p.name)}</strong><small>${esc(i.size || p.sizes[0])} · ${faNum(i.qty)} عدد</small></div><div style="display:grid;justify-items:end;gap:.25rem"><b>${faPrice(p.price * i.qty)}</b><button class="ci-remove" type="button" data-mini-remove="${idx}">${ps('trash')}</button></div></div>`;
      }).join('');
      const sub = items.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
      foot.innerHTML = `<div class="sum-row"><span>جمع کالاها</span><b>${faPrice(sub)} تومان</b></div>
        <a class="btn btn-red btn-block" href="checkout.html">تسویه و پرداخت</a>
        <a class="btn btn-outline btn-block btn-sm" href="cart.html">مشاهدهٔ سبد خرید</a>`;
      $$('[data-mini-remove]', body).forEach(b => b.addEventListener('click', () => {
        const list = getCart(); list.splice(+b.dataset.miniRemove, 1); saveCart(list); renderMiniCart(); toast('حذف شد');
      }));
    }
    function renderCompareBar() {
      const bar = $('#compareBar'); if (!bar) return;
      const list = getCompare();
      $('#cmpCount').textContent = faNum(list.length);
      $('#cmpItems').innerHTML = list.map(id => {
        const p = byId(id);
        return `<span class="compare-chip">${esc(p.name)}<button type="button" data-uncompare="${id}" aria-label="حذف مقایسه">${ps('close')}</button></span>`;
      }).join('');
      bar.classList.toggle('show', list.length > 0);
      document.body.classList.toggle('has-compare', list.length > 0);
      $$('[data-uncompare]', bar).forEach(b => b.addEventListener('click', () => toggleCompare(b.dataset.uncompare)));
    }
    function decorateProductCards(scope = document) {
      $$('.p-card', scope).forEach(card => {
        if (card.dataset.proDecorated) return;
        card.dataset.proDecorated = '1';
        const btn = $('[data-add]', card);
        const id = btn ? btn.dataset.add : null;
        if (!id) return;
        const p = byId(id);
        const media = $('.p-media', card);
        if (media) {
          const tools = document.createElement('div');
          tools.className = 'p-tools';
          tools.innerHTML = `<button class="p-tool" type="button" data-qv="${id}" title="مشاهدهٔ سریع" aria-label="مشاهدهٔ سریع">${ps('eye')}</button>
            <button class="p-tool ${getCompare().includes(id) ? 'is-active' : ''}" type="button" data-compare="${id}" title="مقایسه" aria-pressed="${getCompare().includes(id)}" aria-label="افزودن به مقایسه">${ps('compare')}</button>`;
          media.appendChild(tools);
        }
        const body = $('.p-body', card);
        if (body && !$('.p-colors', body)) {
          const colors = document.createElement('div');
          colors.className = 'p-colors';
          colors.innerHTML = p.colors.map(c => `<i style="background:${c[1]}" title="${esc(c[0])}"></i>`).join('');
          const rate = $('.p-rate', body);
          if (rate) rate.after(colors);
        }
        if (p.stock === 0) {
          card.classList.add('stock-out');
          if (media) media.insertAdjacentHTML('beforeend', '<span class="p-soldout">ناموجود</span>');
        }
      });
    }
    document.addEventListener('click', (e) => {
      const qv = e.target.closest('[data-qv]');
      if (qv) { e.preventDefault(); openQuickView(qv.dataset.qv); return; }
      const cmp = e.target.closest('[data-compare]');
      if (cmp) { e.preventDefault(); toggleCompare(cmp.dataset.compare); return; }
      const share = e.target.closest('[data-share]');
      if (share) {
        const url = location.href;
        if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
        toast('لینک محصول کپی شد');
      }
    });
    document.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-search-form]');
      if (!form) return;
      const q = $('input', form).value.trim();
      e.preventDefault();
      location.href = 'search.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });

    /* تأیید حذف از سبد خرید */
    if (PAGE === 'cart') {
      const listWrap = $('#cartList');
      if (listWrap) listWrap.addEventListener('click', (e) => {
        const rem = e.target.closest('[data-remove]');
        if (!rem) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        openDialog('حذف از سبد خرید', 'آیا مطمئن هستید که این محصول از سبد خرید حذف شود؟', () => {
          const items = getCart(); items.splice(+rem.dataset.remove, 1);
          saveCart(items);
          toast('محصول از سبد حذف شد');
        });
      }, true);
    }

    /* فیلترهای فعال، Grid/List و بارگذاری بیشتر در فروشگاه */
    if (PAGE === 'shop') {
      const toolbar = $('.toolbar');
      if (toolbar) {
        const vt = document.createElement('div');
        vt.className = 'view-toggle';
        vt.innerHTML = `<button type="button" data-view="grid" class="active" aria-label="نمایش شبکه‌ای">${ps('grid')}</button>
          <button type="button" data-view="list" aria-label="نمایش لیستی">${ps('list')}</button>`;
        const side = $('.toolbar-side', toolbar) || toolbar;
        side.appendChild(vt);
        $$('button', vt).forEach(b => b.addEventListener('click', () => {
          $$('button', vt).forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          $('#shopGrid').classList.toggle('list-mode', b.dataset.view === 'list');
        }));
      }
      const grid = $('#shopGrid');
      if (grid) {
        const chips = document.createElement('div');
        chips.className = 'active-chips';
        chips.id = 'activeFilterChips';
        grid.before(chips);
        const more = document.createElement('div');
        more.className = 'load-more-wrap';
        more.innerHTML = '<button class="btn btn-outline" type="button" id="loadMoreBtn">بارگذاری بیشتر</button>';
        grid.after(more);
        let shown = 8;
        const renderChips = () => {
          const items = [];
          $$('[data-cat-check]:checked').forEach(c => items.push([c.value, CATS[c.value], () => { c.checked = false; c.dispatchEvent(new Event('change')); }]));
          if ($('#saleCheck') && $('#saleCheck').checked) items.push(['sale', 'فقط تخفیف‌دار', () => { $('#saleCheck').checked = false; $('#saleCheck').dispatchEvent(new Event('change')); }]);
          $$('[data-brand-check]:checked').forEach(c => items.push(['brand', 'برند ' + c.value, () => { c.checked = false; c.dispatchEvent(new Event('change')); }]));
          if ($('#stockCheck') && $('#stockCheck').checked) items.push(['stock', 'فقط موجود', () => { $('#stockCheck').checked = false; $('#stockCheck').dispatchEvent(new Event('change')); }]);
          const prEl = $('#priceRange');
          if (prEl && Number(prEl.value) < Number(prEl.max || 6000000)) items.push(['price', 'تا ' + faPrice(prEl.value) + ' تومان', () => { prEl.value = prEl.max || 6000000; prEl.dispatchEvent(new Event('input', { bubbles: true })); }]);
          $$('.shop-sidebar .chip.active').forEach(c => items.push(['size', 'سایز ' + c.dataset.size, () => c.click()]));
          const dot = $('.shop-sidebar .dot.active');
          if (dot) items.push(['color', 'رنگ ' + dot.dataset.color, () => dot.click()]);
          if ($('#shopSearch') && $('#shopSearch').value.trim()) items.push(['q', 'جستجو: ' + $('#shopSearch').value.trim(), () => { $('#shopSearch').value = ''; $('#shopSearch').dispatchEvent(new Event('input')); }]);
          chips.innerHTML = items.map((it, i) => `<span class="active-chip">${esc(it[1])}<button type="button" data-drop="${i}" aria-label="حذف فیلتر">${ps('close')}</button></span>`).join('') +
            (items.length ? '<button class="btn btn-outline btn-sm" type="button" id="clearActiveChips">پاک‌کردن همه</button>' : '');
          $$('[data-drop]', chips).forEach(b => b.addEventListener('click', () => items[+b.dataset.drop][2]()));
          const clr = $('#clearActiveChips', chips);
          if (clr) clr.addEventListener('click', () => { const c = $('#clearFilters'); if (c) c.click(); });
        };
        const PER_PAGE = 12;
        shown = PER_PAGE;
        const moreBtn = $('#loadMoreBtn');
        const paginate = () => {
          $$('.p-card', grid).forEach((c, i) => { c.style.display = i < shown ? '' : 'none'; });
          moreBtn.style.display = grid.children.length > shown ? 'inline-flex' : 'none';
        };
        new MutationObserver(() => { decorateProductCards(grid); renderChips(); shown = PER_PAGE; paginate(); })
          .observe(grid, { childList: true });
        moreBtn.addEventListener('click', () => { shown += PER_PAGE; paginate(); });
        renderChips();
        paginate();
      }
    }

    /* نوار خرید ثابت موبایل و اشتراک‌گذاری در صفحه محصول */
    if (PAGE === 'product') {
      const addBtn = $('#pdAdd');
      if (addBtn && !$('.mobile-buy-bar')) {
        const bar = document.createElement('div');
        bar.className = 'mobile-buy-bar';
        bar.innerHTML = `<div><strong id="mbPrice"></strong><small style="display:block;color:var(--muted);font-size:.7rem">ارسال سریع به سراسر ایران</small></div>
          <button class="btn btn-red" type="button" id="mbAdd">افزودن به سبد</button>`;
        document.body.appendChild(bar);
        $('#mbPrice').textContent = $('#priceNow').textContent;
        $('#mbAdd').addEventListener('click', () => addBtn.click());
      }
      const pdMissing = !!qs('id') && !findProduct(qs('id'));
      if (pdMissing || byId(qs('id')).stock === 0) {
        const stockEl = $('.stock');
        if (stockEl) { stockEl.classList.add('is-out'); stockEl.textContent = pdMissing ? 'یافت نشد' : 'ناموجود'; }
        [addBtn, $('#pdBuy'), $('#mbAdd')].forEach(b => { if (b) b.disabled = true; });
        if (addBtn) addBtn.textContent = pdMissing ? 'این محصول یافت نشد' : 'فعلاً ناموجود است';
      }
      const share = document.createElement('button');
      share.className = 'btn btn-outline btn-sm';
      share.type = 'button';
      share.dataset.share = '1';
      share.innerHTML = ps('share') + ' اشتراک‌گذاری';
      const pdActions = $('.pd-actions');
      if (pdActions) pdActions.after(share);
      /* محصولات مشاهده‌شدهٔ اخیر */
      const recent = (Array.isArray(getJSON(RECENT_KEY, [])) ? getJSON(RECENT_KEY, []) : []).filter(id => findProduct(id) && id !== qs('id')).slice(0, 4);
      if (recent.length) {
        const sec = document.createElement('section');
        sec.className = 'section';
        sec.innerHTML = `<div class="section-head"><div><span class="eyebrow">بازدیدهای شما</span><h2 class="section-title display">مشاهده‌شدهٔ اخیر</h2></div>
          <a class="section-link" href="recently-viewed.html">مشاهده همه ${ps('arrow')}</a></div>
          <div class="p-grid" id="recentGrid">${recent.map(id => cardHTML(byId(id))).join('')}</div>`;
        $('.section:last-of-type', document.querySelector('main'))?.after(sec) || document.querySelector('main').appendChild(sec);
        decorateProductCards(sec);
      }
    }

    injectShellExtras();
    decorateProductCards();
    renderCompareBar();
    /* کارت‌های علاقه‌مندی پس از رندر دوباره، دکمه‌های مشاهده و مقایسه را می‌گیرند */
    document.addEventListener('ladino:wish', () => setTimeout(() => decorateProductCards(), 0));
    document.addEventListener('ladino:compare', renderCompareBar);

    /* ---------- موتور صفحات اختصاصی جدید ---------- */
    const ROOT = $('#dynamicPage');
    if (ROOT) {
      const P = (title, crumb, bannerTitle, bannerDesc, body, opts = {}) => ({ title, crumb, bannerTitle, bannerDesc, body, ...opts });
      const gridOf = (list, limit = 48) => `<div class="p-grid">${list.slice(0, limit).map(cardHTML).join('')}</div>`;
      const panel = (title, inner, eyebrow = '') => `<section class="info-panel"><span class="eyebrow">${eyebrow}</span><h2 class="display">${title}</h2>${inner}</section>`;
      const formBox = (title, fields, btn = 'ارسال', note = '') => `<form class="form-card" data-simple-form data-success="درخواست نمایشی شما در مرورگر ثبت شد ✦" novalidate>
        <h2 class="display">${title}</h2>${note ? `<p>${note}</p>` : ''}
        ${fields.map(f => `<div class="field"><label for="${f.id}">${f.label}</label>
          <${f.tag || 'input'} id="${f.id}" name="${f.name}" ${f.tag ? '' : `type="${f.type || 'text'}"`} ${f.attr || ''} ${f.req ? 'required' : ''} placeholder="${f.ph || ''}">${f.tag ? `</${f.tag}>` : ''}
          <span class="field-error"></span></div>`).join('')}
        <button class="btn btn-red btn-lg" type="submit">${btn}</button></form>`;
      const DEF = {
        'category': (() => {
          const c = CATS[qs('cat')] ? qs('cat') : 'men';
          const icons = { men: 'tshirt', women: 'dress', set: 'hanger', sport: 'shoe' };
          const tabs = Object.keys(CATS).map(k => `<a class="chip ${k === c ? 'active' : ''}" href="category.html?cat=${k}">${svg(icons[k])}${CATS[k]}</a>`).join('');
          return P('دسته‌بندی ' + CATS[c], 'دسته‌بندی', CATS[c], 'همهٔ مدل‌های این دسته در لادینو',
            `<div class="cat-tabs">${tabs}</div>` + gridOf(PRODUCTS.filter(p => p.cat === c)));
        })(),
        'brands': P('برندهای همکار', 'برندها', 'برندهای لادینو', 'همکاری با کارگاه‌ها و نام‌های معتبر پوشاک',
          `<div class="article-grid">${BRANDS.map((b, i) => `<a class="article-card" href="brand-details.html?brand=${encodeURIComponent(b)}"><img src="${PRODUCTS[i].img}" alt="${b}" loading="lazy"><div class="article-body"><small>برند همکار</small><h3>${b}</h3><p>${faNum(PRODUCTS.filter(p => p.brand === b).length)} محصول</p></div></a>`).join('')}</div>`),
        'brand-details': P('محصولات برند', 'برندها / جزئیات برند', BRANDS.includes(qs('brand')) ? qs('brand') : BRANDS[0], 'همهٔ محصولات این برند در لادینو',
          gridOf(PRODUCTS.filter(p => p.brand === (qs('brand') || BRANDS[0])))),
        'collections': P('کالکشن‌ها', 'کالکشن‌ها', 'کالکشن‌های فصلی لادینو', 'هر فصل، داستانی تازه از نور، رنگ و بافت',
          `<div class="article-grid">${COLLECTIONS.map(c => `<a class="article-card" href="collection-details.html?id=${c.id}"><img src="${c.img}" alt="${c.name}" loading="lazy"><div class="article-body"><small>کالکشن ۱۴۰۴</small><h3>${c.name}</h3><p>${c.desc}</p></div></a>`).join('')}</div>`),
        'collection-details': P('جزئیات کالکشن', 'کالکشن‌ها / جزئیات', (COLLECTIONS.find(c => c.id === qs('id')) || COLLECTIONS[0]).name, (COLLECTIONS.find(c => c.id === qs('id')) || COLLECTIONS[0]).desc,
          gridOf(PRODUCTS.filter(p => p.collection === (qs('id') || 'autumn')))),
        'new-arrivals': P('جدیدترین‌ها', 'محصولات جدید', 'تازه رسیده‌ها', 'نخستین نگاه به محصولات جدید لادینو', gridOf(PRODUCTS.filter(p => p.badge === 'new' || !p.old))),
        'best-sellers': P('پرفروش‌ترین‌ها', 'پرفروش‌ها', 'انتخاب محبوب مشتریان', 'محصولاتی که بیشترین بار به سبد اضافه شده است', gridOf([...PRODUCTS].sort((a, b) => b.votes - a.votes))),
        'sale': P('محصولات تخفیف‌دار', 'شگفت‌انگیزها', 'شگفت‌انگیزهای لادینو', 'تخفیف‌های واقعی تا ۴۰٪ روی محصولات منتخب', gridOf(PRODUCTS.filter(p => p.old).sort((a, b) => discountOf(b) - discountOf(a)))),
        'special-offers': P('پیشنهادهای ویژه', 'پیشنهادهای ویژه', 'پیشنهادهای محدود فصل', 'کدهای تخفیف و بسته‌های ویژه برای خرید هوشمندانه',
          `<div class="offer-strip" style="margin-bottom:1.5rem"><div class="offer-head"><h2 class="offer-title display">کدهای فعال لادینو</h2></div>
          <div class="badge-row" style="color:#fff"><span style="background:rgba(255,255,255,.18);border-color:transparent;color:#fff" dir="ltr">LADINO10</span>
          <span style="background:rgba(255,255,255,.18);border-color:transparent;color:#fff" dir="ltr">NOOR20</span>
          <span style="background:rgba(255,255,255,.18);border-color:transparent;color:#fff" dir="ltr">WELCOME</span></div>
          <p style="font-size:.86rem;margin-top:.8rem;opacity:.9">کدها را در صفحهٔ سبد خرید وارد کنید تا تخفیف به‌صورت خودکار اعمال شود.</p></div>` + gridOf(PRODUCTS.filter(p => discountOf(p) >= 20))),
        'search': P('نتایج جستجو', 'جستجو', 'جستجو در لادینو', 'نتایج متناسب با عبارت واردشده',
          `<div id="searchDynamic"></div>`),
        'compare': P('مقایسه محصولات', 'مقایسه', 'مقایسهٔ هوشمند', 'ویژگی‌ها، قیمت و تخفیف محصولات را کنار هم ببینید', `<div id="compareDynamic"></div>`),
        'compare-empty': P('مقایسه خالی', 'مقایسه', 'هنوز محصولی برای مقایسه ندارید', 'از دکمهٔ مقایسه روی کارت محصولات استفاده کنید',
          `<div class="empty"><h3>فهرست مقایسه خالی است</h3><p>تا ۴ محصول را می‌توانید کنار هم مقایسه کنید.</p><a class="btn btn-red" href="shop.html">مشاهدهٔ محصولات</a></div>`),
        'wishlist-empty': P('علاقه‌مندی خالی', 'علاقه‌مندی‌ها', 'فهرست علاقه‌مندی خالی است', 'محصولات دلخواه خود را با دکمهٔ قلب ذخیره کنید',
          `<div class="empty"><h3>هنوز چیزی ذخیره نشده</h3><p>با کلیک روی قلب کنار هر محصول، آن را اینجا ببینید.</p><a class="btn btn-red" href="shop.html">رفتن به فروشگاه</a></div>`),
        'cart-empty': P('سبد خالی', 'سبد خرید', 'سبد خرید شما خالی است', 'از میان صدها مدل پوشاک، استایل خود را بیابید',
          `<div class="empty"><h3>هیچ کالایی در سبد نیست</h3><p>پیشنهادهای پرفروش را ببینید.</p><a class="btn btn-red" href="best-sellers.html">پرفروش‌ترین‌ها</a></div>`),
        'no-results': P('بدون نتیجه', 'جستجو', 'نتیجه‌ای یافت نشد', 'عبارت یا فیلترهای دیگری را امتحان کنید',
          `<div class="empty"><h3>هیچ محصولی مطابقت نداشت</h3><p>فیلترها را پاک کنید یا کلمهٔ کوتاه‌تری جستجو نمایید.</p><a class="btn btn-red" href="shop.html">همهٔ محصولات</a></div>`),
        'order-success': P('سفارش موفق', 'سفارش', 'سفارش شما ثبت شد', 'جزئیات و شمارهٔ پیگیری سفارش',
          panel('تأیید سفارش', `<svg class="ok-mark" viewBox="0 0 52 52" aria-hidden="true"><circle pathLength="1" cx="26" cy="26" r="23"/><path pathLength="1" d="m15.5 27 7 7L37 19.5"/></svg><p>شمارهٔ سفارش: <b id="osCode" dir="ltr" style="color:var(--red)"></b></p>
          <p>مبلغ سفارش (نمایشی): <b id="osTotal"></b></p>
          <div class="timeline"><div class="timeline-item done"><span class="timeline-dot"></span><div><strong>ثبت سفارش</strong><small>سفارش با موفقیت در حساب شما ذخیره شد</small></div></div>
          <div class="timeline-item"><span class="timeline-dot"></span><div><strong>آماده‌سازی</strong><small>در فروشگاه واقعی، پس از تأیید پرداخت بسته‌بندی آغاز می‌شود</small></div></div></div>
          <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.2rem"><a class="btn btn-red" href="order-details.html">جزئیات سفارش</a>
          <a class="btn btn-outline" href="order-tracking.html">پیگیری سفارش</a></div>`)),
        'order-failed': P('پرداخت ناموفق', 'سفارش', 'پرداخت تکمیل نشد', 'هیچ مبلغی از حساب شما کسر نشده است',
          panel('بررسی مجدد پرداخت', `<svg class="ok-mark is-fail" viewBox="0 0 52 52" aria-hidden="true"><circle pathLength="1" cx="26" cy="26" r="23"/><path pathLength="1" d="m18 18 16 16M34 18 18 34"/></svg><p>ممکن است موجودی کافی نباشد یا درگاه پاسخ نداده باشد. سبد خرید شما محفوظ است.</p>
          <div style="display:flex;gap:.6rem;flex-wrap:wrap"><a class="btn btn-red" href="checkout.html">تلاش مجدد</a><a class="btn btn-outline" href="cart.html">بازگشت به سبد</a></div>`)),
        'order-tracking': P('پیگیری سفارش', 'سفارش‌ها', 'پیگیری لحظه‌ای سفارش', 'وضعیت مرسوله را با کد سفارش ببینید',
          `<div class="dynamic-layout"><aside class="info-nav"><h3>سفارش‌ها</h3><a href="order-tracking.html" class="active">پیگیری</a><a href="order-history.html">تاریخچه</a><a href="order-details.html">جزئیات</a><a href="shipping.html">ارسال</a></aside>
          <div class="info-panel"><h2 class="display">استعلام وضعیت</h2>
          <form id="otForm" novalidate><div class="field"><label for="otCode">شمارهٔ سفارش</label><input id="otCode" name="code" placeholder="LDN-123456" dir="ltr" autocomplete="off"><span class="field-error"></span></div>
          <button class="btn btn-red" type="submit">استعلام</button></form>
          <div id="otResult" aria-live="polite"></div></div></div>`),
        'order-history': P('تاریخچه سفارش‌ها', 'سفارش‌ها', 'همهٔ سفارش‌های من', 'مروری بر خریدهای ثبت‌شده در این مرورگر', `<div id="orderHistoryDynamic"></div>`),
        'order-details': P('جزئیات سفارش', 'سفارش‌ها', 'جزئیات سفارش', 'اقلام، مبلغ و وضعیت ارسال', `<div id="orderDetailDynamic"></div>`),
        'shipping-methods': P('روش‌های ارسال', 'ارسال', 'روش‌های ارسال لادینو', 'پیک تهران، پست پیشتاز و باربری شهرستان‌ها',
          `<div class="article-grid">${[
            ['پیک ویژه تهران', 'تحویل ۲۴ تا ۴۸ ساعت کاری', '۴۵٬۰۰۰ تومان'],
            ['پست پیشتاز', '۲ تا ۴ روز کاری به سراسر ایران', '۴۵٬۰۰۰ تومان'],
            ['ارسال رایگان', 'برای خرید بالای ۱٬۵۰۰٬۰۰۰ تومان', 'رایگان']
          ].map(([a, b, c]) => `<div class="info-panel"><span class="eyebrow">روش ارسال</span><h3 class="display">${a}</h3><p>${b}</p><strong style="color:var(--red)">${c}</strong></div>`).join('')}</div>`),
        'gift-card': P('کارت هدیه', 'کارت هدیه', 'هدیه‌ای به اندازهٔ سلیقهٔ عزیزان شما', 'کارت هدیهٔ دیجیتال لادینو با مبالغ دلخواه',
          `<div class="dynamic-layout"><div class="info-panel"><h2 class="display">طراحی کارت هدیه</h2>
          <form data-simple-form data-success="کارت هدیهٔ نمایشی شما در مرورگر ساخته شد ✦"><div class="field"><label for="gcAmount">مبلغ کارت</label><select id="gcAmount" name="amount"><option>۵۰۰٬۰۰۰ تومان</option><option>۱٬۰۰۰٬۰۰۰ تومان</option><option>۲٬۰۰۰٬۰۰۰ تومان</option></select><span class="field-error"></span></div>
          <div class="field"><label for="gcTo">نام گیرنده</label><input id="gcTo" name="to" required placeholder="نام عزیز شما"><span class="field-error"></span></div>
          <div class="field"><label for="gcMsg">پیام هدیه</label><textarea id="gcMsg" name="msg" placeholder="یک پیام کوتاه بنویسید…"></textarea><span class="field-error"></span></div>
          <button class="btn btn-red" type="submit">ایجاد کارت هدیه</button></form></div>
          <div class="page-banner" style="margin:0"><h2>لادینو</h2><p>کارت هدیه‌ای که هر سلیقه‌ای را پوشش می‌دهد</p></div></div>`),
        'coupon': P('کدهای تخفیف', 'کد تخفیف', 'کدهای تخفیف فعال', 'آن‌ها را در سبد خرید وارد کنید',
          `<div class="article-grid">${Object.entries(COUPONS).map(([code, c]) => `<div class="info-panel" style="text-align:center"><span class="badge-row"><span dir="ltr" style="color:var(--red);font-weight:800">${code}</span></span><h3 class="display" style="margin-top:.8rem">${c.label}</h3><p>قابل استفاده در سبد خرید</p><a class="btn btn-outline btn-sm" href="cart.html">استفاده از کد</a></div>`).join('')}</div>`),
        'forgot-password': P('فراموشی رمز عبور', 'حساب / ورود', 'بازیابی رمز عبور', 'ایمیل خود را وارد کنید تا لینک بازنشانی برای شما نمایش داده شود',
          `<div style="max-width:460px">${formBox('ارسال لینک بازنشانی', [{ id: 'fpEmail', name: 'email', type: 'email', label: 'ایمیل ثبت‌شده', ph: 'name@example.com', req: true }], 'ادامه')}
          <p style="margin-top:.8rem;font-size:.84rem"><a href="reset-password.html" style="color:var(--red)">رفتن به صفحهٔ تغییر رمز</a></p></div>`),
        'reset-password': P('تغییر رمز عبور', 'حساب / ورود', 'تنظیم رمز عبور جدید', 'رمز جدید را دو بار وارد کنید',
          `<div style="max-width:460px">${formBox('رمز عبور جدید', [
            { id: 'rp1', name: 'password', type: 'password', label: 'رمز جدید', ph: 'حداقل ۶ کاراکتر', req: true },
            { id: 'rp2', name: 'password2', type: 'password', label: 'تکرار رمز عبور', ph: 'دوباره وارد کنید', req: true }
          ], 'ذخیرهٔ رمز')}</div>`),
        'profile': P('اطلاعات شخصی', 'حساب من', 'پروفایل من', 'اطلاعات ثبت‌شده در حساب کاربری',
          panel('مشخصات', `<div class="account-info-grid"><div class="account-info-item"><small>نام</small><strong id="prName"></strong></div>
          <div class="account-info-item"><small>ایمیل</small><strong id="prEmail" dir="ltr"></strong></div>
          <div class="account-info-item"><small>موبایل</small><strong id="prPhone" dir="ltr"></strong></div></div>
          <div style="margin-top:1rem;display:flex;gap:.6rem;flex-wrap:wrap"><a class="btn btn-red btn-sm" href="edit-profile.html">ویرایش اطلاعات</a><a class="btn btn-outline btn-sm" href="addresses.html">آدرس‌های من</a></div>`)),
        'edit-profile': P('ویرایش پروفایل', 'حساب من / پروفایل', 'ویرایش اطلاعات شخصی', 'تغییرات در همین مرورگر ذخیره می‌شود',
          `<div style="max-width:640px">${formBox('اطلاعات من', [
            { id: 'epName', name: 'name', label: 'نام و نام خانوادگی', req: true },
            { id: 'epPhone', name: 'phone', label: 'شمارهٔ موبایل', dir: 'ltr', req: true }
          ], 'ذخیرهٔ تغییرات')}</div>`),
        'addresses': P('آدرس‌های من', 'حساب من', 'دفتر آدرس', 'نشانی‌های تحویل ذخیره‌شده', `<div id="addressesDynamic"></div>`),
        'add-address': P('افزودن آدرس', 'حساب من / آدرس‌ها', 'افزودن نشانی جدید', 'برای تحویل سریع‌تر، آدرس دقیق وارد کنید',
          `<div style="max-width:640px">${formBox('نشانی تحویل', [
            { id: 'aaTitle', name: 'title', label: 'عنوان آدرس (خانه / محل کار)', req: true },
            { id: 'aaCity', name: 'city', label: 'استان و شهر', req: true },
            { id: 'aaDetail', name: 'detail', tag: 'textarea', attr: 'rows="3"', label: 'نشانی کامل', req: true }
          ], 'ذخیرهٔ آدرس')}</div>`),
        'recently-viewed': P('مشاهده‌شدهٔ اخیر', 'حساب من', 'محصولاتی که دیده‌اید', 'بازگشت سریع به کالاهای مورد علاقه', `<div id="recentDynamic"></div>`),
        'notifications': P('اعلان‌ها', 'حساب من', 'اعلان‌های لادینو', 'تخفیف‌ها، وضعیت سفارش و پیام‌های مهم',
          `<div class="timeline">${[
            ['تخفیف فصلی آغاز شد', 'تا ۴۰٪ تخفیف روی پالتوها و کت‌ها'],
            ['سفارش شما آماده شد', 'بسته‌بندی سفارش‌های امروز تکمیل گردید'],
            ['کد خوش‌آمدگویی', 'کد WELCOME را در سبد خرید وارد کنید']
          ].map(([a, b], i) => `<div class="timeline-item ${i < 2 ? 'done' : ''}"><span class="timeline-dot"></span><div><strong>${a}</strong><small>${b}</small></div></div>`).join('')}</div>`),
        'support-ticket': P('جزئیات تیکت', 'پشتیبانی', 'تیکت پشتیبانی', 'وضعیت درخواست ثبت‌شده در مرورگر',
          panel('وضعیت تیکت', `<div class="timeline"><div class="timeline-item done"><span class="timeline-dot"></span><div><strong>ثبت درخواست</strong><small>تیکت شما با موفقیت ثبت شد</small></div></div>
          <div class="timeline-item"><span class="timeline-dot"></span><div><strong>در حال بررسی</strong><small>کارشناس لادینو به زودی پاسخ می‌دهد</small></div></div></div>
          <a class="btn btn-outline btn-sm" href="support.html" style="margin-top:1rem">ارسال تیکت جدید</a>`)),
        'warranty': P('ضمانت کالا', 'خدمات', 'ضمانت اصالت و سلامت', 'لادینو پشت کیفیت هر دوخت ایستاده است',
          panel('تعهد لادینو', `<ul><li>۷ روز ضمانت بازگشت بدون قید و شرط</li><li>ضمانت اصالت پارچه و یراق‌آلات تا ۶ ماه</li><li>رسیدگی به نقص دوخت در صورت بروز، بدون هزینه</li></ul>
          <a class="btn btn-red btn-sm" href="returns.html">رویهٔ بازگشت کالا</a>`)),
        'blog': P('مجلهٔ مد و استایل', 'مجله', 'مجلهٔ لادینو', 'نکات استایل، ترندها و داستان‌های پوشاک', `<div class="article-grid" id="blogGrid"></div>`),
        'blog-category': P('دستهٔ مقالات', 'مجله', 'استایل و پوشاک', 'مقالات منتخب دربارهٔ فصل و ترندها', `<div class="article-grid" id="blogGrid"></div>`),
        'blog-details': P('جزئیات مقاله', 'مجله / مقاله', 'چگونه یک کمد لباس ماندگار بسازیم؟', 'راهنمای انتخاب قطعاتی که هر فصل به کار می‌آیند',
          `<article class="info-panel prose"><p>کمد لباس خوب بر اساس تعداد نیست، بلکه بر اساس سازگاری قطعات آن است. سه رنگ خنثی، یک کت ساختارمند و یک جین دقیق می‌توانند ده‌ها استایل بسازند.</p>
          <h3>۱. کیفیت را بر کمی ترجیح دهید</h3><p>پارچهٔ متراکم و دوخت تمیز، تا چند فصل ظاهر خود را حفظ می‌کند.</p>
          <h3>۲. رنگ‌های امضای خود را بیابید</h3><p>قرمز، سرمه‌ای و کرم ترکیبی است که در کنار هم همیشه هماهنگ می‌ماند.</p>
          <a class="btn btn-red btn-sm" href="style-guide.html">راهنمای استایل کامل ${svg('arrow')}</a></article>`),
        'style-guide': P('راهنمای استایل', 'مجله', 'راهنمای استایل لادینو', 'ترکیب رنگ، تناسب و لایه‌بندی برای استایلی شخصی',
          `<div class="article-grid">${COLLECTIONS.map(c => `<a class="article-card" href="collection-details.html?id=${c.id}"><img src="${c.img}" alt="${c.name}"><div class="article-body"><small>راهنما</small><h3>${c.name}</h3><p>${c.desc}</p></div></a>`).join('')}</div>`),
        'outfit-ideas': P('ایده‌های ست لباس', 'مجله', 'ست‌های آمادهٔ لادینو', 'ترکیب‌هایی که بدون فکر کردن، خوش‌پوش‌تان می‌کنند', gridOf(PRODUCTS.filter(p => p.cat === 'set'))),
        'fashion-trends': P('ترندهای مد', 'مجله', 'ترندهای فصل ۱۴۰۴', 'رنگ‌های گرم، دنیم کلاسیک و فرم‌های آزاد', gridOf(PRODUCTS.filter(p => ['hot', 'new'].includes(p.badge)))),
        'lookbook': P('گالری استایل', 'مجله', 'لوک‌بوک لادینو', 'نگاهی به استایل‌های واقعی با پوشاک لادینو',
          `<div class="look-grid">${PRODUCTS.slice(0, 9).map(p => `<a class="look-card" href="product.html?id=${p.id}"><img src="${p.img2}" alt="${esc(p.name)}" loading="lazy"><span>${esc(p.name)}</span></a>`).join('')}</div>`),
        'reviews': P('نظرات مشتریان', 'نظرات', 'آنچه مشتریان می‌گویند', 'تجربهٔ واقعی خریداران لادینو',
          `<div class="article-grid">${PRODUCTS.slice(0, 6).map((p, i) => `<div class="info-panel"><div class="p-rate">${starsHTML(p.rate)}<b>${p.rate.toLocaleString('fa-IR')}</b></div><p style="margin-top:.6rem">«${['کیفیت پارچه عالی و سایزبندی دقیق بود، خیلی راضیم.', 'ارسال خیلی سریع و بسته‌بندی مرتب بود.', 'دوخت تمیز و رنگ دقیقاً مثل عکس‌ها.', 'انتخاب خوبی برای استایل روزمره بود.', 'پشتیبانی در انتخاب سایز خیلی کمکم کرد.', 'ارزش خرید بالایی نسبت به قیمت دارد.'][i]}»</p><small style="color:var(--muted)">خرید تأییدشده · ${p.name}</small></div>`).join('')}</div>
          <div style="margin-top:1.2rem"><a class="btn btn-red" href="write-review.html">ثبت نظر خودتان</a></div>`),
        'write-review': P('ثبت نظر', 'نظرات', 'دیدگاه خود را بنویسید', 'نظر شما به بهبود لادینو کمک می‌کند',
          `<div style="max-width:640px">${formBox('ثبت نظر', [
            { id: 'wrName', name: 'name', label: 'نام شما', req: true },
            { id: 'wrProduct', name: 'product', label: 'نام محصول', req: true },
            { id: 'wrText', name: 'message', tag: 'textarea', attr: 'rows="4"', label: 'متن نظر', req: true }
          ], 'ارسال نظر')}</div>`),
        'size-recommendation': P('راهنمای انتخاب سایز', 'خدمات', 'سایز مناسب شما کدام است؟', 'با وارد کردن قد و وزن، پیشنهادی سریع بگیرید',
          `<div style="max-width:560px"><form class="form-card" id="sizeRecForm"><h2 class="display">پیشنهاد سایز</h2>
          <div class="form-row"><div class="field"><label for="srHeight">قد (سانتی‌متر)</label><input id="srHeight" type="text" inputmode="numeric" value="172"><span class="field-error"></span></div>
          <div class="field"><label for="srWeight">وزن (کیلوگرم)</label><input id="srWeight" type="text" inputmode="numeric" value="68"><span class="field-error"></span></div></div>
          <button class="btn btn-red" type="submit">پیشنهاد سایز</button></form>
          <div class="info-panel" id="sizeRecOut" style="margin-top:1rem;display:none"></div></div>`),
        'store-locator': P('شعب فروشگاه', 'درباره ما', 'شعب حضوری لادینو', 'از نزدیک جنس و دوخت را لمس کنید',
          `<div class="article-grid">${[
            ['تهران · ولیعصر', 'پاساژ لادینو، طبقهٔ دوم', '۱۰ تا ۲۱'],
            ['تهران · نیاوران', 'مرکز خرید کاج، طبقهٔ اول', '۱۱ تا ۲۱'],
            ['کرج ·عظیمیه', 'خیابان گلستان، پلاک ۴۲', '۱۰ تا ۲۰']
          ].map(([a, b, c]) => `<div class="store-card"><span class="feature-icon">${ps('pin')}</span><div><strong>${a}</strong><p style="font-size:.82rem;color:var(--muted)">${b}</p><small style="color:var(--green);font-weight:700">باز ${c}</small></div></div>`).join('')}</div>`),
        'newsletter': P('خبرنامه', 'خبرنامه', 'عضویت در خبرنامهٔ لادینو', 'اولین نفری باشید که از تخفیف‌ها باخبر می‌شود',
          `<div style="max-width:600px">${formBox('ایمیل خود را ثبت کنید', [{ id: 'nlEmail', name: 'email', type: 'email', label: 'ایمیل', ph: 'name@example.com', req: true }], 'عضویت')}</div>`),
        'sitemap': P('نقشهٔ سایت', 'نقشهٔ سایت', 'نقشهٔ سایت لادینو', 'همهٔ صفحه‌های فروشگاه در یک نگاه',
          `<div class="smap-grid">${[
            ['shop', 'فروشگاه', 'index.html:صفحهٔ اصلی|shop.html:همهٔ محصولات|category.html:دسته‌بندی|search.html:جستجو|brands.html:برندها|brand-details.html:محصولات برند|collections.html:کالکشن‌ها|collection-details.html:جزئیات کالکشن|new-arrivals.html:تازه رسیده‌ها|best-sellers.html:پرفروش‌ترین‌ها|sale.html:تخفیف‌دارها|special-offers.html:پیشنهادهای ویژه|product.html:جزئیات محصول|compare.html:مقایسه'],
            ['cart', 'خرید و سفارش', 'cart.html:سبد خرید|checkout.html:تسویه و پرداخت|order-success.html:سفارش موفق|order-failed.html:پرداخت ناموفق|order-tracking.html:پیگیری سفارش|order-history.html:تاریخچهٔ سفارش‌ها|order-details.html:جزئیات سفارش|shipping-methods.html:روش‌های ارسال|gift-card.html:کارت هدیه|coupon.html:کدهای تخفیف'],
            ['user', 'حساب کاربری', 'login.html:ورود|register.html:ثبت‌نام|forgot-password.html:فراموشی رمز|reset-password.html:تغییر رمز|account.html:پیشخوان حساب|profile.html:پروفایل|edit-profile.html:ویرایش پروفایل|addresses.html:آدرس‌ها|add-address.html:افزودن آدرس|wishlist.html:علاقه‌مندی‌ها|recently-viewed.html:بازدیدهای اخیر|notifications.html:اعلان‌ها'],
            ['chat', 'خدمات مشتریان', 'contact.html:تماس با ما|about.html:درباره ما|faq.html:پرسش‌های متداول|support.html:پشتیبانی|support-ticket.html:وضعیت تیکت|shipping.html:شرایط ارسال|returns.html:بازگشت کالا|warranty.html:ضمانت|size-guide.html:راهنمای سایز|size-recommendation.html:پیشنهاد سایز|privacy.html:حریم خصوصی|terms.html:قوانین'],
            ['book', 'مجله و استایل', 'blog.html:مجلهٔ مد|blog-category.html:دستهٔ مقالات|blog-details.html:مقاله|style-guide.html:راهنمای استایل|outfit-ideas.html:ایدهٔ ست|fashion-trends.html:ترندها|lookbook.html:لوک‌بوک|reviews.html:نظرات مشتریان|write-review.html:ثبت نظر|store-locator.html:شعب فروشگاه|newsletter.html:خبرنامه'],
            ['help', 'صفحه‌های وضعیت', 'cart-empty.html:سبد خالی|wishlist-empty.html:علاقه‌مندی خالی|compare-empty.html:مقایسهٔ خالی|no-results.html:بدون نتیجه|404.html:خطای ۴۰۴|500.html:خطای ۵۰۰|maintenance.html:تعمیرات|coming-soon.html:به‌زودی']
          ].map(([icon, title, links]) => `<section class="info-panel smap-group"><h2 class="display">${svg(icon)}${title}</h2>${links.split('|').map(s => { const [h, t] = s.split(':'); return `<a href="${h}">${t}</a>`; }).join('')}</section>`).join('')}</div>`),
        '404': P('خطای ۴۰۴', 'خطا', 'صفحه مورد نظر یافت نشد', 'مسیر مورد نظر وجود ندارد یا جابه‌جا شده است',
          `<div class="empty"><div class="error-code">۴۰۴</div><h3>این صفحه پیدا نشد</h3><p>به صفحهٔ اصلی یا فروشگاه بازگردید.</p><div style="display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap"><a class="btn btn-red" href="index.html">صفحهٔ اصلی</a><a class="btn btn-outline" href="shop.html">فروشگاه</a></div></div>`),
        '500': P('خطای ۵۰۰', 'خطا', 'خطای موقتی سرور', 'لطفاً لحظاتی بعد تلاش کنید',
          `<div class="empty"><div class="error-code">۵۰۰</div><h3>مشکلی پیش آمد</h3><p>تیم فنی در حال بررسی است. این یک صفحهٔ نمایشی برای قالب است.</p><a class="btn btn-red" href="index.html">بازگشت به خانه</a></div>`),
        'maintenance': P('تعمیرات', 'وضعیت سایت', 'لادینو در حال به‌روزرسانی است', 'به‌زودی با تجربه‌ای بهتر بازمی‌گردیم',
          `<div class="empty"><h3>کلکسیون تازه در راه است</h3><p>برای اطلاع از زمان بازگشت، در خبرنامه عضو شوید.</p><a class="btn btn-red" href="newsletter.html">عضویت در خبرنامه</a></div>`),
        'coming-soon': P('به‌زودی', 'وضعیت سایت', 'کالکشن بعدی به‌زودی می‌رسد', 'نخستین کسی باشید که آن را می‌بیند',
          `<div class="empty"><h3>در حال آماده‌سازی</h3><p>کالکشن زمستان ۱۴۰۴ اعلام می‌شود.</p><a class="btn btn-red" href="collections.html">مشاهدهٔ کالکشن‌های فعلی</a></div>`)
      };
      const key = PAGE;
      const def = DEF[key];
      if (def) {
        document.title = def.title + ' | لادینو';
        const crumb = `<nav class="breadcrumb" aria-label="مسیر صفحه"><a href="index.html">خانه</a><span class="sep">/</span><span>${def.crumb}</span></nav>`;
        ROOT.innerHTML = `<div class="page-hero"><div class="container">${crumb}
            <h1 class="page-title display">${def.bannerTitle}</h1><p class="page-sub">${def.bannerDesc}</p></div></div>
          <div class="container section">${def.body}</div>`;
        /* رندرهای پویای اختصاصی */
        if (key === 'search') {
          const q = qs('q') || '';
          const list = q ? PRODUCTS.filter(p => matchesQuery(p, q)) : PRODUCTS;
          $('#searchDynamic').innerHTML = `<div class="toolbar"><span class="result-count"><b>${faNum(list.length)}</b> نتیجه ${q ? `برای «${esc(q)}»` : ''}</span>
            <a class="section-link" href="shop.html">فیلتر پیشرفته ${svg('arrow')}</a></div>` + (list.length ? gridOf(list) : `<div class="empty"><h3>نتیجه‌ای یافت نشد</h3><a class="btn btn-red" href="shop.html">مشاهدهٔ همهٔ محصولات</a></div>`);
        }
        if (key === 'compare') {
          const list = getCompare();
          const box = $('#compareDynamic');
          box.innerHTML = list.length ? `<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>ویژگی</th>
            ${list.map(id => { const p = byId(id); return `<th><a href="product.html?id=${p.id}"><img src="${p.img}" alt=""><div style="font-size:.82rem;margin-top:.4rem">${p.name}</div></a></th>`; }).join('')}</tr></thead><tbody>
            <tr><td>قیمت</td>${list.map(id => `<td><b>${faPrice(byId(id).price)}</b> تومان</td>`).join('')}</tr>
            <tr><td>دسته</td>${list.map(id => `<td>${CATS[byId(id).cat]}</td>`).join('')}</tr>
            <tr><td>برند</td>${list.map(id => `<td>${byId(id).brand}</td>`).join('')}</tr>
            <tr><td>امتیاز</td>${list.map(id => `<td>${byId(id).rate.toLocaleString('fa-IR')} / ۵</td>`).join('')}</tr>
            <tr><td>سایزها</td>${list.map(id => `<td>${byId(id).sizes.join(' · ')}</td>`).join('')}</tr>
            <tr><td>موجودی</td>${list.map(id => `<td>${byId(id).stock ? 'موجود' : 'ناموجود'}</td>`).join('')}</tr>
            <tr><td>افزودن</td>${list.map(id => `<td><button class="btn btn-red btn-sm" type="button" data-add="${id}">افزودن به سبد</button></td>`).join('')}</tr>
            </tbody></table></div>` : `<div class="empty"><h3>محصولی برای مقایسه انتخاب نشده</h3><a class="btn btn-red" href="shop.html">مشاهدهٔ محصولات</a></div>`;
        }
        if (key === 'order-tracking') {
          const input = $('#otCode'), out = $('#otResult');
          const show = () => {
            const code = input.value.trim().toUpperCase();
            const o = getOrders().find(x => x.code === code);
            if (!o) {
              out.innerHTML = `<div class="note-box">${code ? `سفارشی با شمارهٔ <b dir="ltr">${esc(code)}</b> در این مرورگر پیدا نشد.` : 'شمارهٔ سفارش را وارد کنید.'} شماره‌ها در <a href="order-history.html">تاریخچهٔ سفارش‌ها</a> است.</div>`;
              return;
            }
            const paid = o.paid === true || o.status.includes('پرداخت تأیید شد'); /* عبارت قدیمی فقط از نسخهٔ قبل از نمایشی‌سازی می‌آید */
            const steps = [
              ['check', 'ثبت سفارش', o.date, true],
              ['card', 'تأیید پرداخت', paid ? 'انجام شد' : 'مبلغی دریافت نشده است (قالب نمایشی)', paid],
              ['box', 'آماده‌سازی و بسته‌بندی', paid ? 'در حال انجام' : 'پس از تأیید پرداخت', false],
              ['truck', 'ارسال', 'هنوز ارسال نشده', false],
              ['home', 'تحویل به شما', 'پس از ارسال', false]
            ];
            out.innerHTML = `<ol class="track-steps">${steps.map(([icon, name, note, done], i) => `<li class="${done ? 'done' : ''}" style="--i:${i}"><span>${svg(icon)}</span><div><strong>${name}</strong><small>${note}</small></div></li>`).join('')}</ol>`;
          };
          $('#otForm').addEventListener('submit', (e) => { e.preventDefault(); show(); });
          input.value = qs('code') || (getOrders()[0] || {}).code || '';
          if (input.value) show();
        }
        if (key === 'forgot-password') {
          $('form[data-simple-form]').addEventListener('submit', () => {
            const email = $('#fpEmail').value.trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
            sessionStorage.setItem('ladino-reset', email);
            setTimeout(() => { location.href = 'reset-password.html'; }, 900);
          });
        }
        if (key === 'reset-password') {
          const form = $('form[data-simple-form]');
          form.removeAttribute('data-simple-form');
          form.addEventListener('submit', (e) => {
            e.preventDefault();
            const first = $('#rp1').value, second = $('#rp2').value;
            const users = readUsers();
            const user = users.find(u => u.email === sessionStorage.getItem('ladino-reset'));
            if (first.length < 6) return toast('رمز عبور حداقل ۶ کاراکتر باشد');
            if (first !== second) return toast('دو رمز عبور یکسان نیستند');
            if (!user) return toast('حسابی برای این ایمیل نیست؛ از صفحهٔ فراموشی رمز شروع کنید');
            user.password = hashPass(first);
            writeUsers(users);
            sessionStorage.removeItem('ladino-reset');
            toast('رمز عبور شما تغییر کرد');
            setTimeout(() => { location.href = 'login.html'; }, 900);
          });
        }
        if (key === 'order-history') {
          const orders = getOrders();
          $('#orderHistoryDynamic').innerHTML = orders.length ? `<div class="cart-list">${orders.map(o => `<div class="cart-item" style="grid-template-columns:1fr auto"><div>
            <h3>سفارش ${esc(o.code)}</h3><div class="ci-variant"><span>${esc(o.date)}</span><span>${faNum(o.count)} کالا</span><span><b>${faPrice(o.total)}</b> تومان</span></div>
            <small style="color:var(--green);font-weight:700">${esc(o.status)}</small></div>
            <a class="btn btn-outline btn-sm" href="order-details.html?code=${encodeURIComponent(o.code)}">جزئیات</a></div>`).join('')}</div>`
            : `<div class="empty"><h3>هنوز سفارشی ثبت نشده</h3><a class="btn btn-red" href="shop.html">شروع خرید</a></div>`;
        }
        if (key === 'order-details') {
          const orders = getOrders();
          const o = orders.find(x => x.code === qs('code')) || orders[0];
          $('#orderDetailDynamic').innerHTML = o ? panel(esc(o.code), `<div class="account-info-grid">
            <div class="account-info-item"><small>تاریخ</small><strong>${esc(o.date)}</strong></div>
            <div class="account-info-item"><small>تعداد کالا</small><strong>${faNum(o.count)}</strong></div>
            <div class="account-info-item"><small>مبلغ سفارش نمایشی</small><strong>${faPrice(o.total)} تومان</strong></div>
            <div class="account-info-item"><small>وضعیت</small><strong style="color:var(--green)">${esc(o.status)}</strong></div></div>
            ${o.items.length ? `<div style="display:grid;gap:.5rem;margin-top:1rem">${o.items.map(it => `<div class="sum-row"><span>${esc(it.name)} (${esc(it.size)} · ${esc(it.color)} · ${faNum(it.qty)} عدد)</span><b>${faPrice(it.price * it.qty)} تومان</b></div>`).join('')}</div>` : ''}
            <div style="margin-top:1rem;display:flex;gap:.6rem;flex-wrap:wrap"><a class="btn btn-red btn-sm" href="order-tracking.html">پیگیری</a><a class="btn btn-outline btn-sm" href="returns.html">درخواست بازگشت</a></div>`)
            : `<div class="empty"><h3>سفارشی برای نمایش وجود ندارد</h3><a class="btn btn-red" href="shop.html">بازگشت به فروشگاه</a></div>`;
        }
        if (key === 'order-success') {
          const orders = getOrders();
          $('#osCode').textContent = orders[0] ? orders[0].code : 'LDN-۱۲۳۴۵۶';
          $('#osTotal').textContent = orders[0] ? faPrice(orders[0].total) + ' تومان' : '—';
        }
        if (key === 'recently-viewed') {
          const ids = getJSON(RECENT_KEY, []);
          $('#recentDynamic').innerHTML = ids.length ? gridOf(ids.map(byId)) : `<div class="empty"><h3>هنوز محصولی ندیده‌اید</h3><a class="btn btn-red" href="shop.html">مشاهدهٔ محصولات</a></div>`;
        }
        if (key === 'addresses') {
          const list = getJSON('ladino-addresses-v1', []);
          $('#addressesDynamic').innerHTML = `<div style="display:flex;gap:.6rem;margin-bottom:1rem"><a class="btn btn-red btn-sm" href="add-address.html">افزودن آدرس جدید</a></div>` +
            (list.length ? `<div class="cart-list">${list.map((a, i) => `<div class="info-panel"><strong>${esc(a.title)}</strong><p style="font-size:.84rem">${esc(a.city)} — ${esc(a.detail)}</p><button class="ci-remove" type="button" data-del-addr="${i}">حذف آدرس</button></div>`).join('')}</div>`
              : `<div class="empty"><h3>آدرسی ذخیره نشده</h3><p>یک نشانی برای تحویل سریع‌تر اضافه کنید.</p></div>`);
          $$('[data-del-addr]').forEach(b => b.addEventListener('click', () => openDialog('حذف آدرس', 'آیا این آدرس حذف شود؟', () => {
            const cur = getJSON('ladino-addresses-v1', []); cur.splice(+b.dataset.delAddr, 1); setJSON('ladino-addresses-v1', cur);
            $('#addressesDynamic').innerHTML = ''; location.reload();
          })));
        }
        if (key === 'blog' || key === 'blog-category') {
          const articles = [
            ['استایل', 'چگونه یک کمد لباس ماندگار بسازیم؟', 'انتخاب قطعاتی که هر فصل به کارتان می‌آیند.', 'blog-details.html', PX(1579933, 800, 500)],
            ['ترند', 'بازگشت دنیم کلاسیک در ۱۴۰۴', 'کت و جین‌های شست‌شور، دوباره در مرکز استایل خیابانی.', 'fashion-trends.html', PX(6764019, 800, 500)],
            ['راهنما', 'رنگ قرمز را چگونه ست کنیم؟', 'از تاکیدهای ظریف تا استایل‌های جسورانه.', 'style-guide.html', PX(7818313, 800, 500)],
            ['استایل', 'ایده‌های ست برای روزهای سرد', 'لایه‌بندی هوشمندانه با پالتو و هودی.', 'outfit-ideas.html', PX(19169281, 800, 500)],
            ['لوک‌بوک', 'نگاهی به کالکشن پاییزه', 'تصاویر و جزئیات از استایل‌های واقعی مشتریان.', 'lookbook.html', PX(36151147, 800, 500)],
            ['راهنما', 'انتخاب سایز درست برای پالتو', 'چرا یک سایز بالاتر گاهی بهتر است؟', 'size-recommendation.html', PX(14016818, 800, 500)]
          ];
          $('#blogGrid').innerHTML = articles.map(([cat, t, d, href, img]) => `<a class="article-card" href="${href}"><img src="${img}" alt="${t}" loading="lazy"><div class="article-body"><small>${cat}</small><h3>${t}</h3><p>${d}</p></div></a>`).join('');
        }
        if (key === 'profile') {
          const u = getUser();
          if (u) { $('#prName').textContent = u.name; $('#prEmail').textContent = u.email; $('#prPhone').textContent = u.phone || '—'; }
          else $('#prName').textContent = 'برای مشاهدهٔ پروفایل وارد شوید';
        }
        if (key === 'edit-profile') {
          const u = getUser();
          if (u) { $('#epName').value = u.name; $('#epPhone').value = u.phone || ''; }
          $('#edit-profile, form[data-simple-form]')?.addEventListener('submit', () => {
            const name = $('#epName').value.trim(), phone = $('#epPhone').value.trim();
            if (u && name.length >= 2 && /^09\d{9}$/.test(phone.replace(/\D/g, ''))) {
              const users = readUsers();
              const rec = users.find(x => x.email === u.email);
              if (rec) { rec.name = name; rec.phone = phone; writeUsers(users); }
              setUser({ ...u, name, phone });
              $('#epName').defaultValue = name;
              $('#epPhone').defaultValue = phone;
            }
          });
        }
        if (key === 'add-address') {
          const f = $('form[data-simple-form]');
          f?.addEventListener('submit', () => {
            const list = getJSON('ladino-addresses-v1', []);
            const title = $('#aaTitle').value.trim(), city = $('#aaCity').value.trim(), detail = $('#aaDetail').value.trim();
            if (title.length < 2 || city.length < 2 || detail.length < 10) return;
            list.push({ title, city, detail });
            setJSON('ladino-addresses-v1', list);
            setTimeout(() => { location.href = 'addresses.html'; }, 900);
          });
        }
        if (key === 'size-recommendation') {
          $('#sizeRecForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const h = +toLatinDigits($('#srHeight').value).replace(/\D/g, ''), w = +toLatinDigits($('#srWeight').value).replace(/\D/g, '');
            const setSrErr = (el, bad) => { const f = el.closest('.field'); if (!f) return; f.classList.toggle('invalid', bad); const fe = $('.field-error', f); if (fe) fe.textContent = bad ? 'عدد معتبر وارد کنید' : ''; el.setAttribute('aria-invalid', String(bad)); };
            const badH = !(h >= 120 && h <= 230), badW = !(w >= 30 && w <= 200);
            setSrErr($('#srHeight'), badH); setSrErr($('#srWeight'), badW);
            if (badH || badW) { toast('قد و وزن را درست وارد کنید'); return; }
            const bmi = w / Math.pow(h / 100, 2);
            const size = bmi < 19 ? 'S' : bmi < 23 ? 'M' : bmi < 27 ? 'L' : bmi < 31 ? 'XL' : 'XXL';
            const out = $('#sizeRecOut');
            out.style.display = 'block';
            out.innerHTML = `<h3 class="display">سایز پیشنهادی: <span style="color:var(--red)">${size}</span></h3>
              <p>این پیشنهاد بر اساس قد ${faNum(h)} سانتی‌متر و وزن ${faNum(w)} کیلوگرم است. برای فرم آزادتر یک سایز بالاتر هم مناسب است.</p>`;
          });
        }
        bindSimpleForms(ROOT);
        decorateProductCards(ROOT);
        observeReveals(ROOT);
      }
    }
  })();

  /* =========================================================
     لایهٔ حرکت — در همهٔ صفحات
     ========================================================= */
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  /* =========================================================
     جزئیات رابط — آیکون‌ها، فوتر و فرم‌ها
     ========================================================= */
  (function polish() {
    /* اتصال پیام خطای هر فیلد به ورودی آن برای دسترس‌پذیری */
    $$('.field').forEach((field, idx) => {
      const input = $('input, select, textarea', field);
      const err = $('.field-error', field);
      if (!input || !err) return;
      if (!err.id) err.id = 'ferr-' + idx;
      input.setAttribute('aria-describedby', err.id);
      if (!input.getAttribute('aria-invalid')) input.setAttribute('aria-invalid', 'false');
    });
    $$('[data-icon]').forEach(el => { el.innerHTML = svg(el.dataset.icon); });

    /* آیکون کنار لینک‌های ناوبری کناری */
    const HREF_ICON = { 'account.html': 'user', 'order-tracking.html': 'truck', 'track.html': 'truck', 'order-history.html': 'box', 'order-details.html': 'box', 'wishlist.html': 'heart', 'cart.html': 'cart', 'checkout.html': 'card', 'support.html': 'chat', '#ticket': 'chat', 'faq.html': 'help', 'shipping.html': 'truck', 'returns.html': 'return', 'size-guide.html': 'ruler', 'contact.html': 'phone', 'privacy.html': 'lock', 'terms.html': 'book', 'about.html': 'hanger' };
    $$('.info-nav a, .account-side a, .quick-grid a').forEach(a => {
      const icon = HREF_ICON[(a.getAttribute('href') || '').split('?')[0]];
      if (icon && !$('svg', a)) a.insertAdjacentHTML('afterbegin', svg(icon));
    });

    /* نشان متناسب با هر صفحه که در سربرگ آن کشیده می‌شود */
    const PAGE_ICON = { shop: 'shop', cart: 'cart', checkout: 'card', wishlist: 'heart', contact: 'chat', faq: 'help', support: 'chat', 'support-ticket': 'chat', shipping: 'truck', 'shipping-methods': 'truck', 'order-tracking': 'truck', returns: 'return', 'size-guide': 'ruler', 'size-recommendation': 'ruler', privacy: 'lock', terms: 'book', 'order-history': 'box', 'order-details': 'box', 'order-success': 'check', 'order-failed': 'close', blog: 'book', 'blog-category': 'book', 'blog-details': 'book', 'gift-card': 'gift', coupon: 'tag', sale: 'tag', 'special-offers': 'tag', 'new-arrivals': 'sparkle', 'best-sellers': 'star', reviews: 'star', 'write-review': 'star', brands: 'tag', compare: 'compare', search: 'search', 'no-results': 'search', notifications: 'bell', newsletter: 'mail', addresses: 'pin', 'add-address': 'pin', 'store-locator': 'pin', profile: 'user', 'edit-profile': 'user', 'forgot-password': 'lock', 'reset-password': 'lock', warranty: 'shield', category: 'grid', sitemap: 'grid', 'cart-empty': 'cart', 'wishlist-empty': 'heart', 'compare-empty': 'compare' };
    const pageHead = $('.page-hero .container');
    if (pageHead) pageHead.insertAdjacentHTML('beforeend', `<span class="page-mark" aria-hidden="true">${svg(PAGE_ICON[PAGE] || 'hanger')}</span>`);

    /* فرم‌های حساب: آیکون برچسب‌ها و دکمهٔ نمایش رمز */
    if (['login', 'register', 'reset-password', 'forgot-password'].includes(PAGE)) {
      $$('.field').forEach(field => {
        const label = $('label', field), input = $('input', field);
        if (!label || !input) return;
        label.insertAdjacentHTML('afterbegin', svg({ email: 'mail', password: 'lock', tel: 'phone' }[input.type] || 'user'));
        if (input.type !== 'password') return;
        const wrap = document.createElement('span');
        wrap.className = 'pw-wrap';
        input.before(wrap);
        wrap.appendChild(input);
        const eye = document.createElement('button');
        eye.type = 'button';
        eye.className = 'pw-eye';
        eye.setAttribute('aria-label', 'نمایش رمز');
        eye.innerHTML = svg('eye');
        eye.addEventListener('click', () => {
          const show = input.type === 'password';
          input.type = show ? 'text' : 'password';
          eye.innerHTML = svg(show ? 'eyeOff' : 'eye');
          eye.setAttribute('aria-label', show ? 'پنهان‌کردن رمز' : 'نمایش رمز');
        });
        wrap.appendChild(eye);
      });
    }

    /* ستون‌های فوتر در موبایل باز و بسته می‌شوند */
    document.addEventListener('click', (e) => {
      const head = e.target.closest('.ft-head');
      if (!head || !window.matchMedia('(max-width: 860px)').matches) return;
      head.setAttribute('aria-expanded', String(head.parentElement.classList.toggle('open')));
    });
  })();

  (function motionLayer() {
    /* عناصر بیشتری وارد چرخهٔ آشکارسازی هنگام اسکرول می‌شوند */
    $$('.feature, .stat-card, .info-card, .account-stat, .smap-group').forEach(el => el.classList.add('reveal'));
    observeReveals();

    /* نوارهای روان: محتوا آن‌قدر تکرار می‌شود که در نمایشگرهای پهن جای خالی نماند */
    $$('.topbar-track, .brands-track').forEach(track => {
      const unit = track.innerHTML;
      const kidsPerUnit = track.children.length || 2;
      let copies = 1;
      if (track.scrollWidth > 0) {
        while (copies < 12 && track.scrollWidth < window.innerWidth * 2) { track.insertAdjacentHTML('beforeend', unit); copies++; }
        if (copies % 2 === 1) { track.insertAdjacentHTML('beforeend', unit); copies++; }
        /* انیمیشن ۵۰٪ مسیر را می‌پیماید؛ با تعداد زوجِ کپی‌ها حلقه بی‌درز می‌ماند و سرعت ثابت می‌ماند */
        const baseDur = track.classList.contains('topbar-track') ? 32 : 26;
        track.style.animationDuration = (baseDur * copies / 2) + 's';
      }
      Array.from(track.children).forEach((c, i) => { if (i >= kidsPerUnit) c.setAttribute('aria-hidden', 'true'); });
    });
    if (calmMotion || !document.body.animate) return;

    /* پرواز عکس محصول به سمت سبد خرید */
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-add]');
      const card = btn && btn.closest('.p-card, .offer-card');
      const img = card && $('img', card);
      /* مقصد همان سبدی است که دیده می‌شود: هدر در دسکتاپ، نوار پایین در موبایل */
      const target = $$('.header-actions a[href="cart.html"], .tab-cart').find(el => el.getClientRects().length);
      if (!img || !target) return;
      const a = img.getBoundingClientRect(), b = target.getBoundingClientRect();
      const dx = b.left + b.width / 2 - (a.left + a.width / 2);
      const dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const ghost = document.createElement('img');
      ghost.src = img.currentSrc || img.src;
      ghost.alt = '';
      ghost.className = 'fly-ghost';
      Object.assign(ghost.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
      document.body.appendChild(ghost);
      ghost.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${dx * .4}px, ${dy * .55 - 50}px) scale(.55) rotate(-8deg)`, opacity: 1, offset: .5 },
        { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(8deg)`, opacity: .4 }
      ], { duration: 700, easing: 'cubic-bezier(.5, 0, .2, 1)' }).onfinish = () => ghost.remove();
    });

    /* تکان‌خوردن آیکون سبد هنگام تغییر محتوای آن */
    document.addEventListener('ladino:cart', () => $$('.header-actions a[href="cart.html"], .tab-cart').forEach(el => {
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    }));

    /* پخش‌شدن قلب‌ها هنگام پسندیدن */
    document.addEventListener('ladino:wish', (e) => {
      if (!e.detail.on) return;
      const r = e.detail.btn.getBoundingClientRect();
      for (let i = 0; i < 9; i++) {
        const bit = document.createElement('span');
        bit.className = 'heart-bit';
        bit.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.heart}</svg>`;
        bit.style.left = r.left + r.width / 2 + 'px';
        bit.style.top = r.top + r.height / 2 + 'px';
        document.body.appendChild(bit);
        const ang = -Math.PI / 2 + (i - 4) * .34 + (Math.random() - .5) * .2;
        const far = 46 + Math.random() * 44;
        const x = Math.cos(ang) * far, y = Math.sin(ang) * far;
        bit.animate([
          { transform: 'translate(-50%, -50%) scale(.2)', opacity: 1 },
          { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${.6 + Math.random() * .6}) rotate(${(i - 4) * 9}deg)`, opacity: 1, offset: .55 },
          { transform: `translate(calc(-50% + ${x * 1.15}px), calc(-50% + ${y + 26}px)) scale(.3)`, opacity: 0 }
        ], { duration: 760 + Math.random() * 240, easing: 'cubic-bezier(.15, .75, .4, 1)' }).onfinish = () => bit.remove();
      }
    });
  })();

  /* =========================================================
     صحنهٔ صفحهٔ اصلی — رگال متحرک و کادرهای محصول
     ========================================================= */
  (function homeStage() {
    if (PAGE !== 'home') return;
    const inStock = PRODUCTS.filter(p => p.stock > 0);

    /* ---------- کادرها: برای کادر تازه یک عضو به STRIPS و یک data-strip در HTML اضافه کنید ---------- */
    const link = (p) => `product.html?id=${p.id}`;
    const media = (p, extra = '') => `<div class="oc-media-wrap"><a class="oc-media" href="${link(p)}" tabindex="-1" aria-hidden="true"><img src="${p.img}" alt="" loading="lazy"></a>${extra}</div>`;
    const title = (p) => `<h3 class="oc-name"><a href="${link(p)}">${p.name}</a></h3>`;
    const price = (p) => {
      const off = discountOf(p);
      return `<div class="oc-price-row">${off ? `<span class="oc-off">${faPercent(off)}</span>` : ''}<span class="oc-price">${faPrice(p.price)} <small>تومان</small></span></div>`;
    };
    const card = (i, inner, cls = '') => `<article class="offer-card ${cls}" style="--i:${i}">${inner}</article>`;
    const likeCount = (p) => p.likes + (getWish().includes(p.id) ? 1 : 0);
    const by = (fn) => [...inStock].sort((a, b) => fn(b) - fn(a));

    const STRIPS = {
      offer: {
        list: () => by(discountOf).filter(p => p.old).slice(0, 12),
        card: (p, i) => card(i, `${media(p)}<div class="oc-body">${title(p)}<del class="oc-old">${faPrice(p.old)}</del>${price(p)}</div>`)
      },
      loved: {
        list: () => by(p => p.likes).slice(0, 10),
        card: (p, i) => {
          const on = getWish().includes(p.id);
          return card(i, `${media(p, `<button class="love-btn ${on ? 'is-active' : ''}" type="button" data-wish="${p.id}" aria-pressed="${on}" aria-label="افزودن ${p.name} به علاقه‌مندی‌ها">
            <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS.heart}</svg><b data-like-count="${p.id}">${faNum(likeCount(p))}</b></button>`)}<div class="oc-body">${title(p)}${price(p)}</div>`);
        }
      },
      best: {
        list: () => by(p => p.votes).slice(0, 8),
        card: (p, i) => card(i, `<span class="rank-num" aria-hidden="true">${faNum(i + 1)}</span><div class="rank-body">${media(p)}<div class="oc-body">${title(p)}${price(p)}</div></div>`, 'rank-card')
      },
      rated: {
        list: () => by(p => p.rate * 1000 + p.votes / 1000).slice(0, 10),
        card: (p, i) => card(i, `${media(p)}<div class="oc-body"><div class="oc-rate">${starsHTML(p.rate)}<b>${p.rate.toLocaleString('fa-IR')}</b><small>از ${faNum(p.votes)} نظر</small></div>${title(p)}${price(p)}</div>`)
      },
      budget: {
        list: () => inStock.filter(p => p.price <= 1000000).sort((a, b) => a.price - b.price),
        card: (p, i) => card(i, `${media(p)}<div class="oc-body">${title(p)}<div class="oc-buy"><button class="p-add" type="button" data-add="${p.id}" aria-label="افزودن ${p.name} به سبد خرید">${svg('cart')}</button><span class="oc-price">${faPrice(p.price)} <small>تومان</small></span></div></div>`)
      },
      recent: {
        list: () => {
          const ids = safeGet('ladino-recent-v1', []);
          return (Array.isArray(ids) ? ids : []).map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
        },
        card: (p, i) => card(i, `${media(p)}<div class="oc-body">${title(p)}${price(p)}</div>`)
      }
    };

    $$('[data-strip]').forEach(strip => {
      const conf = STRIPS[strip.dataset.strip];
      const scroller = $('.offer-scroller', strip);
      const wrap = strip.closest('.strip-wrap');
      const list = conf ? conf.list() : [];
      if (!scroller || !list.length) { if (wrap) wrap.hidden = true; return; }
      if (wrap) wrap.hidden = false;
      scroller.innerHTML = list.map(conf.card).join('');

      /* در RTL مقدار scrollLeft منفی است: «بعدی» یعنی حرکت به چپ */
      const prev = $('[data-dir="prev"]', strip), next = $('[data-dir="next"]', strip);
      const go = (dir) => scroller.scrollBy({ left: dir * Math.max(210, scroller.clientWidth * .75), behavior: calmMotion ? 'auto' : 'smooth' });
      const sync = () => {
        const pos = Math.abs(scroller.scrollLeft), max = scroller.scrollWidth - scroller.clientWidth;
        if (prev) prev.disabled = pos < 6;
        if (next) next.disabled = pos > max - 6;
      };
      if (prev) prev.addEventListener('click', () => go(1));
      if (next) next.addEventListener('click', () => go(-1));
      scroller.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
      sync();
    });

    document.addEventListener('ladino:wish', (e) => {
      const p = byId(e.detail.id);
      $$(`[data-like-count="${p.id}"]`).forEach(b => { b.textContent = faNum(likeCount(p)); });
    });

    /* ---------- رگال: هر لباس یک آونگ است و با کشیدن، اسکرول و ماوس تاب می‌خورد ---------- */
    const track = $('#railTrack');
    if (!track) return;
    const RAIL = ['p18', 'p15', 'p24', 'p11', 'p17', 'p10', 'p22', 'p1', 'p23', 'p16', 'p19'];
    track.innerHTML = RAIL.map(byId).filter(p => p.stock > 0).map(p => {
      const short = (p.name.match(/«(.+?)»/) || [])[1] || p.name;
      return `<a class="rail-item" href="${link(p)}" draggable="false" aria-label="${esc(p.name)}، ${faPrice(p.price)} تومان">
        <span class="rail-swing">
          <svg class="rail-hanger" viewBox="0 0 130 78" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M54 22a11 11 0 1 1 17 9c-4 3-6 5-6 10v5"/><path d="M65 46 14 66a5 5 0 0 0 2 9.6h98a5 5 0 0 0 2-9.6Z"/></svg>
          <span class="rail-photo"><img src="${p.img.replace('w=700&h=720', 'w=420&h=560')}" alt="" draggable="false"></span>
          <span class="rail-tag"><b>${esc(short)}</b><i>${faPrice(p.price)} <small>تومان</small></i></span>
        </span>
      </a>`;
    }).join('');

    /* میله به اندازهٔ کل مسیر اسکرول کشیده می‌شود تا همهٔ پوسترها — حتی آن‌هایی که با اسکرول وارد می‌شوند — روی میله آویزان باشند */

    const push = (dir) => track.scrollBy({ left: dir * track.clientWidth * .55, behavior: calmMotion ? 'auto' : 'smooth' });
    const railPrev = $('#railPrev'), railNext = $('#railNext');
    if (railPrev) railPrev.addEventListener('click', () => push(1));
    if (railNext) railNext.addEventListener('click', () => push(-1));

    /* کشیدن با ماوس (در لمس، اسکرول طبیعی مرورگر کار می‌کند) */
    let drag = null, glide = 0, justDragged = false;
    track.addEventListener('dragstart', (e) => e.preventDefault());
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      glide = 0;
      drag = { x: e.clientX, from: track.scrollLeft, moved: false, v: 0, lx: e.clientX, lt: performance.now() };
    });
    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; track.classList.add('is-dragging'); }
      if (!drag.moved) return;
      const now = performance.now();
      drag.v = drag.v * .6 + ((e.clientX - drag.lx) / Math.max(1, now - drag.lt)) * 1000 * .4;
      drag.lx = e.clientX; drag.lt = now;
      track.scrollLeft = drag.from - dx;
    });
    const release = () => {
      if (!drag) return;
      justDragged = drag.moved;
      if (drag.moved && !calmMotion && performance.now() - drag.lt < 80) { glide = clamp(drag.v, -2600, 2600); wake(); }
      drag = null;
      track.classList.remove('is-dragging');
      setTimeout(() => { justDragged = false; }, 0);
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    track.addEventListener('click', (e) => { if (justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);

    if (calmMotion) return;

    const LEN = 330, GRAVITY = 23, DRAG = 1.55, MAX = .5;
    const hold = document.documentElement.classList.contains('no-intro') ? .1 : 1.1;
    const items = $$('.rail-item', track).map((el, i) => {
      const it = { el, swing: $('.rail-swing', el), tag: $('.rail-tag', el), a: 0, w: 0, t: 0, tw: 0, x: -(window.innerWidth + 240), vx: 0, wait: hold + i * .085 };
      el.style.transform = `translate3d(${it.x}px, 0, 0)`;
      return it;
    });
    let raf = 0, last = 0, seen = true, prevScroll = track.scrollLeft, railV = 0;

    function wake() {
      if (raf || !seen) return;
      last = performance.now();
      prevScroll = track.scrollLeft;
      raf = requestAnimationFrame(frame);
    }
    function frame(now) {
      const dt = clamp((now - last) / 1000, .004, .032);
      last = now;
      let busy = !!drag;

      if (glide) {
        track.scrollLeft -= glide * dt;
        glide *= Math.exp(-3 * dt);
        if (Math.abs(glide) < 12) glide = 0;
        busy = true;
      }
      /* شتاب رگال، لباس‌ها را در جهت مخالف کج می‌کند */
      const s = track.scrollLeft;
      const target = -(s - prevScroll) / dt;
      prevScroll = s;
      const nextV = railV + (target - railV) * Math.min(1, dt * 13);
      const dRail = nextV - railV;
      railV = nextV;
      if (Math.abs(railV) > 3) busy = true;

      items.forEach(it => {
        let dv = dRail;
        if (it.wait > 0) { it.wait -= dt; busy = true; }
        else if (it.x || it.vx) {
          const before = it.vx;
          it.vx += (-32 * it.x - 9.4 * it.vx) * dt;
          it.x += it.vx * dt;
          if (Math.abs(it.x) < .4 && Math.abs(it.vx) < 5) { it.x = 0; it.vx = 0; }
          dv += it.vx - before;
          it.el.style.transform = it.x ? `translate3d(${it.x.toFixed(1)}px, 0, 0)` : '';
          busy = true;
        }
        dv = clamp(dv, -5200 * dt, 5200 * dt);
        it.w += (dv / LEN) * Math.cos(it.a) + (-GRAVITY * Math.sin(it.a) - DRAG * it.w) * dt;
        it.a += it.w * dt;
        if (Math.abs(it.a) > MAX) { it.a = clamp(it.a, -MAX, MAX); it.w *= -.25; }
        it.tw += (-78 * (it.t + it.a) - 4.2 * it.tw) * dt;
        it.t += it.tw * dt;
        if (Math.abs(it.a) > .0025 || Math.abs(it.w) > .012 || Math.abs(it.tw) > .03) busy = true;
        it.swing.style.transform = `rotate(${it.a.toFixed(4)}rad)`;
        it.tag.style.transform = `rotate(${it.t.toFixed(4)}rad)`;
      });

      if (busy && seen) raf = requestAnimationFrame(frame);
      else { raf = 0; railV = 0; }
    }

    track.addEventListener('scroll', wake, { passive: true });
    track.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || drag) return;
      const el = e.target.closest('.rail-item');
      const it = el && items.find(x => x.el === el);
      if (!it) return;
      it.w -= clamp(e.movementX, -24, 24) * .011;
      wake();
    });
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      const dy = clamp(window.scrollY - lastY, -60, 60);
      lastY = window.scrollY;
      if (!seen || Math.abs(dy) < 2) return;
      items.forEach((it, i) => { it.w += dy * .0016 * (i % 2 ? 1 : -1); });
      wake();
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (seen) wake(); }).observe(track);
    }
    wake();
  })();
})();
