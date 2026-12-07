const STORAGE_KEY = 'maconesas_cart_v2';

const DELIVERY_CHANNELS = {
  pedidosya: {
    name: 'PedidosYa',
    url: 'https://www.pedidosya.com.ar',
    badge: 'PedidosYa',
    accent: 'bg-rose-600 text-white'
  },
  rappi: {
    name: 'Rappi',
    url: 'https://www.rappi.com.ar',
    badge: 'Rappi',
    accent: 'bg-orange-500 text-carbon'
  }
};

const COUPONS = {
  CONEJO15: { label: '15% OFF retirando por local', type: 'percent', value: 0.15 },
  ZONALIBERADA: { label: 'Descuento especial Zona Liberada', type: 'flat', value: 4500 }
};

function formatPrice(amount) {
  return '$ ' + Math.max(0, Math.round(amount)).toLocaleString('es-AR');
}

function parsePrice(text) {
  const digits = String(text || '').replace(/[^\d]/g, '');
  return Number(digits) || 0;
}

class CartStore {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { items: [], coupon: null, channel: 'pedidosya' };
      const parsed = JSON.parse(raw);
      return {
        items: Array.isArray(parsed.items) ? parsed.items : [],
        coupon: parsed.coupon || null,
        channel: DELIVERY_CHANNELS[parsed.channel] ? parsed.channel : 'pedidosya'
      };
    } catch {
      return { items: [], coupon: null, channel: 'pedidosya' };
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignorar si localStorage no está disponible
    }
    this.emit();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.listeners.forEach((fn) => fn(this.state));
  }

  setChannel(channelKey) {
    if (!DELIVERY_CHANNELS[channelKey]) return;
    this.state.channel = channelKey;
    this.save();
    showToast(`Destino seleccionado: ${DELIVERY_CHANNELS[channelKey].name}`);
  }

  addItem(item) {
    const existing = this.state.items.find((i) => i.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      this.state.items.push({ ...item, qty: 1 });
    }
    this.save();
    const channelName = DELIVERY_CHANNELS[this.state.channel]?.name || 'PedidosYa';
    showToast(`Agregado a ${channelName}: ${item.name}`);
  }

  changeQty(id, delta) {
    const target = this.state.items.find((i) => i.id === id);
    if (!target) return;
    target.qty += delta;
    if (target.qty <= 0) {
      this.state.items = this.state.items.filter((i) => i.id !== id);
    }
    this.save();
  }

  removeItem(id) {
    this.state.items = this.state.items.filter((i) => i.id !== id);
    this.save();
  }

  clear() {
    this.state.items = [];
    this.state.coupon = null;
    this.save();
  }

  applyCoupon(code) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) {
      this.state.coupon = null;
      this.save();
      return { ok: true, message: 'Cupón quitado.' };
    }
    if (!COUPONS[clean]) {
      return { ok: false, message: 'Cupón no válido. Probá CONEJO15 o ZONALIBERADA.' };
    }
    this.state.coupon = clean;
    this.save();
    return { ok: true, message: `Cupón ${clean} aplicado.` };
  }

  getTotals() {
    const subtotal = this.state.items.reduce((acc, i) => acc + i.price * i.qty, 0);
    const count = this.state.items.reduce((acc, i) => acc + i.qty, 0);
    let discount = 0;
    if (this.state.coupon && COUPONS[this.state.coupon] && subtotal > 0) {
      const rule = COUPONS[this.state.coupon];
      discount = rule.type === 'percent' ? subtotal * rule.value : Math.min(subtotal, rule.value);
    }
    return {
      count,
      subtotal,
      discount,
      total: Math.max(0, subtotal - discount)
    };
  }

  formatSummaryText() {
    const channel = DELIVERY_CHANNELS[this.state.channel]?.name || 'PedidosYa';
    const totals = this.getTotals();
    const lines = [
      `Pedido Maconesasymas (${channel}):`,
      ...this.state.items.map((i) => `- ${i.qty}x ${i.name} (${formatPrice(i.price * i.qty)})`),
      `Subtotal: ${formatPrice(totals.subtotal)}`
    ];
    if (totals.discount > 0 && this.state.coupon) {
      lines.push(`Cupón (${this.state.coupon}): - ${formatPrice(totals.discount)}`);
    }
    lines.push(`Total estimado: ${formatPrice(totals.total)}`);
    return lines.join('\n');
  }
}

