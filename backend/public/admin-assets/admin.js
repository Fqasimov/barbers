// Ask before destructive admin actions: <form data-confirm="…">.
document.addEventListener('submit', (e) => {
  const msg = e.target.getAttribute('data-confirm');
  if (msg && !window.confirm(msg)) e.preventDefault();
});

// Add salon: Fərdi is one person, so the salon name hides and isn't required.
(() => {
  const select = document.querySelector('[data-plan-select]');
  if (!select) return;
  const sync = () => {
    const plan = select.value;
    document.querySelectorAll('[data-hide-for-plan]').forEach((el) => {
      el.hidden = el.getAttribute('data-hide-for-plan') === plan;
    });
    document.querySelectorAll('[data-show-for-plan]').forEach((el) => {
      el.hidden = el.getAttribute('data-show-for-plan') !== plan;
    });
    document.querySelectorAll('[data-required-unless-plan]').forEach((el) => {
      el.required = el.getAttribute('data-required-unless-plan') !== plan;
    });
  };
  select.addEventListener('change', sync);
  sync();
})();

// Salon page: the salon's spot on a real map (OpenStreetMap tiles). The pin stays in the
// middle; drag the map under it, zoom with the wheel or + / −, or paste coordinates or a
// Google Maps link. The spot goes into the form's latitude/longitude fields.
(() => {
  const box = document.querySelector('[data-locmap]');
  if (!box) return;
  const form = box.closest('form');
  const layer = box.querySelector('[data-locmap-tiles]');
  const latIn = form.querySelector('[data-locmap-lat]');
  const lngIn = form.querySelector('[data-locmap-lng]');
  const readout = form.querySelector('[data-locmap-readout]');
  const save = form.querySelector('[data-locmap-save]');
  const paste = form.querySelector('[data-locmap-paste]');
  const TILE = 256;
  const BAKU = { lat: 40.4093, lng: 49.8671 };
  const hasSpot = box.dataset.lat !== '' && box.dataset.lng !== '';
  let center = hasSpot ? { lat: +box.dataset.lat, lng: +box.dataset.lng } : { ...BAKU };
  let z = hasSpot ? 17 : 12;
  let drag = null;

  const toPx = ({ lat, lng }, zoom) => {
    const n = TILE * 2 ** zoom;
    const s = Math.sin((lat * Math.PI) / 180);
    return { x: ((lng + 180) / 360) * n, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
  };
  const toLatLng = (x, y, zoom) => {
    const n = TILE * 2 ** zoom;
    return { lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI, lng: (x / n) * 360 - 180 };
  };

  const draw = (dx = 0, dy = 0) => {
    const w = box.clientWidth;
    const h = box.clientHeight;
    const p = toPx(center, z);
    const left = p.x - dx - w / 2;
    const top = p.y - dy - h / 2;
    const max = 2 ** z;
    const keep = new Set();
    for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + w) / TILE); tx++) {
      for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + h) / TILE); ty++) {
        if (ty < 0 || ty >= max) continue;
        const key = `${z}/${((tx % max) + max) % max}/${ty}`;
        keep.add(key);
        let img = layer.querySelector(`img[data-key="${key}"]`);
        if (!img) {
          img = document.createElement('img');
          img.dataset.key = key;
          img.alt = '';
          img.draggable = false;
          img.src = `https://tile.openstreetmap.org/${key}.png`;
          layer.appendChild(img);
        }
        img.style.left = `${Math.round(tx * TILE - left)}px`;
        img.style.top = `${Math.round(ty * TILE - top)}px`;
      }
    }
    layer.querySelectorAll('img').forEach((img) => keep.has(img.dataset.key) || img.remove());
  };

  const choose = (spot) => {
    center = spot;
    latIn.value = spot.lat.toFixed(6);
    lngIn.value = spot.lng.toFixed(6);
    readout.textContent = `${latIn.value}, ${lngIn.value}`;
    save.disabled = false;
    draw();
  };

  box.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    box.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY };
    box.classList.add('grabbing');
  });
  box.addEventListener('pointermove', (e) => {
    if (drag) draw(e.clientX - drag.x, e.clientY - drag.y);
  });
  const end = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag = null;
    box.classList.remove('grabbing');
    if (Math.abs(dx) + Math.abs(dy) < 3) return draw();
    const p = toPx(center, z);
    choose(toLatLng(p.x - dx, p.y - dy, z));
  };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', () => {
    drag = null;
    box.classList.remove('grabbing');
    draw();
  });

  const zoomBy = (d) => {
    const next = Math.min(19, Math.max(3, z + d));
    if (next === z) return;
    z = next;
    draw();
  };
  box.querySelectorAll('[data-locmap-zoom]').forEach((b) => b.addEventListener('click', () => zoomBy(+b.dataset.locmapZoom)));
  box.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 1 : -1);
  }, { passive: false });

  // "40.37, 49.85", or a Google Maps link: …/@40.37,49.85,17z, …?q=40.37,49.85, or …!3d40.37!4d49.85.
  const parse = (text) => {
    const t = decodeURIComponent(text.trim());
    const pick = (re) => {
      const m = t.match(re);
      return m ? { lat: +m[1], lng: +m[2] } : null;
    };
    const num = '(-?\\d{1,3}\\.\\d+)';
    const spot =
      pick(new RegExp(`!3d${num}!4d${num}`)) ||
      pick(new RegExp(`@${num},${num}`)) ||
      pick(new RegExp(`[?&](?:q|query|ll|destination)=${num},\\s*${num}`)) ||
      pick(new RegExp(`^${num}\\s*[, ]\\s*${num}$`));
    return spot && Math.abs(spot.lat) <= 90 && Math.abs(spot.lng) <= 180 ? spot : null;
  };
  paste.addEventListener('input', () => {
    const spot = parse(paste.value);
    paste.setCustomValidity(paste.value.trim() && !spot ? 'Use coordinates (40.37, 49.85) or a full Google Maps link.' : '');
    if (!spot) return;
    if (z < 17) z = 17;
    choose(spot);
  });
  paste.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') e.preventDefault();
  });

  window.addEventListener('resize', () => draw());
  draw();
})();
