// Primeiros passos: "Assistido" ticks (saved in this browser only) and the video search.
(function () {
  var KEY = 'boca-primeiros-passos:assistidos';

  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }
  function save(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch (e) {}
  }
  function isSeen(id) {
    return load().indexOf(id) >= 0;
  }
  function setSeen(id, on) {
    var list = load().filter(function (x) {
      return x !== id;
    });
    if (on) list.push(id);
    save(list);
  }

  // cards
  function paintCards() {
    var seen = load();
    document.querySelectorAll('.card[data-id]').forEach(function (card) {
      var label = card.querySelector('[data-seen-label]');
      if (label) label.hidden = seen.indexOf(card.getAttribute('data-id')) < 0;
    });
    var prog = document.querySelector('[data-progress]');
    if (prog) {
      var ids = Array.prototype.map.call(document.querySelectorAll('#comece .card[data-id]:not(.is-soon)'), function (c) {
        return c.getAttribute('data-id');
      });
      if (ids.length) {
        var done = ids.filter(function (id) {
          return seen.indexOf(id) >= 0;
        }).length;
        prog.hidden = false;
        prog.querySelector('.progress-text').textContent =
          done === ids.length && ids.length > 1
            ? 'Você já assistiu todos os ' + ids.length + ' vídeos prontos. Muito bem!'
            : 'Você assistiu ' + done + ' de ' + ids.length + (ids.length === 1 ? ' vídeo pronto' : ' vídeos prontos');
        prog.querySelector('.bar span').style.width = Math.round((done / ids.length) * 100) + '%';
      }
    }
  }

  // video page
  var page = document.querySelector('[data-video]');
  if (page) {
    var id = page.getAttribute('data-video');
    var btn = page.querySelector('[data-toggle-seen]');
    var video = page.querySelector('video');
    var paint = function () {
      var on = isSeen(id);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.querySelector('span').textContent = on ? 'Assistido' : 'Marcar como assistido';
    };
    btn.addEventListener('click', function () {
      setSeen(id, !isSeen(id));
      paint();
    });
    if (video) {
      var mark = function () {
        if (!isSeen(id)) {
          setSeen(id, true);
          paint();
        }
      };
      video.addEventListener('ended', mark);
      video.addEventListener('timeupdate', function () {
        if (video.duration && video.currentTime / video.duration > 0.9) mark();
      });
    }
    paint();
  }

  // search (live on the home page; other pages submit to it)
  var input = document.querySelector('input[data-live]');
  var norm = function (s) {
    return s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  };
  if (input) {
    var status = document.getElementById('resultado');
    var hideOnSearch = document.querySelectorAll('[data-hide-on-search]');
    var modules = document.querySelectorAll('[data-module]');
    var run = function () {
      var q = norm(input.value);
      var words = q ? q.split(' ') : [];
      var found = 0;
      modules.forEach(function (m) {
        var any = false;
        m.querySelectorAll('.card[data-busca]').forEach(function (c) {
          var text = c.getAttribute('data-busca');
          var ok = words.every(function (w) {
            return text.indexOf(w) >= 0;
          });
          c.parentElement.hidden = !ok;
          if (ok) {
            any = true;
            found++;
          }
        });
        m.hidden = !any;
      });
      hideOnSearch.forEach(function (el) {
        el.hidden = !!q;
      });
      if (q) {
        status.hidden = false;
        status.textContent =
          found === 0
            ? 'Nenhum vídeo encontrado para “' + input.value.trim() + '”. Tente outra palavra, como foto, produto ou publicar.'
            : found + (found === 1 ? ' vídeo encontrado' : ' vídeos encontrados') + ' para “' + input.value.trim() + '”.';
      } else {
        status.hidden = true;
        status.textContent = '';
      }
    };
    var params = new URLSearchParams(location.search);
    if (params.get('q')) input.value = params.get('q');
    input.addEventListener('input', run);
    input.form.addEventListener('submit', function (e) {
      e.preventDefault();
      run();
      var first = document.querySelector('[data-module]:not([hidden]) .card');
      if (first && input.value.trim()) first.scrollIntoView({ block: 'center' });
    });
    if (input.value) run();
  }

  paintCards();
  window.addEventListener('pageshow', paintCards);
})();