const cart = new CartStore();

function showToast(message) {
  let toast = document.getElementById('maconesas-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'maconesas-toast';
    toast.className =
      'fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 rounded-xl border border-lima/50 bg-panel px-4 py-2.5 text-xs font-bold text-lima shadow-2xl transition opacity-0 pointer-events-none';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.remove('opacity-0');
  toast.classList.add('opacity-100');

  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('opacity-100');
    toast.classList.add('opacity-0');
  }, 2200);
}

function enhanceCardImages() {
  document.querySelectorAll('article').forEach((card) => {
    const img = card.querySelector('img');
    if (!img) return;
    const src = img.getAttribute('src') || '';
    if (src.includes('AltaMila') || src.includes('pedidosya') || src.includes('logorapi') || src.includes('BANNER-v2')) {
      return;
    }

    card.classList.add('group', 'transition', 'duration-300', 'hover:-translate-y-1', 'hover:border-lima/60');
    img.classList.add('transition-transform', 'duration-500', 'ease-out', 'group-hover:scale-110', 'group-hover:brightness-105');

    const wrapper = img.parentElement;
    if (wrapper && !wrapper.querySelector('.hover-badge')) {
      wrapper.classList.add('relative', 'overflow-hidden');
      const badge = document.createElement('span');
      badge.className =
        'hover-badge pointer-events-none absolute right-3 bottom-3 rounded-lg bg-carbon/85 px-2.5 py-1 text-[10px] font-black tracking-wider text-lima uppercase opacity-0 backdrop-blur-xs transition duration-300 group-hover:opacity-100';
      badge.textContent = 'Ver detalle';
      wrapper.appendChild(badge);
    }
  });
}

