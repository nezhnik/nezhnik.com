/** «Ещё проекты» follows the same circular order as the work tab on the home page. */
(function () {
  'use strict';

  var api = window.SITE_CARDS;
  if (!api) return;

  var cards = api.getWorkCardsWithLayers();
  var pages = cards.map(function (card) {
    return card.href.split('/').filter(Boolean).pop();
  });

  function following(index) {
    return cards.slice(index + 1).concat(cards.slice(0, index));
  }

  // Keep the existing page-to-slug index, derived from the home order.
  var moreByPage = Object.create(null);
  pages.forEach(function (page, index) {
    moreByPage[page] = following(index).slice(0, 3).map(function (card) {
      return card.slug;
    });
  });
  window.SITE_MORE_BY_PAGE = moreByPage;

  function mountMoreProjects() {
    var root = document.getElementById('home-more-projects-list');
    if (!root) return;
    var index = pages.indexOf(root.getAttribute('data-page'));
    if (index < 0 || cards.length < 2) return;

    var rest = following(index);
    var next = rest.slice(0, 3);
    var canDefer = typeof window.IntersectionObserver === 'function';
    var html = next.map(function (card) {
      return api.renderWorkCard(card, { sameTab: true, deferBackground: canDefer });
    }).join('');

    // Keep all three covers. Only offer a shortcut when none can be opened.
    if (next.every(function (card) { return card.comingSoon; })) {
      var available = rest.find(function (card) { return !card.comingSoon; });
      if (available) {
        var href = available.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        html += '<a class="more-projects-next" href="' + href + '">' +
          'Следующий доступный проект <span aria-hidden="true">→</span></a>';
      }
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
