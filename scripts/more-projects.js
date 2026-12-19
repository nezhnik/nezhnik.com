/**
 * Блок «Ещё проекты» на страницах кейсов — те же карточки, что на home.
 * data-page на #home-more-projects-list → slug страницы (csclick, legalbpm…)
 */
(function () {
  'use strict';

  // Preferred recommendations in display order. Leave the home chronology intact.
  var MORE_BY_PAGE = {
    'raf-identic': ['work-06', 'work-13', 'work-11'],
    raf: ['work-08', 'work-05', 'work-07'],
    onesearch: ['work-07', 'work-05', 'work-06'],
    servicedesk: ['work-05', 'work-07', 'work-08'],
    legalbpm: ['work-06', 'work-07', 'work-08'],
    sberpravo: ['work-07', 'work-08', 'work-09'],
    csclick: ['work-08', 'work-09', 'work-10'],
    csradar: ['work-09', 'work-10', 'work-12'],
    crafter: ['work-10', 'work-12', 'work-13'],
    zesklad: ['work-12', 'work-13', 'work-14'],
    smarthome: ['work-08', 'work-05', 'work-06'],
    sibpromstroy: ['work-13', 'work-14', 'work-11'],
    designconference: ['work-14', 'work-11', 'work-06'],
    glavpivmag: ['work-11', 'work-13', 'work-05']
  };

  function mountMoreProjects() {
    var root = document.getElementById('home-more-projects-list');
    if (!root) return;

    var page = root.getAttribute('data-page');
    var slugs = MORE_BY_PAGE[page];
    var api = window.SITE_CARDS;
    if (!slugs || !api) return;

    var cards = api.getWorkCardsWithLayers();
    var selected = [];
    function add(card) {
      if (!card || card.comingSoon || selected.length >= 3 || selected.indexOf(card) !== -1) return;
      if (card.href.endsWith('/' + page + '/')) return;
      selected.push(card);
    }
    slugs.forEach(function (slug) { add(api.getWorkCardBySlug(slug)); });
    if (selected.length < 3) cards.forEach(add);
    if (!selected.length) return;
    api.markProjectCardsPanel(root);
    root.innerHTML = selected.map(function (card) { return api.renderWorkCard(card); }).join('');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountMoreProjects);
  } else {
    mountMoreProjects();
  }

  window.SITE_MORE_BY_PAGE = MORE_BY_PAGE;
})();