function injectCartUI() {
  const headerContainer = document.querySelector('header > div');
  if (headerContainer && !document.getElementById('open-cart-btn')) {
    const btn = document.createElement('button');
    btn.id = 'open-cart-btn';
    btn.type = 'button';
    btn.className =
      'relative inline-flex items-center gap-2 rounded-xl bg-lima px-3.5 py-2.5 text-xs font-black tracking-wider text-carbon uppercase transition hover:bg-white';
    btn.innerHTML = `
      <span id="cart-channel-pill" class="rounded bg-carbon/15 px-1.5 py-0.5 text-[10px] font-black">PedidosYa</span>
      <span>Carrito</span>
      <span id="cart-badge" class="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-carbon px-1.5 text-[11px] font-black text-lima">0</span>
    `;
    const menuBtn = document.getElementById('menu-btn');
    if (menuBtn && menuBtn.parentNode) {
      menuBtn.parentNode.insertBefore(btn, menuBtn);
    } else {
      headerContainer.appendChild(btn);
    }
  }

  if (!document.getElementById('cart-drawer')) {
    const drawer = document.createElement('aside');
    drawer.id = 'cart-drawer';
    drawer.className = 'fixed inset-0 z-[60] hidden';
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = `
      <div id="cart-backdrop" class="fixed inset-0 bg-black/75 backdrop-blur-xs"></div>
      <div class="fixed top-0 right-0 flex h-full w-full max-w-md flex-col border-l border-white/15 bg-panel text-zinc-100 shadow-2xl">
        <div class="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 class="text-lg font-black text-white uppercase">Tu Carrito</h2>
            <p class="text-xs text-zinc-400">Cargá tus ítems para enviarlo por Rappi o PedidosYa</p>
          </div>
          <button id="close-cart-btn" type="button" aria-label="Cerrar carrito" class="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-zinc-200 hover:border-lima hover:text-lima">
            Cerrar ✕
          </button>
        </div>

        <div class="border-b border-white/10 bg-carbon/70 px-5 py-3">
          <p class="mb-2 text-[11px] font-bold tracking-wider text-zinc-400 uppercase">Cargar / enviar pedido en:</p>
          <div class="grid grid-cols-2 gap-2">
            <button
              id="channel-pedidosya"
              type="button"
              data-channel="pedidosya"
              class="channel-btn flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-black uppercase transition"
            >
              <img src="./assets/pedidosya-imagen.png" alt="PedidosYa" class="h-4 w-auto rounded bg-white px-1 object-contain" />
              <span>PedidosYa</span>
            </button>
            <button
              id="channel-rappi"
              type="button"
              data-channel="rappi"
              class="channel-btn flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-black uppercase transition"
            >
              <img src="./assets/logorapi-imagen.jpeg" alt="Rappi" class="h-4 w-4 rounded object-cover" />
              <span>Rappi</span>
            </button>
          </div>
        </div>

        <div id="cart-items" class="flex-1 space-y-3 overflow-y-auto px-5 py-4"></div>

        <div class="border-t border-white/10 bg-carbon px-5 py-4 space-y-4">
          <div class="flex gap-2">
            <input
              id="cart-coupon-input"
              type="text"
              placeholder="Cupón (ej. CONEJO15)"
              class="flex-1 rounded-xl border border-white/15 bg-panel px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-lima focus:outline-none uppercase"
            />
            <button id="cart-coupon-btn" type="button" class="rounded-xl border border-lima/60 px-3 py-2 text-xs font-bold text-lima uppercase hover:bg-lima hover:text-carbon">
              Aplicar
            </button>
          </div>
          <p id="cart-coupon-msg" class="text-xs text-zinc-400"></p>

          <div class="space-y-1 text-sm">
            <div class="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span id="cart-subtotal">$ 0</span>
            </div>
            <div class="flex justify-between text-lima">
              <span>Descuento</span>
              <span id="cart-discount">- $ 0</span>
            </div>
            <div class="flex justify-between border-t border-white/10 pt-2 text-base font-black text-white">
              <span>Total</span>
              <span id="cart-total">$ 0</span>
            </div>
          </div>

          <div class="flex gap-2">
            <button id="cart-clear-btn" type="button" class="rounded-xl border border-white/15 px-3 py-2.5 text-xs font-bold text-zinc-300 uppercase hover:border-red-400 hover:text-red-300">
              Vaciar
            </button>
            <button id="cart-copy-btn" type="button" class="rounded-xl border border-white/15 bg-panel px-3 py-2.5 text-xs font-bold text-zinc-100 uppercase hover:border-lima hover:text-lima">
              Copiar resumen
            </button>
            <a
              id="cart-app-link"
              href="https://www.pedidosya.com.ar"
              target="_blank"
              rel="noopener noreferrer"
              class="flex-1 rounded-xl bg-lima px-4 py-2.5 text-center text-xs font-black tracking-wider text-carbon uppercase transition hover:bg-white"
            >
              Pedir en PedidosYa
            </a>
          </div>
          <p id="cart-checkout-status" class="hidden rounded-lg bg-bordeaux/40 px-3 py-2 text-xs font-semibold text-lima"></p>
        </div>
      </div>
    `;
    document.body.appendChild(drawer);
  }

  if (!document.getElementById('detail-modal')) {
    const modal = document.createElement('div');
    modal.id = 'detail-modal';
    modal.className = 'fixed inset-0 z-[65] hidden items-center justify-center p-4';
    modal.innerHTML = `
      <div id="detail-backdrop" class="fixed inset-0 bg-black/80"></div>
      <div class="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-panel shadow-2xl">
        <div class="aspect-[16/10] w-full overflow-hidden bg-black/40">
          <img id="detail-img" src="" alt="" class="h-full w-full object-cover" />
        </div>
        <div class="p-6">
          <div class="flex items-start justify-between gap-4">
            <div>
              <span id="detail-cat" class="text-xs font-black tracking-widest text-lima uppercase"></span>
              <h3 id="detail-title" class="mt-1 text-2xl font-black text-white"></h3>
            </div>
            <button id="detail-close" type="button" class="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-zinc-300 hover:text-lima">✕</button>
          </div>
          <p id="detail-desc" class="mt-3 text-sm leading-relaxed text-zinc-300"></p>
          <div class="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
            <span id="detail-price" class="text-xl font-black text-lima"></span>
            <button id="detail-add-btn" type="button" class="rounded-xl bg-lima px-5 py-2.5 text-xs font-black tracking-wider text-carbon uppercase hover:bg-white">
              Agregar al carrito
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }
}

function bindCartEvents() {
  const drawer = document.getElementById('cart-drawer');
  const openBtn = document.getElementById('open-cart-btn');
  const closeBtn = document.getElementById('close-cart-btn');
  const backdrop = document.getElementById('cart-backdrop');
  const itemsEl = document.getElementById('cart-items');
  const badgeEl = document.getElementById('cart-badge');
  const pillEl = document.getElementById('cart-channel-pill');
  const appLinkEl = document.getElementById('cart-app-link');
  const subtotalEl = document.getElementById('cart-subtotal');
  const discountEl = document.getElementById('cart-discount');
  const totalEl = document.getElementById('cart-total');
  const couponInput = document.getElementById('cart-coupon-input');
  const couponBtn = document.getElementById('cart-coupon-btn');
  const couponMsg = document.getElementById('cart-coupon-msg');
  const clearBtn = document.getElementById('cart-clear-btn');
  const copyBtn = document.getElementById('cart-copy-btn');
  const checkoutStatus = document.getElementById('cart-checkout-status');

  const toggleDrawer = (open) => {
    if (!drawer) return;
    drawer.classList.toggle('hidden', !open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (checkoutStatus) checkoutStatus.classList.add('hidden');
  };

  openBtn?.addEventListener('click', () => toggleDrawer(true));
  closeBtn?.addEventListener('click', () => toggleDrawer(false));
  backdrop?.addEventListener('click', () => toggleDrawer(false));

  document.querySelectorAll('.channel-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      cart.setChannel(btn.dataset.channel);
    });
  });

  couponBtn?.addEventListener('click', () => {
    const res = cart.applyCoupon(couponInput?.value || '');
    if (couponMsg) {
      couponMsg.textContent = res.message;
      couponMsg.className = res.ok ? 'text-xs text-lima' : 'text-xs text-amber-300';
    }
  });

  clearBtn?.addEventListener('click', () => {
    cart.clear();
    if (couponInput) couponInput.value = '';
    if (couponMsg) couponMsg.textContent = '';
  });

  copyBtn?.addEventListener('click', async () => {
    if (!checkoutStatus) return;
    if (cart.state.items.length === 0) {
      checkoutStatus.textContent = 'Agregá al menos un producto para copiar el resumen.';
      checkoutStatus.classList.remove('hidden');
      return;
    }
    const summary = cart.formatSummaryText();
    try {
      await navigator.clipboard.writeText(summary);
      checkoutStatus.textContent = 'Resumen copiado listo para pegar en tu app o mensaje.';
    } catch {
      checkoutStatus.textContent = 'Resumen listo para copiar.';
    }
    checkoutStatus.classList.remove('hidden');
    showToast('Resumen del pedido copiado');
  });

  appLinkEl?.addEventListener('click', (e) => {
    const channel = DELIVERY_CHANNELS[cart.state.channel] || DELIVERY_CHANNELS.pedidosya;
    if (cart.state.items.length === 0) {
      e.preventDefault();
      if (checkoutStatus) {
        checkoutStatus.textContent = `Primero cargá algún plato en el carrito para ir a ${channel.name}.`;
        checkoutStatus.classList.remove('hidden');
      }
      return;
    }
    if (checkoutStatus) {
      checkoutStatus.textContent = `Cargando pedido de ${cart.getTotals().count} ítem(s) hacia ${channel.name}...`;
      checkoutStatus.classList.remove('hidden');
    }
  });

  itemsEl?.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-cart-action]');
    if (!actionBtn) return;
    const id = actionBtn.dataset.id;
    const action = actionBtn.dataset.cartAction;
    if (action === 'inc') cart.changeQty(id, 1);
    if (action === 'dec') cart.changeQty(id, -1);
    if (action === 'del') cart.removeItem(id);
  });

  document.querySelectorAll('article').forEach((card, idx) => {
    const titleEl = card.querySelector('h2, h3');
    if (!titleEl) return;
    if (card.querySelector('.add-to-cart-btn')) return;

    const priceMatch = Array.from(card.querySelectorAll('span')).find((s) => /\$\s*[\d.]+/.test(s.textContent));
    const price = priceMatch ? parsePrice(priceMatch.textContent) : 13500;
    const name = titleEl.textContent.trim();
    const img = card.querySelector('img')?.getAttribute('src') || './assets/milaconchedar.jpg';
    const desc = card.querySelector('p:not([class*="tracking-widest"])')?.textContent.trim() || '';
    const cat = card.querySelector('p[class*="tracking-widest"]')?.textContent.trim() || 'Especialidad';
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx}`;

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className =
      'add-to-cart-btn rounded-lg bg-lima px-3.5 py-2 text-xs font-black text-carbon uppercase transition hover:bg-white';
    addBtn.textContent = 'Agregar al carrito';
    addBtn.addEventListener('click', () => {
      cart.addItem({ id, name, price, img });
    });

    let actionRow = card.querySelector('.border-t');
    if (!actionRow) {
      actionRow = document.createElement('div');
      actionRow.className = 'mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-4';
      const priceSpan = document.createElement('span');
      priceSpan.className = 'text-base font-black text-white';
      priceSpan.textContent = formatPrice(price);
      actionRow.appendChild(priceSpan);
      const targetContainer = card.querySelector('.p-6, .p-5') || card;
      targetContainer.appendChild(actionRow);
    }
    actionRow.appendChild(addBtn);

    const imgBox = card.querySelector('img')?.parentElement;
    if (imgBox && (location.pathname.endsWith('productos.html') || location.pathname.endsWith('promociones.html'))) {
      imgBox.classList.add('cursor-pointer');
      imgBox.addEventListener('click', () => openDetailModal({ id, name, price, img, desc, cat }));
    }
  });

  cart.subscribe((state) => {
    const totals = cart.getTotals();
    const channel = DELIVERY_CHANNELS[state.channel] || DELIVERY_CHANNELS.pedidosya;

    if (badgeEl) badgeEl.textContent = String(totals.count);
    if (pillEl) pillEl.textContent = channel.name;
    if (appLinkEl) {
      appLinkEl.href = channel.url;
      appLinkEl.textContent = `Pedir en ${channel.name}`;
    }

    const deliveryCountEl = document.getElementById('delivery-cart-count');
    const deliveryTotalEl = document.getElementById('delivery-cart-total');
    if (deliveryCountEl) deliveryCountEl.textContent = String(totals.count);
    if (deliveryTotalEl) deliveryTotalEl.textContent = formatPrice(totals.total);

    document.querySelectorAll('.channel-btn').forEach((btn) => {
      const active = btn.dataset.channel === state.channel;
      btn.className = active
        ? 'channel-btn flex items-center justify-center gap-2 rounded-xl border border-lima bg-lima px-3 py-2 text-xs font-black text-carbon uppercase transition'
        : 'channel-btn flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-panel px-3 py-2 text-xs font-bold text-zinc-300 uppercase transition hover:border-lima hover:text-lima';
    });

    if (subtotalEl) subtotalEl.textContent = formatPrice(totals.subtotal);
    if (discountEl) discountEl.textContent = '- ' + formatPrice(totals.discount);
    if (totalEl) totalEl.textContent = formatPrice(totals.total);
    if (couponInput && state.coupon && document.activeElement !== couponInput) {
      couponInput.value = state.coupon;
    }

    if (!itemsEl) return;
    if (state.items.length === 0) {
      itemsEl.innerHTML = `
        <div class="rounded-xl border border-white/10 bg-carbon p-6 text-center">
          <p class="text-sm font-bold text-white">Todavía no cargaste productos en ${channel.name}</p>
          <p class="mt-1 text-xs text-zinc-400">Tocá "Agregar al carrito" en cualquier plato o combo para armar tu pedido.</p>
        </div>
      `;
      return;
    }

    itemsEl.innerHTML = state.items
      .map(
        (item) => `
        <div class="flex items-center gap-3 rounded-xl border border-white/10 bg-carbon p-3">
          <img src="${item.img}" alt="${item.name}" class="h-14 w-14 shrink-0 rounded-lg object-cover" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-bold text-white">${item.name}</p>
            <p class="text-xs font-semibold text-lima">${formatPrice(item.price * item.qty)}</p>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" data-cart-action="dec" data-id="${item.id}" class="h-7 w-7 rounded-lg border border-white/15 text-xs font-bold hover:border-lima hover:text-lima">-</button>
            <span class="w-5 text-center text-xs font-black">${item.qty}</span>
            <button type="button" data-cart-action="inc" data-id="${item.id}" class="h-7 w-7 rounded-lg border border-white/15 text-xs font-bold hover:border-lima hover:text-lima">+</button>
            <button type="button" data-cart-action="del" data-id="${item.id}" aria-label="Eliminar" class="ml-1 rounded-lg px-1.5 py-1 text-xs text-zinc-400 hover:text-red-400">✕</button>
          </div>
        </div>
      `
      )
      .join('');
  });
}

