/* BLACKSHOUT: sistema de inspección 3D.
 * Módulo independiente: para sacarlo, borrar <script src="visor3d.js"> de index.html.
 * No modifica fotos, carrito, checkout ni WhatsApp.
 */
(function (W, D) {
  'use strict';
  var BS = W.BS;
  if (!BS || !BS.catalog) return;

  /* ============ MODELOS: lo único que tenés que editar ============
   * Clave = sku de la variante (el mismo de BS.products). Un archivo .glb por color.
   *   'bs-logued': 'modelos/bs-logued.glb',
   * Si un detalle queda mal encuadrado, se corrige por modelo:
   *   'bs-logued': { src: 'modelos/bs-logued.glb',
   *                  vistas: { estampa: { orbit: '0deg 90deg', punto: [0, 0.2, 0.5], zoom: 0.4 } } },
   * punto = [x, y, z] relativo al tamaño de la prenda (0 = centro, 0.5 = borde).
   */
  var MODELOS = {
    'bs-logued': 'modelos/bs-logued.glb'
  };

  /* false = el botón aparece solo en las prendas que ya tienen modelo. */
  var MOSTRAR_SIN_MODELO = true;

  /* model-viewer (Google, basado en Three.js). Se descarga recién al abrir un modelo. */
  var LIB = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';

  var VISTAS = [
    ['frente',  'Frente',     '0deg 90deg',    [0, 0, 0],        1],
    ['espalda', 'Espalda',    '180deg 90deg',  [0, 0, 0],        1],
    ['izq',     'Lateral izq.', '-90deg 90deg', [0, 0, 0],       1],
    ['der',     'Lateral der.', '90deg 90deg', [0, 0, 0],        1],
    ['cuello',  'Cuello',     '0deg 70deg',    [0, .42, .2],     .4],
    ['manga',   'Manga',      '35deg 85deg',   [.38, .18, 0],    .45],
    ['costura', 'Dobladillo',    '20deg 90deg',   [.15, -.45, .3],  .35],
    ['estampa', 'Estampa',    '0deg 90deg',    [0, .15, .5],     .5],
    ['estampa2', 'Estampa espalda', '180deg 85deg', [0, .28, -.5],  .35],
    ['textura', 'Textura',    '15deg 85deg',   [-.15, -.15, .5], .22]
  ];

  var css =
    '.bks3d-btn{position:relative;display:flex;width:100%;min-height:46px;margin-top:8px;align-items:center;justify-content:center;overflow:hidden;background:#000;color:#fff;border:1px solid rgba(255,255,255,.22);font:500 11px/1 var(--font-mono);letter-spacing:.22em;text-transform:uppercase;cursor:pointer;touch-action:manipulation;transition:border-color .45s var(--ease-out),letter-spacing .45s var(--ease-out),transform .2s}' +
    '.bks3d-btn::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:#fff;transform:scaleX(0);transform-origin:left;transition:transform .55s var(--ease-out)}' +
    '.bks3d-btn:hover,.bks3d-btn:focus-visible{border-color:rgba(255,255,255,.7);letter-spacing:.27em}' +
    '.bks3d-btn:hover::after,.bks3d-btn:focus-visible::after,.bks3d-btn:active::after{transform:none}' +
    '.bks3d-btn:active{transform:scale(.985)}' +
    '.bks3d{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;color:#f1f0ec;background:radial-gradient(ellipse at 50% 42%,#55555a 0,#2a2a2d 48%,#0b0b0c 100%);overflow:hidden}' +
    '.bks3d[open]{display:flex;flex-direction:column;animation:bks3d-in .45s var(--ease-out)}' +
    '@keyframes bks3d-in{from{opacity:0}}' +
    '.bks3d__head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding:calc(14px + env(safe-area-inset-top,0px)) 16px 10px}' +
    '.bks3d__name{font:900 italic 18px/1.1 var(--font-display);text-transform:uppercase}' +
    '.bks3d__meta{margin-top:5px;font:500 10px/1.4 var(--font-mono);letter-spacing:.16em;text-transform:uppercase;color:#a6a6ab}' +
    '.bks3d button{font:500 10.5px/1 var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:#f1f0ec;background:rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.2);min-height:44px;min-width:44px;flex-shrink:0;padding:0 14px;cursor:pointer;white-space:nowrap;transition:border-color .3s,background .3s,color .3s}' +
    '.bks3d button:hover{border-color:#fff}' +
    '.bks3d button[aria-pressed="true"]{background:#f1f0ec;color:#070707}' +
    '.bks3d__stage{position:relative;flex:1;min-height:0}' +
    '.bks3d model-viewer{width:100%;height:100%;background:transparent;--poster-color:transparent;--progress-bar-color:#f1f0ec;--progress-bar-height:1px}' +
    '.bks3d__msg{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;pointer-events:none;font:500 11px/1.7 var(--font-mono);letter-spacing:.18em;text-transform:uppercase;color:#c4c4c8}' +
    '.bks3d__msg b{font:900 italic clamp(1.6rem,7vw,3rem)/1 var(--font-display);letter-spacing:0;color:#f1f0ec}' +
    '.bks3d__msg:empty,.bks3d [hidden]{display:none}' +
    '.bks3d__photo{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:8px 16px}' +
    '.bks3d__photo.is-loading{opacity:.35}' +
    '.bks3d__stage.is-photo .bks3d__msg{justify-content:flex-end;pointer-events:none;text-shadow:0 1px 3px #000;color:#fff}' +
    '.bks3d__head>.bks3d__actions{display:flex;gap:6px}' +
    '.bks3d__zoom{position:absolute;right:12px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px}' +
    '.bks3d__foot{display:flex;flex-direction:column;gap:8px;padding:8px 0 calc(12px + env(safe-area-inset-bottom,0px))}' +
    '.bks3d__row{display:flex;gap:6px;overflow-x:auto;padding:2px 16px;scrollbar-width:none}' +
    '.bks3d__row>:first-child{margin-left:auto}.bks3d__row>:last-child{margin-right:auto}' +
    '.bks3d__hint{text-align:center;padding:0 16px;font:500 9.5px/1.5 var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:#8d8d92}' +
    '@media(max-width:640px){.bks3d-btn{font-size:9.5px;letter-spacing:.1em}.bks3d-btn:hover,.bks3d-btn:focus-visible{letter-spacing:.13em}}' +
    '@media(prefers-reduced-motion:reduce){.bks3d[open]{animation:none}.bks3d-btn{transition:none}}';

  var style = D.createElement('style');
  style.textContent = css;
  D.head.appendChild(style);

  var dlg = D.createElement('dialog');
  dlg.className = 'bks3d';
  dlg.setAttribute('aria-labelledby', 'bks3d-name');
  dlg.innerHTML =
    '<div class="bks3d__head"><div><p class="bks3d__name" id="bks3d-name"></p><p class="bks3d__meta"></p></div>' +
      '<div class="bks3d__actions"><button type="button" data-k="full" aria-label="Pantalla completa">Pantalla completa</button><button type="button" data-k="close">Cerrar</button></div></div>' +
    '<div class="bks3d__stage"><div class="bks3d__view"></div><div class="bks3d__msg" role="status"></div>' +
      '<div class="bks3d__zoom"><button type="button" data-k="in" aria-label="Acercar">+</button><button type="button" data-k="out" aria-label="Alejar">&minus;</button></div></div>' +
    '<div class="bks3d__foot"><div class="bks3d__row bks3d__colors" role="group" aria-label="Color"></div>' +
      '<div class="bks3d__row bks3d__views" role="group" aria-label="Vistas"></div>' +
      '<div class="bks3d__row bks3d__photos" role="group" aria-label="Fotos"></div>' +
      '<div class="bks3d__row bks3d__reset"><button type="button" data-k="anim">Pausar movimiento</button><button type="button" data-k="reset">Restablecer</button></div>' +
      '<p class="bks3d__hint">Arrastrá para girar · Pellizcá o usá la rueda para zoom · Dos dedos o botón derecho para mover</p></div>';
  D.body.appendChild(dlg);

  function q(s) { return dlg.querySelector(s); }
  var box = q('.bks3d__view'), msg = q('.bks3d__msg');
  box.style.cssText = 'position:absolute;inset:0';

  var product = null, viewer = null, ticket = 0, lib = null, opener = null;

  function entry(sku) {
    var m = MODELOS[sku];
    return !m ? null : typeof m === 'string' ? { src: m } : m;
  }

  function loadLib() {
    if (W.customElements.get('model-viewer')) return Promise.resolve();
    if (lib) return lib;
    lib = new Promise(function (ok, fail) {
      var s = D.createElement('script');
      s.type = 'module'; s.src = LIB;
      s.onload = function () { W.customElements.whenDefined('model-viewer').then(ok); };
      s.onerror = function () { s.remove(); lib = null; fail(); };
      D.head.appendChild(s);
    });
    return lib;
  }

  function controls(on) {
    q('.bks3d__zoom').hidden = q('.bks3d__views').hidden = q('.bks3d__reset').hidden = q('.bks3d__hint').hidden = !on;
  }

  function say(title, text) {
    msg.textContent = '';
    if (title) { var b = D.createElement('b'); b.textContent = title; msg.appendChild(b); }
    if (text) { var s = D.createElement('span'); s.textContent = text; msg.appendChild(s); }
  }

  function press(row, key) {
    Array.prototype.forEach.call(row.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === key)); });
  }

  /* Foto del producto: se ve mientras carga y queda como respaldo si el 3D no funciona. */
  function photo(v, i, loading) {
    box.textContent = '';
    var img = D.createElement('img');
    img.className = 'bks3d__photo' + (loading ? ' is-loading' : '');
    img.src = v.images[i]; img.alt = product.name + ', ' + v.color;
    box.appendChild(img);
  }
  function fallback(v, text) {
    controls(false); viewer = null; photo(v, 0);
    q('.bks3d__stage').classList.add('is-photo');
    var row = q('.bks3d__photos');
    row.textContent = ''; row.hidden = v.images.length < 2;
    v.images.forEach(function (src, i) {
      var b = D.createElement('button');
      b.type = 'button'; b.textContent = 'Foto ' + (i + 1); b.setAttribute('data-k', 'photo'); b.setAttribute('data-v', String(i));
      row.appendChild(b);
    });
    press(row, '0');
    say('', text);
  }
  function webgl() {
    try { var c = D.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
  }

  function show(v) {
    var t = ++ticket, m = entry(v.sku);
    q('.bks3d__stage').classList.remove('is-photo');
    q('.bks3d__photos').hidden = true;
    box.textContent = ''; viewer = null; controls(false); q('[data-k=anim]').textContent = 'Pausar movimiento';
    q('.bks3d__meta').textContent = [v.color, product.specs && product.specs.fit].filter(Boolean).join(' · ');
    press(q('.bks3d__colors'), v.id);
    if (!m) { say('Próximamente', 'La inspección 3D de esta prenda todavía no está disponible.'); return; }
    if (!webgl()) { fallback(v, 'Tu dispositivo no admite 3D. Te mostramos las fotos.'); return; }
    photo(v, 0, true);
    say('', 'Cargando 3D');
    loadLib().then(function () {
      if (t !== ticket) return;
      var el = D.createElement('model-viewer');
      var attrs = {
        alt: product.name + ', ' + v.color + ', modelo 3D', 'camera-controls': '', 'touch-action': 'none',
        'environment-image': 'neutral', 'tone-mapping': 'commerce', exposure: '1.3',
        'shadow-intensity': '1', 'shadow-softness': '0.9', 'camera-orbit': '0deg 90deg 105%',
        'min-camera-orbit': 'auto 0deg 20%', 'max-camera-orbit': 'auto 180deg 180%',
        'min-field-of-view': '12deg', 'interaction-prompt': 'none', autoplay: ''
      };
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      el.addEventListener('load', function () { if (t === ticket) { var ph = box.querySelector('img'); if (ph) ph.remove(); say(); controls(true); press(q('.bks3d__views'), 'frente'); } });
      el.addEventListener('error', function () { if (t === ticket) fallback(v, 'No pudimos cargar el 3D. Te mostramos las fotos.'); });
      el.setAttribute('src', m.src);
      box.appendChild(el);
      viewer = el;
    }, function () { if (t === ticket) fallback(v, 'No pudimos cargar el 3D. Te mostramos las fotos.'); });
  }

  function view(key) {
    if (!viewer) return;
    var d = VISTAS.filter(function (x) { return x[0] === key; })[0];
    var m = entry(currentVariant.sku), o = (m.vistas && m.vistas[key]) || {};
    var orbit = o.orbit || d[2], p = o.punto || d[3], zoom = o.zoom || d[4];
    var size = viewer.getDimensions(), c = viewer.getBoundingBoxCenter();
    viewer.cameraTarget = (c.x + p[0] * size.x) + 'm ' + (c.y + p[1] * size.y) + 'm ' + (c.z + p[2] * size.z) + 'm';
    viewer.cameraOrbit = orbit + ' ' + Math.round(105 * zoom) + '%';
    viewer.fieldOfView = 'auto';
    press(q('.bks3d__views'), key);
  }

  var currentVariant = null;
  function pick(v) { currentVariant = v; show(v); }

  function open(p, v, from) {
    product = p; opener = from;
    q('.bks3d__name').textContent = p.name;
    var colors = q('.bks3d__colors');
    colors.textContent = '';
    colors.hidden = p.variants.length < 2;
    p.variants.forEach(function (x) {
      var b = D.createElement('button');
      b.type = 'button'; b.textContent = x.color; b.setAttribute('data-v', x.id); b.setAttribute('data-k', 'color');
      colors.appendChild(b);
    });
    q('[data-k=full]').hidden = !(dlg.requestFullscreen && D.fullscreenEnabled);  /* iPhone no lo permite */
    dlg.showModal();
    D.documentElement.classList.add('lock');
    pick(v);
  }

  VISTAS.forEach(function (d) {
    var b = D.createElement('button');
    b.type = 'button'; b.textContent = d[1]; b.setAttribute('data-v', d[0]); b.setAttribute('data-k', 'view');
    q('.bks3d__views').appendChild(b);
  });

  dlg.addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]');
    if (!b) return;
    var k = b.getAttribute('data-k'), key = b.getAttribute('data-v');
    if (k === 'close') dlg.close();
    else if (k === 'full') {
      if (D.fullscreenElement) D.exitFullscreen();
      else dlg.requestFullscreen().catch(function () {});
    }
    else if (k === 'photo') { photo(currentVariant, +key); press(q('.bks3d__photos'), key); }
    else if (k === 'color') pick(BS.catalog.variant(product, key));
    else if (k === 'view') view(key);
    else if (k === 'reset') view('frente');
    else if (k === 'anim') {
      if (!viewer) return;
      var stop = b.textContent === 'Pausar movimiento';
      if (stop) viewer.pause(); else viewer.play();
      b.textContent = stop ? 'Activar movimiento' : 'Pausar movimiento';
    }
    else if (viewer) viewer.zoom(k === 'in' ? 2 : -2);
  });

  dlg.addEventListener('close', function () {
    ticket++; box.textContent = ''; viewer = null;
    if (D.fullscreenElement) D.exitFullscreen();
    if (!D.querySelector('dialog[open]')) D.documentElement.classList.remove('lock');
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  });
  /* Si cambia la página (botón atrás), el visor se cierra. */
  W.addEventListener('hashchange', function () { if (dlg.open) dlg.close(); });

  function button(onClick) {
    var b = D.createElement('button');
    b.type = 'button'; b.className = 'bks3d-btn'; b.textContent = 'Inspeccionar prenda';
    b.addEventListener('click', function () { onClick(b); });
    return b;
  }

  function hasModel(list) { return MOSTRAR_SIN_MODELO || list.some(function (v) { return entry(v.sku); }); }

  /* Agrega los botones cada vez que la tienda dibuja productos. */
  function scan() {
    Array.prototype.forEach.call(D.querySelectorAll('.card:not([data-bks3d])'), function (card) {
      card.setAttribute('data-bks3d', '');
      var a = card.querySelector('a.card__body'), media = card.querySelector('.card__media');
      var r = a && BS.catalog.resolve(a.getAttribute('href').replace('#producto-', ''));
      if (!r || !media || !hasModel(r.product.variants)) return;
      media.insertAdjacentElement('afterend', button(function (b) { open(r.product, r.product.variants[0], b); }));
    });
    var pdp = D.querySelector('.pdp:not([data-bks3d])');
    if (pdp) {
      pdp.setAttribute('data-bks3d', '');
      var p = BS.catalog.get(pdp.getAttribute('data-id')), media = pdp.querySelector('.pdp__media');
      if (p && media && hasModel(p.variants)) {
        media.appendChild(button(function (b) {
          open(p, BS.catalog.variant(p, pdp.getAttribute('data-variant')), b);  /* color elegido en ese momento */
        }));
      }
    }
  }
  new MutationObserver(scan).observe(D.getElementById('app'), { childList: true, subtree: true });
  scan();
})(window, document);
