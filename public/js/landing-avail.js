/* Compteur de villas disponibles sur les cartes des pages « acheter une villa à Koh Samui ».
   Lit les plans de lots publics dans Sanity (les mêmes que le plan interactif) et remplit
   chaque <div class="lavail" data-prog="slug">. Si la lecture échoue, les cartes restent
   sans compteur : les prix et textes écrits dans la page ne changent pas. */
(function () {
  var nodes = document.querySelectorAll('.lavail[data-prog]');
  if (!nodes.length) return;
  var en = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var URL = 'https://x3jcttot.apicdn.sanity.io/v2024-01-01/data/query/production?query=' +
    encodeURIComponent('*[_type=="lotPlan"]{programmeSlug,"s":lots[].status}');

  function label(a, r, t) {
    var out;
    if (en) {
      out = a === 0 ? 'Sold out' : a === 1 ? 'Last villa available' : a + ' of ' + t + ' villas available';
      if (r > 0 && a > 0) out += ' · ' + r + ' reserved';
    } else {
      out = a === 0 ? 'Complet' : a === 1 ? 'Dernière villa disponible' : a + ' villas disponibles sur ' + t;
      if (r > 0 && a > 0) out += ' · ' + r + (r > 1 ? ' réservées' : ' réservée');
    }
    return out;
  }

  fetch(URL).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (j) {
    var by = {};
    (j.result || []).forEach(function (p) {
      var s = p.s || [];
      by[p.programmeSlug] = {
        t: s.length,
        a: s.filter(function (x) { return (x || 'available') === 'available'; }).length,
        r: s.filter(function (x) { return x === 'reserved'; }).length
      };
    });
    nodes.forEach(function (n) {
      var d = by[n.getAttribute('data-prog')];
      if (!d || !d.t) return;
      n.textContent = label(d.a, d.r, d.t);
      n.className = 'lavail ' + (d.a === 0 ? 'out' : d.a === 1 ? 'last' : 'ok');
    });
  }).catch(function () {});
})();
