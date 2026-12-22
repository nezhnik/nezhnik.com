/**
 * Карточки главной — слои как в Figma: фон · текст · экран(ы).
 * Слои: scripts/cards-layers.js (генерируется build-card-layers.mjs)
 */
(function () {
  'use strict';

  var inBrowser = typeof document !== 'undefined';
  var siteRoot = inBrowser ? new URL('../', document.currentScript.src).pathname : './';
  // The card order also drives the static lists. linkTitle/linkDesc override only the short labels.
  // Run node scripts/sync-project-links.js after edits. projectSlug selects the artwork.
  var PERSONAL_CARDS = [
    {
      href: 'https://omonete.ru',
      projectSlug: 'omonete',
      title: 'О монете',
      accent: '#ffffff',
      desc: 'Каталог монет, история монетных дворов и графики цен на металлы',
      descLight: true,
      mac: true
    },
    {
      projectSlug: 'vitrabota',
      linkDesc: 'поиск вакансий и подготовка к собеседованиям',
      title: 'В IT работа',
      closed: true,
      accent: '#1658bf',
      desc: 'Поиск вакансий в IT и подготовка к собеседованиям',
      descLight: false,
      mac: true
    },
    {
      href: siteRoot + 'color/',
      projectSlug: 'color-game',
      title: 'Какой цвет отличается?',
      titleParts: [
        { text: 'Какой ', color: '#bd47b9' },
        { text: 'цв', color: '#bd47b9' },
        { text: 'е', color: '#474fbd' },
        { text: 'т', color: '#bd47b9' },
        { text: ' отличается?', color: '#bd47b9' }
      ],
      accent: '#bd47b9',
      desc: 'Найдите квадрат другого оттенка. Играйте на время или тренируйтесь без таймера',
      descLight: false,
      mac: true
    },
    {
      href: 'https://www.figma.com/community/plugin/1518640289187057362',
      projectSlug: 'basketball',
      title: 'Basketball Game!',
      accent: '#11111b',
      desc: 'Баскетбол в Figma. Плагин считает очки и сохраняет статистику',
      descLight: false,
      mac: true
    },
    {
      href: siteRoot + 'symbols/',
      projectSlug: 'symbols',
      title: 'Символы',
      accent: '#ffffff',
      desc: 'Поиск по названию, знаку или коду Unicode и копирование в один клик',
      descLight: true,
      mac: true
    }
  ];

  var WORK_CARDS = [
    { projectSlug: 'raif-rafa-brand', href: siteRoot + 'raf-identic/', title: 'Райффайзен банк', linkDesc: 'айдентика ИИ-ассистента Рафа', accent: '#ffe600', desc: 'Айдентика Рафа — ИИ‑ассистента для сотрудников банка', descLight: true, mac: true, comingSoon: true },
    { projectSlug: 'raif-rafa-app', href: siteRoot + 'raf/', title: 'Райффайзен банк', accent: '#ffe600', desc: 'Чат с ИИ‑ассистентом Рафом на портале и в мобильном приложении банка', descLight: false, phone: true, mac: true, comingSoon: true },
    { projectSlug: 'raif-search', href: siteRoot + 'onesearch/', title: 'Райффайзен банк', linkDesc: 'единый поиск по внутренним порталам', accent: '#ffe600', desc: 'Редизайн единого поиска по порталам «Инсайдер» и «Сервис-деск»', descLight: true, mac: true, comingSoon: true },
    { projectSlug: 'raif-servicedesk', href: siteRoot + 'servicedesk/', title: 'Райффайзен банк', linkDesc: 'редизайн портала «Сервис-деск»', accent: '#ffe600', desc: 'Редизайн портала «Сервис-деск» — сервиса заявок сотрудников и обращений клиентов', descLight: true, mac: true, comingSoon: true },
    { projectSlug: 'sberpravo-redesign', href: siteRoot + 'legalbpm/', title: 'Сбер Право', titleParts: [{ text: 'Сбер ', color: '#2a9f3f' }, { text: 'Право', color: '#2c9ce6' }], linkTitle: 'LegalBPM', linkDesc: 'система для юристов Сбера', accent: '#2c9ce6', desc: 'Редизайн LegalBPM — сервиса для работы с правовыми запросами и судебными делами Сбера', descLight: false, mac: true },
    { projectSlug: 'sberpravo-catalog', href: siteRoot + 'sberpravo/', title: 'Сбер Право', titleParts: [{ text: 'Сбер ', color: '#2a9f3f' }, { text: 'Право', color: '#2c9ce6' }], linkDesc: 'каталог услуг и 3D-иллюстрации', accent: '#2c9ce6', desc: 'Редизайн каталога юридических услуг и 82 иллюстрации в 3D', descLight: true, phone: true, mac: true },
    { projectSlug: 'csclick', href: siteRoot + 'csclick/', title: 'Сбер', linkTitle: 'CS-Клик', linkDesc: 'заказ товаров для сотрудников Сбера', accent: '#2a9f3f', desc: 'CS-Клик — сервис заказа товаров для сотрудников и партнёров банка', descLight: false, phone: true, mac: true },
    { projectSlug: 'csradar', href: siteRoot + 'csradar/', title: 'Сбер', linkTitle: 'CS Radar', linkDesc: 'сервис для водителей и логистов', accent: '#2a9f3f', desc: 'CS Radar — приложение для водителей и веб‑кабинеты для логистов и операторов', descLight: false, phone: true, mac: true },
    { projectSlug: 'crafter', href: siteRoot + 'crafter/', title: 'Crafter', linkDesc: 'кабинеты логистов и перевозчиков', accent: '#fd7350', desc: 'Кабинеты логиста и перевозчика со статистикой рейсов', descLight: true, phone: true, mac: true },
    { projectSlug: 'zesklad', href: siteRoot + 'zesklad/', title: 'ZeСклад', titleParts: [{ text: 'Ze', color: '#41e6db' }, { text: 'Склад', color: '#292932' }], linkDesc: 'сайт и личные кабинеты сервиса хранения вещей', accent: '#41e6db', desc: 'Сайт аренды боксов для хранения вещей и кабинеты клиента и администратора', descLight: true, phone: true, mac: true },
    { projectSlug: 'smarthome', href: siteRoot + 'smarthome/', title: 'Smart Home', linkDesc: 'концепция приложения для iOS', accent: '#2969df', desc: 'Концепция приложения для управления умным домом с iPhone', descLight: true, phone: true, mac: false },
    { projectSlug: 'sibpromstroy', href: siteRoot + 'sibpromstroy/', title: 'Сибпромстрой', linkDesc: 'концепция сайта застройщика', accent: '#1077e0', desc: 'Независимая концепция сайта застройщика для выбора квартиры', descLight: false, mac: true },
    { projectSlug: 'designconference', href: siteRoot + 'designconference/', title: 'Design Conference', titleGradient: true, linkDesc: 'лендинг конференции', accent: '#ffffff', desc: 'Учебный проект — лендинг конференции с программой и выбором билетов', descLight: true, mac: true },
    { projectSlug: 'glavpivmag', href: siteRoot + 'glavpivmag/', title: 'ГлавПивМаг', linkDesc: 'дизайн интернет-магазина', accent: '#f2cb82', desc: 'Учебный проект — главная страница и каталог магазина крафтового пива', descLight: true, mac: true }
  ];

  if (!inBrowser) {
    module.exports = { work: WORK_CARDS, personal: PERSONAL_CARDS };
    return;
  }

  // Use the same artwork at every width unless a separate mobile layer is defined.
  function getCardMobileSrc(box) {
    return box && (box.srcMobile || box.srcCardMobile);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cardClasses(card) {
    var list = ['home-project-card'];
    if (card.closed) list.push('home-project-card--closed');
    if (card.phone) list.push('home-project-card--has-phone');
    if (card.phone && !card.mac) list.push('home-project-card--phone-only');
    return list.join(' ');
  }

  function boxStyle(box) {
    return (
      'left:' + box.left + '%;' +
      'top:' + box.top + '%;' +
      'width:' + box.width + '%;' +
      'height:' + box.height + '%'
    );
  }

  function normalizeBgSize(size) {
    return size.split(' ').map(function (part) {
      var n = parseFloat(part);
      return Math.abs(n).toFixed(4) + '%';
    }).join(' ');
  }

  function imgUrl(path) {
    return (window.siteImageUrl || function (p) { return p; })(path);
  }

  // Only the two home panels have lightweight variants. Keep the case
  // recommendations and the PNG comparison mode on their original artwork.
  var adaptive = !!(window.SITE_USE_WEBP && document.getElementById('home-work-list'));
  // Ascending pixel widths. The last width is always the original file.
  var widths = {
    'raif-rafa-brand_desktop-poster': [930, 1628, 3256],
    'raif-rafa-app_desktop': [800, 2400],
    'raif-rafa-app_mobile': [229, 687],
    'raif-search_desktop-poster': [897, 3456],
    'raif-servicedesk_desktop': [1056, 3168],
    'sberpravo-redesign_card-mobile': [990, 1584, 3168],
    'sberpravo-redesign_desktop': [1188, 2376],
    'sberpravo-catalog_desktop': [750, 1200, 2400],
    'sberpravo-catalog_mobile': [214, 515],
    'csclick_desktop': [900, 1800],
    'csradar_desktop': [900, 1800],
    'crafter_desktop': [900, 1800],
    'sibpromstroy_card-mobile': [1584, 3168],
    'sibpromstroy_desktop': [1188, 2376],
    'designconference_card-mobile': [1584, 3168],
    'designconference_desktop': [1188, 2376],
    'glavpivmag_card-mobile': [1584, 3168],
    'glavpivmag_desktop': [1188, 2376],
    'omonete_card-mobile': [1584, 3168],
    'omonete_desktop': [1584, 3168],
    'symbols_card-mobile': [1584, 3168],
    'symbols_desktop': [1584, 3168]
  };

  function cardImageSizes(file) {
    // Allow room for the hover scale and for the crop on video posters.
    // The phone overlay in a pair is narrower than a standalone mobile card.
    if (/_mobile$/.test(file)) return '(max-width: 767px) 25vw, (max-width: 991px) 21vw, 19vw';
    if (/^raif-/.test(file) && !/^raif-rafa-app_/.test(file)) {
      return '(max-width: 767px) 104vw, 82vw';
    }
    return /^(raif-rafa-app|sberpravo-catalog|csclick|csradar|crafter)_/.test(file)
      ? '(max-width: 767px) 85vw, (max-width: 991px) 70vw, 62vw'
      : '(max-width: 767px) 100vw, 82vw';
  }

  function imageOptions(url, source) {
    var file = url.slice(url.lastIndexOf('/') + 1).replace(/\.webp$/, '');
    var variants = adaptive && widths[file];
    if (!variants) return source ? ' srcset="' + escapeHtml(url) + '"' : '';
    var width = variants[variants.length - 1];
    var candidates = variants.slice(0, -1).map(function (w) {
      var small = url.replace(/\.webp$/, '-' + w + '.webp');
      return escapeHtml(small) + ' ' + w + 'w';
    });
    candidates.push(escapeHtml(url) + ' ' + width + 'w');
    return ' sizes="' + cardImageSizes(file) + '" srcset="' + candidates.join(', ') + '"';
  }

  function backgroundValue(url) {
    var full = 'url(' + url + ')';
    return adaptive ? 'var(--card-bg-selected,' + full + ')' : full;
  }

  function renderBgLayer(layer, defer) {
    if (layer.type === 'solid') {
      return '<span class="home-project-card__bg-layer" style="background:' + escapeHtml(layer.color) + '"></span>';
    }

    var flipX = parseFloat(layer.size) < 0;
    var url = escapeHtml(imgUrl(layer.src));
    var pending = defer ? ' data-card-bg="' + url + '"' : '';
    var compact = adaptive && /\/(work-(0[1-6]|0[89]|1[0-4])|personal-0[1-4])-bg\.webp$/.test(url);
    var style =
      (compact ? '--card-bg-small:url(' + url.replace(/\.webp$/, '-2480.webp') + ');' : '') +
      (defer ? '' : 'background-image:' + backgroundValue(url) + ';') +
      'background-size:' + normalizeBgSize(layer.size) + ';' +
      'background-position:' + layer.position + ';' +
      (flipX ? 'transform:scaleX(-1);' : '');

    return '<span class="home-project-card__bg-layer"' + pending + ' style="' + style + '"></span>';
  }

  function renderBg(bg, defer) {
    var layers = Array.isArray(bg) ? bg : [bg];
    return layers.map(function (layer) { return renderBgLayer(layer, defer); }).join('');
  }

  function posterFromVideo(videoSrc) {
    return videoSrc.replace(/\.mp4$/i, '-poster.webp');
  }

  function renderScreenStack(frameSrc, videoSrc, videoScreen, variant, screenImage) {
    var frame = imgUrl(frameSrc);
    var poster = imgUrl(screenImage || posterFromVideo(videoSrc));
    var radius = videoScreen.radiusTop != null ? videoScreen.radiusTop : 1.5;
    var aspect = videoScreen.aspect != null ? videoScreen.aspect : 2.1551;
    var screenStyle =
      boxStyle(videoScreen) + ';' +
      '--v2-screen-radius:' + radius + '%;';
    var fitStyle = '--v2-device-aspect:' + aspect + ';';
    var variantClass = variant ? ' home-project-card__device-media-fit--' + variant : '';
    return (
      '<div class="home-project-card__device-media-fit' + variantClass + '" style="' + fitStyle + '">' +
        '<div class="home-project-card__device-screen" style="' + screenStyle + '">' +
          '<img class="home-project-card__device-screen-poster" data-liquid-poster' + imageOptions(poster) + ' src="' + escapeHtml(poster) + '" alt="" crossorigin="anonymous" loading="lazy" decoding="async"/>' +
          (videoSrc ? '<video class="home-project-card__device-screen-video" data-liquid-ignore muted playsinline loop preload="none">' +
            '<source src="' + escapeHtml(videoSrc) + '" type="video/mp4"/>' +
          '</video>' : '') +
        '</div>' +
        '<img class="home-project-card__device-frame" src="' + escapeHtml(frame) + '" alt="" crossorigin="anonymous" loading="lazy" decoding="async"/>' +
      '</div>'
    );
  }

  function renderDeviceImg(box, mobileSrc) {
    var src = box.src;
    var videoSrc = box.video;
    var videoScreen = box.videoScreen;
    var videoScreenMobile = box.videoScreenMobile;
    if ((videoSrc || box.screenImage) && videoScreen) {
      var hasMobileFrame = mobileSrc && videoScreenMobile;
      var mediaClass =
        'home-project-card__device-media home-project-card__device-media--screen-video' +
        (hasMobileFrame ? ' home-project-card__device-media--screen-video-responsive' : '');
      var stacks = renderScreenStack(src, videoSrc, videoScreen, hasMobileFrame ? 'web' : '', box.screenImage);
      if (hasMobileFrame) {
        stacks += renderScreenStack(mobileSrc, videoSrc, videoScreenMobile, 'mobile', box.screenImage);
      }
      return '<div class="' + mediaClass + '">' + stacks + '</div>';
    }
    if (videoSrc) {
      var poster = imgUrl(posterFromVideo(videoSrc));
      return (
        '<img class="home-project-card__device-poster" data-liquid-poster src="' + escapeHtml(poster) + '" alt="" crossorigin="anonymous" loading="lazy" decoding="async"/>' +
        '<video class="home-project-card__device-img home-project-card__device-video" data-liquid-ignore muted playsinline loop preload="none">' +
          '<source src="' + escapeHtml(videoSrc) + '" type="video/mp4"/>' +
        '</video>'
      );
    }
    var desktop = imgUrl(src);
    var mobile = mobileSrc ? imgUrl(mobileSrc) : null;
    if (!mobile) {
      return '<img class="home-project-card__device-img"' + imageOptions(desktop) + ' src="' + escapeHtml(desktop) + '" alt="" crossorigin="anonymous" loading="lazy" decoding="async"/>';
    }
    return (
      '<picture>' +
        '<source media="(max-width: 991px)"' + imageOptions(mobile, true) + '/>' +
        '<img class="home-project-card__device-img"' + imageOptions(desktop) + ' src="' + escapeHtml(desktop) + '" alt="" crossorigin="anonymous" loading="lazy" decoding="async"/>' +
      '</picture>'
    );
  }

  function renderDevice(box, mobileSrc) {
    if (!box || !box.src) return '';
    var deviceClass = 'home-project-card__device' + (mobileSrc ? ' home-project-card__device--card-mobile' : '');
    if ((box.video || box.screenImage) && box.videoScreen) {
      deviceClass += ' home-project-card__device--screen-video';
    }
    return (
      '<div class="' + deviceClass + '" style="' + boxStyle(box) + '">' +
        renderDeviceImg(box, mobileSrc) +
      '</div>'
    );
  }

  function renderDevices(layer, card) {
    var html = '';
    var webOnly = card.mac && !card.phone;
    var phoneOnly = card.phone && !card.mac;
    var macMobile = webOnly ? getCardMobileSrc(layer.mac) : null;
    if (layer.mac) html += renderDevice(layer.mac, macMobile);
    (layer.phones || []).forEach(function (phone) {
      var phoneMobile = phoneOnly ? getCardMobileSrc(phone) : null;
      html += renderDevice(phone, phoneMobile);
    });
    if (layer.mac && layer.phones && layer.phones.length) {
      return '<div class="home-project-card__devices-group">' + html + '</div>';
    }
    if (phoneOnly && layer.phones && layer.phones.length) {
      return '<div class="home-project-card__devices-group">' + html + '</div>';
    }
    return html;
  }

  function renderTitle(card) {
    if (card.titleParts && card.titleParts.length) {
      return card.titleParts.map(function (part) {
        return '<span style="color:' + escapeHtml(part.color) + '">' + escapeHtml(part.text) + '</span>';
      }).join('');
    }
    return escapeHtml(card.title);
  }

  function titleClassName(card) {
    var cls = 'home-project-card__title';
    if (card.titleGradient) cls += ' home-project-card__title--gradient';
    else if (card.titleParts) cls += ' home-project-card__title--multi';
    return cls;
  }

  function renderCardHeading(card, status) {
    var title = '<h3 class="' + titleClassName(card) + '">' + renderTitle(card) + '</h3>';
    if (!status) return title;
    return (
      '<div class="home-project-card__heading">' +
        title +
        '<span class="home-project-card__chip">' + escapeHtml(status) + '</span>' +
      '</div>'
    );
  }

  function renderWorkCard(card, options) {
    var layer = card.layer;
    if (!layer) return '';
    var tone = card.descLight ? 'light' : 'dark';
    var text = layer.text;
    var comingSoon = !!card.comingSoon;
    var status = card.closed ? 'Закрыт' : comingSoon ? 'Будет позже' : '';
    var disabled = !!status || (options && options.disabled);
    var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var newTab = !disabled && !(options && options.sameTab) &&
      /^(?:https?:\/\/|\/)/.test(card.href) && !(touch && card.href.indexOf(siteRoot) === 0);
    var rel = newTab ? ' rel="noopener noreferrer"' : '';
    var target = newTab ? ' target="_blank"' : '';
    var devices = renderDevices(layer, card);
    var cls = cardClasses(card) + (disabled ? ' home-project-card--disabled' : '') + (comingSoon ? ' home-project-card--coming-soon' : '');
    var stage =
      '<div class="home-project-card__stage">' +
        '<div class="home-project-card__bg" aria-hidden="true">' + renderBg(layer.bg, options && options.deferBackground) + '</div>' +
        '<div class="home-project-card__copy home-project-card__copy--' + tone + '" style="' + boxStyle(text) + '">' +
          renderCardHeading(card, status) +
          '<p class="home-project-card__desc">' + escapeHtml(card.desc) + '</p>' +
        '</div>' +
        devices +
      '</div>';

    if (disabled) {
      return (
        '<div class="' + cls + '" aria-disabled="true" role="group" aria-label="' + escapeHtml((card.closed ? card.title : card.desc) + ' — ' + (status || 'Недоступен').toLowerCase()) + '" style="--project-accent:' + escapeHtml(card.accent || '#fff') + '">' +
          stage +
        '</div>'
      );
    }

    return (
      '<a class="' + cls + '" href="' + escapeHtml(card.href) + '"' + target + rel + ' style="--project-accent:' + escapeHtml(card.accent || '#fff') + '">' +
        stage +
      '</a>'
    );
  }

  function attachLayers(cards, layers) {
    // Missing or ambiguous artwork must leave the static project links intact.
    if (!Array.isArray(layers)) return [];
    var byProject = new Map();
    for (var layer of layers) {
      if (!layer || !layer.projectSlug || byProject.has(layer.projectSlug)) return [];
      byProject.set(layer.projectSlug, layer);
    }

    var linked = [];
    for (var card of cards) {
      var match = byProject.get(card.projectSlug);
      if (!match) return [];
      linked.push(Object.assign({}, card, { layer: match, slug: match.slug }));
      byProject.delete(card.projectSlug);
    }
    return linked;
  }

  var workCardsWithLayers = null;

  function getWorkCardsWithLayers() {
    var layers = window.SITE_CARD_LAYERS;
    if (!layers) return [];
    if (!workCardsWithLayers) {
      workCardsWithLayers = attachLayers(WORK_CARDS, layers.work);
    }
    return workCardsWithLayers;
  }

  function getWorkCardBySlug(slug) {
    var cards = getWorkCardsWithLayers();
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].slug === slug) return cards[i];
    }
    return null;
  }

  function markProjectCardsPanel(root) {
    root.classList.add('home-project-cards');
  }

  // Keep the poster on screen until playback succeeds. Only decode the
  // currently displayed desktop or mobile version of an on-screen card.
  function observeCardVideos(root) {
    var cards = Array.prototype.filter.call(root.querySelectorAll('.home-project-card'), function (card) {
      return !!card.querySelector('video');
    });
    if (!cards.length) return;
    var visible = new Set();
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var compact = window.matchMedia('(max-width: 991px)');

    function sync(card) {
      var play = visible.has(card) && !document.hidden && !reduced.matches;
      card.querySelectorAll('video').forEach(function (video) {
        var fit = video.closest('.home-project-card__device-media-fit');
        var matches = !fit || !video.closest('.home-project-card__device-media--screen-video-responsive') ||
          fit.classList.contains('home-project-card__device-media-fit--mobile') === compact.matches;
        if (!play || !matches) {
          if (!video.paused) video.pause();
        } else if (video.paused) {
          var promise = video.play();
          if (promise) promise.catch(function () {});
        }
      });
    }
    function syncVisible() { visible.forEach(sync); }
    function setVisible(card, show) {
      if (show) visible.add(card);
      else visible.delete(card);
      sync(card);
    }
    var observer;
    if (typeof window.IntersectionObserver === 'function') {
      try {
        observer = new window.IntersectionObserver(function (entries) {
          entries.forEach(function (entry) { setVisible(entry.target, entry.isIntersecting); });
        }, { rootMargin: '160px 0px' });
        cards.forEach(function (card) { observer.observe(card); });
      } catch (error) {
        if (observer) observer.disconnect();
        observer = null;
      }
    }
    if (!observer) {
      var pending = false;
      function check() {
        if (pending) return;
        pending = true;
        window.requestAnimationFrame(function () {
          pending = false;
          cards.forEach(function (card) {
            var r = card.getBoundingClientRect();
            var show = r.height > 0 && r.bottom > -160 && r.top < window.innerHeight + 160;
            if (show !== visible.has(card)) setVisible(card, show);
          });
        });
      }
      window.addEventListener('scroll', check, { passive: true });
      window.addEventListener('resize', check);
      document.addEventListener('click', check);
      check();
    }
    document.addEventListener('visibilitychange', syncVisible);
    window.addEventListener('pageshow', syncVisible);
    [compact, reduced].forEach(function (query) {
      if (query.addEventListener) query.addEventListener('change', syncVisible);
      else if (query.addListener) query.addListener(syncVisible);
    });
  }

  // Keep the first cover on each home tab ready. All later backgrounds,
  // including the recommendations below long case studies, load near the viewport.
  function observeCardBackgrounds(root) {
    var layers = root.querySelectorAll('[data-card-bg]');
    function reveal(layer) {
      var url = layer.getAttribute('data-card-bg');
      if (!url) return;
      layer.style.backgroundImage = backgroundValue(JSON.stringify(url));
      layer.removeAttribute('data-card-bg');
    }
    var observer;
    try {
      observer = new window.IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '800px 0px' });
      layers.forEach(function (layer) { observer.observe(layer); });
    } catch (error) {
      if (observer) observer.disconnect();
      Array.prototype.forEach.call(layers, reveal);
    }
  }

  function mountCards(rootId, cards) {
    var root = document.getElementById(rootId);
    if (!root) return;
    markProjectCardsPanel(root);
    var canDefer = typeof window.IntersectionObserver === 'function';
    root.innerHTML = cards.map(function (card, index) {
      return renderWorkCard(card, { deferBackground: canDefer && index > 0 });
    }).join('');
    if (canDefer) observeCardBackgrounds(root);
    observeCardVideos(root);
  }

  function mountWorkCards() {
    if (!document.getElementById('home-work-list') && !document.getElementById('home-personal-list')) {
      return;
    }
    var layers = window.SITE_CARD_LAYERS;
    if (!layers) return;

    var work = getWorkCardsWithLayers();
    var personal = attachLayers(PERSONAL_CARDS, layers.personal);
    if (!work.length || !personal.length) return;
    mountCards('home-work-list', work);
    mountCards('home-personal-list', personal);
  }

  var WORKS_TAB_KEY = 'home-works-tab';

  function saveWorksTab(id) {
    try {
      sessionStorage.setItem(WORKS_TAB_KEY, id);
    } catch (e) {}
  }

  function getSavedWorksTab() {
    try {
      var saved = sessionStorage.getItem(WORKS_TAB_KEY);
      if (saved === 'work' || saved === 'personal') return saved;
    } catch (e) {}
    return null;
  }

  function initWorksTabs() {
    var tabs = document.querySelectorAll('.home-works__tab');
    var panelsRoot = document.querySelector('.home-works__panels');
    if (!tabs.length || !panelsRoot) return;

    var FADE_MS = 480;
    var fadeTimer;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function selectTab(tab) {
      tab.parentElement.classList.toggle('is-personal', tab.getAttribute('data-tab') === 'personal');
      tabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
        t.tabIndex = active ? 0 : -1;
      });
    }

    function setActiveTab(tab) {
      var id = tab.getAttribute('data-tab');
      selectTab(tab);
      panelsRoot.querySelectorAll('.home-works__panel').forEach(function (panel) {
        var active = panel.getAttribute('data-panel') === id;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
        panel.inert = !active;
      });
    }

    function restoreSavedTab() {
      var saved = getSavedWorksTab();
      document.documentElement.classList.remove('home-works-tab--personal');
      if (!saved || saved === 'work') return;

      var tab = document.querySelector('.home-works__tab[data-tab="' + saved + '"]');
      if (tab) setActiveTab(tab);
    }

    restoreSavedTab();

    tabs.forEach(function (tab, index) {
      tab.addEventListener('keydown', function (event) {
        var next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        var target = tabs[(next + tabs.length) % tabs.length];
        target.focus();
        target.click();
      });

      tab.addEventListener('click', function () {
        if (tab.classList.contains('is-active')) return;

        var id = tab.getAttribute('data-tab');
        var fromPanel = panelsRoot.querySelector('.home-works__panel.is-active');
        var toPanel = panelsRoot.querySelector('.home-works__panel[data-panel="' + id + '"]');
        if (!fromPanel || !toPanel || fromPanel === toPanel) return;

        saveWorksTab(id);
        window.clearTimeout(fadeTimer);
        if (reducedMotion.matches) {
          panelsRoot.classList.remove('is-crossfading');
          panelsRoot.style.minHeight = '';
          setActiveTab(tab);
          return;
        }

        selectTab(tab);
        fromPanel.inert = true;
        toPanel.inert = false;
        toPanel.hidden = false;
        if (!panelsRoot.classList.contains('is-crossfading')) {
          panelsRoot.style.minHeight = fromPanel.offsetHeight + 'px';
          panelsRoot.classList.add('is-crossfading');
        }
        // Measuring the incoming panel starts its transition from the current
        // opacity, so another tap can reverse it without a jump.
        panelsRoot.style.minHeight = toPanel.offsetHeight + 'px';
        fromPanel.classList.remove('is-active');
        toPanel.classList.add('is-active');
        fadeTimer = window.setTimeout(function () {
          fromPanel.hidden = true;
          panelsRoot.classList.remove('is-crossfading');
          panelsRoot.style.minHeight = '';
        }, FADE_MS);
      });
    });
  }

  function init() {
    mountWorkCards();
    var links = document.getElementById('home-project-links');
    if (links && !document.querySelector('#home-work-list .home-project-card')) return;
    initWorksTabs();
    if (links) {
      links.hidden = true;
      links.parentElement.classList.remove('home-works--fallback');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.SITE_WORK_CARDS = WORK_CARDS;
  window.SITE_PERSONAL_CARDS = PERSONAL_CARDS;
  window.SITE_CARDS = {
    renderWorkCard: renderWorkCard,
    getWorkCardBySlug: getWorkCardBySlug,
    getWorkCardsWithLayers: getWorkCardsWithLayers,
    markProjectCardsPanel: markProjectCardsPanel,
    observeCardBackgrounds: observeCardBackgrounds
  };
})();


