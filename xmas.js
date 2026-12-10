/* BLACKSHOUT: decoración navideña 2026.
 * Módulo independiente. Para sacarlo: borrar de index.html la línea <link href="xmas.css">
 * y la línea <script src="xmas.js">. No toca la estructura, el logo 3D, el carrito ni el checkout.
 *
 * Qué hace:
 *  - Nieve en un canvas propio (pointer-events: none): sobre la bienvenida con el logo 3D y sobre la portada.
 *  - Guirnaldas de pino con luces cálidas: arriba de la portada y sobre el pie de página.
 *  - Esferas plateadas y bordó, moño bordó, cristal de nieve y destellos sutiles.
 */
(function (W, D) {
  'use strict';

  /* ============ CONFIGURACIÓN ============ */
  var HASTA = '2027-01-08';          // desde esta fecha la decoración se apaga sola (AAAA-MM-DD)
  var DESDE = '2026-12-01';
  var FORZAR = /[?&]xmas=1\b/.test(W.location.search);   // ?xmas=1 la muestra fuera de fecha

  var hoy = new Date().toISOString().slice(0, 10);
  if (!FORZAR && (hoy < DESDE || hoy >= HASTA)) return;

  var root = D.documentElement;
  var REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var CHICO = !!(W.matchMedia && W.matchMedia('(max-width: 700px), (pointer: coarse)').matches);

  /* ============ GUIRNALDA (SVG generado, se repite en horizontal) ============ */
  var TW = 480, TH = 84;             // tamaño de la tira que se repite (dos tramos de 240)
  var SW = 240;

  function rng(seed) {               // aleatorio fijo: la guirnalda se ve igual en cada carga
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function f(n) { return Math.round(n * 10) / 10; }
  function swag(x0, t) {             // punto de la curva del tramo que empieza en x0
    var u = 1 - t, p1x = x0 + SW / 2, p1y = 62;
    return {
      x: u * u * x0 + 2 * u * t * p1x + t * t * (x0 + SW),
      y: u * u * 6 + 2 * u * t * p1y + t * t * 6,
      dx: 2 * u * (p1x - x0) + 2 * t * (x0 + SW - p1x),
      dy: 2 * u * (p1y - 6) + 2 * t * (6 - p1y)
    };
  }
  function uri(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  function svgWrap(inner) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + TW + '" height="' + TH + '" viewBox="0 0 ' + TW + ' ' + TH + '">' + inner + '</svg>';
  }

  function tilePino() {
    var r = rng(2026), greens = ['#0c2218', '#12301f', '#183d29', '#1f4a33'];
    var paths = ['', '', '', ''];
    function add(c, x1, y1, x2, y2) { paths[c] += 'M' + f(x1) + ' ' + f(y1) + 'L' + f(x2) + ' ' + f(y2); }

    function sprig(x, y, ang, len) {
      var x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      add(0, x, y, x2, y2);
      for (var k = 1; k <= 5; k++) {
        var bx = x + (x2 - x) * k / 5.5, by = y + (y2 - y) * k / 5.5, nl = 5 + r() * 4 - k * .3;
        for (var s = -1; s <= 1; s += 2) {
          var a = ang + s * (.7 + r() * .35);
          add(1 + ((r() * 3) | 0), bx, by, bx + Math.cos(a) * nl, by + Math.sin(a) * nl);
        }
      }
      add(2, x2, y2, x2 + Math.cos(ang) * 4, y2 + Math.sin(ang) * 4);
    }
    for (var base = 0; base < TW; base += SW) {
      for (var i = 0; i <= 20; i++) {
        var t = i / 20, p = swag(base, t), L = Math.hypot(p.dx, p.dy);
        var nx = -p.dy / L, ny = p.dx / L;                    // normal (apunta hacia abajo)
        if (ny < 0) { nx = -nx; ny = -ny; }
        var down = Math.atan2(ny, nx);
        var copies = [0];
        if (p.x < 30) copies.push(TW); if (p.x > TW - 30) copies.push(-TW);   // para que la tira empalme sin costura
        for (var c = 0; c < copies.length; c++) {
          var ox = copies[c];
          sprig(p.x + ox, p.y, down + (r() - .5) * .9, 15 + r() * 8);
          sprig(p.x + ox, p.y, down + Math.PI + (r() - .5) * 1.1 + .35 * (r() - .5), 8 + r() * 6);
        }
      }
    }
    var out = '';
    for (var b = 0; b < TW; b += SW) {                       // cable de base
      out += '<path d="M' + b + ' 6Q' + (b + SW / 2) + ' 62 ' + (b + SW) + ' 6" fill="none" stroke="#0a1b12" stroke-width="4.5" stroke-linecap="round"/>';
    }
    for (var g = 0; g < 4; g++) {
      out += '<path d="' + paths[g] + '" fill="none" stroke="' + greens[g] + '" stroke-width="' + (g ? 1.15 : 1.7) + '" stroke-linecap="round"/>';
    }

    var defs = '<defs>' +
      '<radialGradient id="pl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c4c7ce"/><stop offset="1" stop-color="#5f626b"/></radialGradient>' +
      '<radialGradient id="bo" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#a23247"/><stop offset=".5" stop-color="#5e1121"/><stop offset="1" stop-color="#25040c"/></radialGradient></defs>';

    function bauble(cx, cy, grad) {                           // esfera colgante
      return '<path d="M' + cx + ' ' + (cy - 20) + 'V' + (cy - 7) + '" stroke="#8d8f96" stroke-width=".8" fill="none"/>' +
        '<rect x="' + (cx - 2.2) + '" y="' + (cy - 10) + '" width="4.4" height="3.6" rx=".8" fill="#9b9ea6"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="7.2" fill="url(#' + grad + ')"/>' +
        '<ellipse cx="' + (cx - 2.4) + '" cy="' + (cy - 2.6) + '" rx="1.9" ry="1.2" fill="#fff" opacity=".75" transform="rotate(-30 ' + (cx - 2.4) + ' ' + (cy - 2.6) + ')"/>';
    }
    function bow(cx, cy) {                                    // moño bordó
      return '<path d="M' + cx + ' ' + cy + 'C' + (cx - 14) + ' ' + (cy - 9) + ' ' + (cx - 16) + ' ' + (cy + 5) + ' ' + cx + ' ' + cy + 'Z" fill="#6b1527"/>' +
        '<path d="M' + cx + ' ' + cy + 'C' + (cx + 14) + ' ' + (cy - 9) + ' ' + (cx + 16) + ' ' + (cy + 5) + ' ' + cx + ' ' + cy + 'Z" fill="#6b1527"/>' +
        '<path d="M' + cx + ' ' + cy + 'L' + (cx - 5) + ' ' + (cy + 13) + 'L' + (cx - 1) + ' ' + (cy + 10) + 'Z M' + cx + ' ' + cy + 'L' + (cx + 5) + ' ' + (cy + 13) + 'L' + (cx + 1) + ' ' + (cy + 10) + 'Z" fill="#4a0e1c"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="2.6" fill="#8a2236"/>';
    }
    function crystal(cx, cy) {                                // cristal de nieve colgante
      var s = '<path d="M' + cx + ' ' + (cy - 16) + 'V' + (cy - 6) + '" stroke="#b9bcc4" stroke-width=".7" fill="none"/><g stroke="#eef0f4" stroke-width="1" stroke-linecap="round" opacity=".9">';
      for (var k = 0; k < 3; k++) {
        var a = k * Math.PI / 3, dx = Math.cos(a) * 6, dy = Math.sin(a) * 6;
        s += '<path d="M' + f(cx - dx) + ' ' + f(cy - dy) + 'L' + f(cx + dx) + ' ' + f(cy + dy) + '"/>';
        var bx = Math.cos(a) * 3.4, by = Math.sin(a) * 3.4, tx = -Math.sin(a) * 1.8, ty = Math.cos(a) * 1.8;
        s += '<path d="M' + f(cx + bx - tx) + ' ' + f(cy + by - ty) + 'L' + f(cx + bx + tx) + ' ' + f(cy + by + ty) +
             'M' + f(cx - bx - tx) + ' ' + f(cy - by - ty) + 'L' + f(cx - bx + tx) + ' ' + f(cy - by + ty) + '"/>';
      }
      return s + '</g>';
    }

    var a = swag(0, .5), b = swag(SW, .5), c = swag(0, .8);
    out += bauble(f(a.x), f(a.y + 17), 'pl');
    out += bauble(f(b.x), f(b.y + 17), 'bo');
    out += crystal(f(c.x), f(c.y + 21));
    out += bow(0, 7) + bow(SW, 7) + bow(TW, 7);
    return svgWrap(defs + out);
  }

  function tileLuces(par) {                                   // par = 0 o 1: dos juegos que titilan alternados
    var out = '<defs><radialGradient id="gl"><stop offset="0" stop-color="#ffc878" stop-opacity=".7"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient></defs>';
    var n = 0;
    for (var base = 0; base < TW; base += SW) {
      for (var i = 0; i < 7; i++, n++) {
        if (n % 2 !== par) continue;
        var p = swag(base, (i + .5) / 7), x = f(p.x), y = f(p.y + 4);
        out += '<circle cx="' + x + '" cy="' + y + '" r="8" fill="url(#gl)"/><circle cx="' + x + '" cy="' + y + '" r="2" fill="#ffe6b8"/>';
      }
    }
    return svgWrap(out);
  }

  function tileHilo() {                                       // hilo corto de luces para debajo del header
    var out = '<defs><radialGradient id="gh"><stop offset="0" stop-color="#ffc878" stop-opacity=".65"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="M0 3Q60 24 120 3" fill="none" stroke="#1c1c1e" stroke-width="1.6"/>';
    [.17, .5, .83].forEach(function (t) {
      var u = 1 - t, x = f(2 * u * t * 60 + t * t * 120), y = f(u * u * 3 + 2 * u * t * 24 + t * t * 3);
      out += '<circle cx="' + x + '" cy="' + (y + 5) + '" r="7" fill="url(#gh)"/><path d="M' + x + ' ' + y + 'V' + (y + 2.5) + '" stroke="#1c1c1e" stroke-width="1.2"/><ellipse cx="' + x + '" cy="' + (y + 5) + '" rx="1.9" ry="2.6" fill="#ffe6b8"/>';
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="30" viewBox="0 0 120 30">' + out + '</svg>';
  }

  var tiles = { pino: uri(tilePino()), a: uri(tileLuces(0)), b: uri(tileLuces(1)), hilo: uri(tileHilo()) };
  root.style.setProperty('--xm-hilo', tiles.hilo);
  root.style.setProperty('--xm-pino', tiles.pino);
  root.style.setProperty('--xm-luz-a', tiles.a);
  root.style.setProperty('--xm-luz-b', tiles.b);
  root.classList.add('xm-on');

  function ready(fn) { if (D.body) fn(); else D.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    var garland = D.createElement('div');
    garland.className = 'xm-garland';
    garland.setAttribute('aria-hidden', 'true');
    garland.innerHTML = '<i class="xm-g xm-g--pino"></i><i class="xm-g xm-g--a"></i><i class="xm-g xm-g--b"></i>';
    D.body.appendChild(garland);

    /* en la home la guirnalda cuelga justo debajo del header (que tiene alto variable) */
    var hdr = D.getElementById('header');
    function fijarTop() { if (hdr) root.style.setProperty('--xm-top', hdr.offsetHeight + 'px'); }
    fijarTop();
    W.addEventListener('resize', fijarTop, { passive: true });
    W.addEventListener('load', fijarTop);
    if (hdr && W.ResizeObserver) new ResizeObserver(fijarTop).observe(hdr);

    /* ============ CRONÓMETRO A NAVIDAD (arriba de todo, dentro del header) ============ */
    (function () {
      if (!hdr || D.getElementById('xm-count')) return;
      var anio = new Date().getFullYear();
      var meta = Date.parse(anio + '-12-25T00:00:00-03:00');   // hora de Argentina
      var el = D.createElement('div');
      el.id = 'xm-count'; el.className = 'xm-count';
      el.setAttribute('role', 'timer');
      el.setAttribute('aria-label', 'Cuenta regresiva para Navidad');
      el.innerHTML =
        '<span class="xm-count__lbl"><i>✦ Ofertas y regalos ✦</i><b>Faltan para Navidad</b></span>' +
        '<span class="xm-count__cells">' +
          '<span class="xm-count__c"><b data-u="d">00</b><small>días</small></span><em>:</em>' +
          '<span class="xm-count__c"><b data-u="h">00</b><small>horas</small></span><em>:</em>' +
          '<span class="xm-count__c"><b data-u="m">00</b><small>min</small></span><em>:</em>' +
          '<span class="xm-count__c xm-count__c--s"><b data-u="s">00</b><small>seg</small></span>' +
        '</span>' +
        '<span class="xm-count__done">¡Feliz Navidad de parte de BLACKSHOUT!</span>';
      hdr.insertBefore(el, hdr.firstChild);
      var q = {};
      ['d', 'h', 'm', 's'].forEach(function (u) { q[u] = el.querySelector('[data-u="' + u + '"]'); });
      function p(n) { return n < 10 ? '0' + n : String(n); }
      var timer = 0;
      function tick() {
        var ms = meta - Date.now();
        if (isNaN(ms) || ms <= 0) { el.classList.add('is-done'); if (timer) clearInterval(timer); return; }
        var s = Math.floor(ms / 1000);
        q.d.textContent = p(Math.floor(s / 86400));
        q.h.textContent = p(Math.floor(s % 86400 / 3600));
        q.m.textContent = p(Math.floor(s % 3600 / 60));
        q.s.textContent = p(s % 60);
      }
      tick(); timer = setInterval(tick, 250);
    })();

    /* ============ GUIRNALDAS EN LAS ESQUINAS DE LAS FOTOS ============ */
    (function () {
      function corner(mirror) {
        var g =
          '<path d="M0 6Q70 40 140 8" fill="none" stroke="#0f3a20" stroke-width="10" stroke-linecap="round"/>' +
          '<path d="M0 6Q70 40 140 8" fill="none" stroke="#2a8a47" stroke-width="7" stroke-linecap="round" stroke-dasharray="1.6 2.6"/>' +
          '<path d="M0 5Q70 38 140 6" fill="none" stroke="#6fcf8a" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/>' +
          '<path d="M5-2Q34 56 6 112" fill="none" stroke="#0f3a20" stroke-width="10" stroke-linecap="round"/>' +
          '<path d="M5-2Q34 56 6 112" fill="none" stroke="#2a8a47" stroke-width="7" stroke-linecap="round" stroke-dasharray="1.6 2.6"/>' +
          '<path d="M4-2Q32 56 5 112" fill="none" stroke="#6fcf8a" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/>' +
          '<circle cx="35" cy="19" r="8" fill="#ffd24a" fill-opacity=".28"/><circle cx="35" cy="19" r="3.4" fill="#ffd24a"/>' +
          '<circle cx="70" cy="23.5" r="5.2" fill="#d8232a"/><circle cx="68.4" cy="21.8" r="1.4" fill="#fff" fill-opacity=".8"/>' +
          '<circle cx="105" cy="20" r="8" fill="#ffd24a" fill-opacity=".28"/><circle cx="105" cy="20" r="3.4" fill="#ffd24a"/>' +
          '<circle cx="16" cy="27" r="5.2" fill="#d8232a"/><circle cx="14.4" cy="25.4" r="1.4" fill="#fff" fill-opacity=".8"/>' +
          '<circle cx="20" cy="55.5" r="8" fill="#ffd24a" fill-opacity=".28"/><circle cx="20" cy="55.5" r="3.4" fill="#ffd24a"/>' +
          '<circle cx="16.4" cy="84" r="5.2" fill="#e8b830"/><circle cx="14.8" cy="82.4" r="1.4" fill="#fff" fill-opacity=".8"/>' +
          '<circle cx="52" cy="22" r="2.2" fill="#d8232a"/><circle cx="55" cy="21" r="2.2" fill="#d8232a"/><circle cx="87" cy="23" r="2.2" fill="#d8232a"/><circle cx="18" cy="70" r="2.2" fill="#d8232a"/>' +
          '<path d="M9 12C-2 2-2 24 9 12Z" fill="#c4161c"/><path d="M9 12C20 2 20 24 9 12Z" fill="#e0262d"/><circle cx="9" cy="12" r="3.2" fill="#8f0f14"/>';
        if (mirror) g = '<g transform="translate(140 0) scale(-1 1)">' + g + '</g>';
        return uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 112">' + g + '</svg>');
      }
      root.style.setProperty('--xm-corner-l', corner(false));
      root.style.setProperty('--xm-corner-r', corner(true));

      var SEL = '.card__media, .pdp__shot, .coll';
      function poner() {
        var list = D.querySelectorAll(SEL);
        for (var i = 0; i < list.length; i++) {
          var n = list[i];
          if (n.querySelector(':scope > .xm-corner')) continue;
          var c = D.createElement('i');
          c.className = 'xm-corner'; c.setAttribute('aria-hidden', 'true');
          n.appendChild(c);
        }
      }
      var pend2 = 0;
      poner();
      if (W.MutationObserver) new MutationObserver(function () { if (!pend2) pend2 = W.requestAnimationFrame(function () { pend2 = 0; poner(); }); }).observe(D.body, { childList: true, subtree: true });
    })();

    /* ============ CINTA "SE VIENE LA NAVIDAD" (debajo de la portada, solo home) ============ */
    function mensajes() {
      var n = new Date(), y = n.getFullYear();
      var dias = Math.ceil((new Date(y, 11, 25) - new Date(y, n.getMonth(), n.getDate())) / 864e5);
      var head = dias > 1 ? 'Faltan ' + dias + ' días para Navidad' : dias === 1 ? 'Mañana es Navidad' : dias === 0 ? 'Feliz Navidad' : 'Felices fiestas';
      return [['Felices fiestas', 0], [head, 1], ['Esta Navidad regalá BLACKSHOUT', 0], ['Premium streetwear', 0]];
    }
    function bandHtml() {
      var g = '<div class="xm-band__group">' + mensajes().map(function (m) {
        return '<span' + (m[1] ? ' class="xm-hot"' : '') + '>' + m[0] + '</span><span class="xm-dot">✻</span>';
      }).join('') + '</div>';
      return '<div class="xm-band__track">' + g + g + g + g + '</div>';
    }
    var app = D.getElementById('app'), pend = 0;
    function poner() {
      pend = 0;
      var hero = app && app.querySelector('.hero');
      if (!hero || app.querySelector('.xm-band')) return;
      var b = D.createElement('div');
      b.className = 'xm-band'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = bandHtml();
      hero.insertAdjacentElement('afterend', b);
    }
    if (app) {
      poner();
      if (W.MutationObserver) new MutationObserver(function () { if (!pend) pend = W.requestAnimationFrame(poner); }).observe(app, { childList: true, subtree: true });
    }

    if (REDUCE) return;                                       // sin nieve ni destellos si el usuario pidió menos movimiento

    /* ============ NIEVE + DESTELLOS (un solo canvas) ============ */
    var cv = D.createElement('canvas');
    cv.className = 'xm-snow';
    cv.setAttribute('aria-hidden', 'true');
    D.body.appendChild(cv);
    var ctx = cv.getContext('2d');
    if (!ctx) return;

    var dpr = Math.min(W.devicePixelRatio || 1, CHICO ? 1.5 : 2);
    var w = 0, h = 0, flakes = [], sparks = [], sprites = null;
    var running = false, last = 0, raf = 0;

    function mkSprite(radius, soft, alpha) {                  // copo pre-dibujado: dibujarlo cuesta casi nada
      var s = Math.ceil(radius * 2 * dpr) + 4, c = D.createElement('canvas');
      c.width = c.height = s;
      var x = c.getContext('2d'), m = s / 2;
      var g = x.createRadialGradient(m, m, 0, m, m, radius * dpr);
      g.addColorStop(0, 'rgba(255,255,255,' + alpha + ')');
      g.addColorStop(soft, 'rgba(255,255,255,' + alpha * .85 + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(m, m, radius * dpr, 0, 6.2832); x.fill();
      return { c: c, s: s / dpr };
    }
    function buildSprites() {
      sprites = [mkSprite(2.2, .55, 1), mkSprite(3.6, .4, .9), mkSprite(9, .05, .5)];   // chico nítido, mediano, grande desenfocado
    }

    function newFlake(top) {
      var q = Math.random(), kind = q < .56 ? 0 : q < .86 ? 1 : 2;
      var sp = [[16, 34], [34, 56], [58, 92]][kind];
      return {
        k: kind, x: Math.random() * w, y: top ? -20 - Math.random() * 60 : Math.random() * h,
        v: sp[0] + Math.random() * (sp[1] - sp[0]),
        a: .45 + Math.random() * .5, ph: Math.random() * 6.28, fr: .35 + Math.random() * .6, am: 8 + Math.random() * 18,
        sc: .8 + Math.random() * .5
      };
    }
    function newSpark() {
      return { x: w * (.05 + Math.random() * .9), y: h * (.05 + Math.random() * .85), t: -Math.random() * 6, d: 3.2 + Math.random() * 2.4, r: 4 + Math.random() * 5 };
    }
    function populate() {
      var n = Math.round(Math.min(CHICO ? 46 : 110, Math.max(24, (w * h) / (CHICO ? 9000 : 15000))));
      flakes.length = 0; sparks.length = 0;
      for (var i = 0; i < n; i++) flakes.push(newFlake(false));
      for (var j = 0; j < (CHICO ? 3 : 6); j++) sparks.push(newSpark());
    }
    function size() {
      var nw = W.innerWidth, nh = W.innerHeight;
      if (nw === w && Math.abs(nh - h) < 140 && sprites) return;   // en celular la barra del navegador cambia el alto: no reiniciar por eso
      var first = !w;
      w = nw; h = nh;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      if (!sprites) buildSprites();
      if (first || flakes.length === 0) populate();
    }

    var BASE = .42;                                            // nieve de fondo en el resto de la web: más rala y suave
    var hero = 1;                                              // 1 = portada completa, 0 = ya bajó
    function visibleState() {
      if (root.classList.contains('bsi-on')) { hero = 1; return 1; }   // bienvenida con el logo 3D
      var y = W.pageYOffset || 0;
      hero = root.classList.contains('is-home') ? Math.max(0, Math.min(1, 1 - (y - h * .3) / (h * .55))) : 0;
      return BASE + (1 - BASE) * hero;
    }

    function spark(s, al) {
      ctx.globalAlpha = al * .8; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x - s.r, s.y); ctx.lineTo(s.x + s.r, s.y);
      ctx.moveTo(s.x, s.y - s.r); ctx.lineTo(s.x, s.y + s.r);
      ctx.stroke();
      ctx.globalAlpha = al * .35;
      var q = s.r * .45;
      ctx.beginPath();
      ctx.moveTo(s.x - q, s.y - q); ctx.lineTo(s.x + q, s.y + q);
      ctx.moveTo(s.x + q, s.y - q); ctx.lineTo(s.x - q, s.y + q);
      ctx.stroke();
    }

    function frame(now) {
      raf = 0;
      var op = visibleState();
      cv.style.opacity = op;
      if (op <= 0.01 || D.hidden) { running = false; ctx.clearRect(0, 0, cv.width, cv.height); return; }
      var dt = Math.min((now - last) / 1000 || 0.016, 0.05); last = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      var t = now / 1000, wind = Math.sin(t * .15) * 10;        // viento suave y lento
      for (var i = 0; i < flakes.length; i++) {
        var p = flakes[i], sp = sprites[p.k];
        p.y += p.v * dt;
        p.x += (Math.sin(t * p.fr + p.ph) * p.am * .6 + wind * (p.k + 1) * .35) * dt;
        if (p.y > h + 20) { flakes[i] = p = newFlake(true); sp = sprites[p.k]; }
        if (p.x < -20) p.x = w + 10; else if (p.x > w + 20) p.x = -10;
        ctx.globalAlpha = (i & 1) ? p.a * hero : p.a;          // fuera de la portada se dibuja solo la mitad de los copos
        var s = sp.s * p.sc;
        ctx.drawImage(sp.c, p.x - s / 2, p.y - s / 2, s, s);
      }
      for (var j = 0; j < sparks.length; j++) {
        var k = sparks[j]; k.t += dt;
        if (k.t < 0) continue;
        if (k.t > k.d) { sparks[j] = newSpark(); continue; }
        var ph = Math.sin(Math.PI * k.t / k.d);
        spark(k, ph * ph);
      }
      ctx.globalAlpha = 1;
      raf = W.requestAnimationFrame(frame);
    }
    function kick() {
      if (running || D.hidden) return;
      if (visibleState() <= 0.01) { cv.style.opacity = 0; return; }
      running = true; last = performance.now();
      if (!raf) raf = W.requestAnimationFrame(frame);
    }

    size(); kick();
    var rz = 0;
    W.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { size(); kick(); }, 150); }, { passive: true });
    W.addEventListener('scroll', kick, { passive: true });
    W.addEventListener('hashchange', function () { setTimeout(kick, 60); });
    D.addEventListener('visibilitychange', function () { if (!D.hidden) kick(); });
    if (W.MutationObserver) new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['class'] });
  });
})(window, document);