function openDetailModal(item) {
  const modal = document.getElementById('detail-modal');
  if (!modal) return;
  document.getElementById('detail-img').src = item.img;
  document.getElementById('detail-img').alt = item.name;
  document.getElementById('detail-cat').textContent = item.cat;
  document.getElementById('detail-title').textContent = item.name;
  document.getElementById('detail-desc').textContent = item.desc;
  document.getElementById('detail-price').textContent = formatPrice(item.price);

  const addBtn = document.getElementById('detail-add-btn');
  const freshBtn = addBtn.cloneNode(true);
  addBtn.replaceWith(freshBtn);
  freshBtn.addEventListener('click', () => {
    cart.addItem({ id: item.id, name: item.name, price: item.price, img: item.img });
    closeDetailModal();
  });

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeDetailModal() {
  const modal = document.getElementById('detail-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function bindDetailModal() {
  document.getElementById('detail-close')?.addEventListener('click', closeDetailModal);
  document.getElementById('detail-backdrop')?.addEventListener('click', closeDetailModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDetailModal();
      const drawer = document.getElementById('cart-drawer');
      if (drawer && !drawer.classList.contains('hidden')) {
        drawer.classList.add('hidden');
        drawer.setAttribute('aria-hidden', 'true');
      }
    }
  });
}

