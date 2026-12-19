/** «Ещё проекты» follows the same circular order as the work tab on the home page. */
(function () {
  'use strict';

  // Shared by the browser and the static HTML generator.
  function recommendations(cards, index) {
    var rest = cards.slice(index + 1).concat(cards.slice(0, index));
    var next = rest.slice(0, 3);
    function available(card) {
      return card.href && !card.comingSoon && !card.closed;
    }
    return { next: next, shortcut: next.some(available) ? null : rest.find(available) };
  }

  if (typeof document === 'undefined') {
    module.exports = recommendations;
    return;
  }

  var api = window.SITE_CARDS;
  if (!api) return;

  var cards = api.getWorkCardsWithLayers();
  var pages = cards.map(function (card) {
    return card.href.split('/').filter(Boolean).pop();
  });

  // Keep the existing page-to-slug index, derived from the home order.
  var moreByPage = Object.create(null);
  pages.forEach(function (page, index) {
    moreByPage[page] = recommendations(cards, index).next.map(function (card) {
      return card.slug;
    });
  });
  window.SITE_MORE_BY_PAGE = moreByPage;

  function mountMoreProjects() {
    var root = document.getElementById('home-more-projects-list');
    if (!root) return;
    var index = pages.indexOf(root.getAttribute('data-page'));
    if (index < 0 || cards.length < 2) return;

    var selection = recommendations(cards, index);
    var canDefer = typeof window.IntersectionObserver === 'function';
    var html = selection.next.map(function (card) {
      return api.renderWorkCard(card, { sameTab: true, deferBackground: canDefer });
    }).join('');

    // Keep all three covers. Only offer a shortcut when none can be opened.
    if (selection.shortcut) {
      var href = selection.shortcut.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      html += '<a class="more-projects-next" href="' + href + '">' +
        'Следующий доступный проект <span aria-hidden="true">→</span></a>';
    }

    api.markProjectCardsPanel(root);
    root.innerHTML = html;
    if (canDefer) api.observeCardBackgrounds(root);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountMoreProjects);
  } else {
    mountMoreProjects();
  }
})();