function bindSearchAndFilter() {
  const searchInput = document.getElementById('product-search');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  const emptyState = document.getElementById('empty-search-state');
  const resetBtn = document.getElementById('reset-filters-btn');

  if (!productCards.length) return;

  let activeCategory = 'todos';

  const applyFilters = () => {
    const query = (searchInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;

    productCards.forEach((card) => {
      const catMatches = activeCategory === 'todos' || card.dataset.category === activeCategory;
      const text = card.textContent.toLowerCase();
      const textMatches = !query || text.includes(query);
      const show = catMatches && textMatches;
      card.classList.toggle('hidden', !show);
      if (show) visibleCount += 1;
    });

    emptyState?.classList.toggle('hidden', visibleCount > 0);
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filter || 'todos';
      filterButtons.forEach((b) => {
        b.classList.remove('bg-lima', 'text-carbon', 'font-black');
        b.classList.add('border', 'border-white/15', 'bg-panel', 'text-zinc-200', 'font-bold');
      });
      btn.classList.remove('border', 'border-white/15', 'bg-panel', 'text-zinc-200', 'font-bold');
      btn.classList.add('bg-lima', 'text-carbon', 'font-black');
      applyFilters();
    });
  });

  searchInput?.addEventListener('input', applyFilters);

  resetBtn?.addEventListener('click', () => {
    activeCategory = 'todos';
    if (searchInput) searchInput.value = '';
    filterButtons.forEach((b, idx) => {
      if (idx === 0) {
        b.classList.remove('border', 'border-white/15', 'bg-panel', 'text-zinc-200', 'font-bold');
        b.classList.add('bg-lima', 'text-carbon', 'font-black');
      } else {
        b.classList.remove('bg-lima', 'text-carbon', 'font-black');
        b.classList.add('border', 'border-white/15', 'bg-panel', 'text-zinc-200', 'font-bold');
      }
    });
    applyFilters();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  injectCartUI();
  enhanceCardImages();
  bindCartEvents();
  bindDetailModal();
  bindSearchAndFilter();
});
