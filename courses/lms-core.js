'use strict';

/**
 * Shared client runtime for Mohd Saqib Courses Platform.
 * Handles:
 *  - Auth session (Google Sign-In + Email/Password)
 *  - Guest & synced Cart / Wishlist
 *  - Mini-cart drawer & top navbar hydration
 *  - YouTube trailer / preview modal
 *  - Razorpay Checkout launcher
 *  - Toast notifications & formatting helpers
 */

(function initLmsGlobal(global) {
  const CART_KEY = 'ms_lms_cart_v1';
  const WISHLIST_KEY = 'ms_lms_wishlist_v1';
  const THEME_KEY = 'ms_lms_theme_v1';

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    if (global.matchMedia && global.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  }

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', next === 'light' ? '#f4f6fb' : '#070e1a');
    }
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore
    }
    const btn = document.getElementById('nav-theme-btn');
    if (btn) {
      btn.innerHTML = `<i class="fa-solid ${next === 'light' ? 'fa-moon' : 'fa-sun'}"></i>`;
      btn.title = next === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
      btn.setAttribute('aria-label', btn.title);
    }
    return next;
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = applyTheme(current === 'light' ? 'dark' : 'light');
    // Re-render Google button if auth modal is open so its contrast matches
    const modal = document.getElementById('lms-auth-modal');
    if (modal && !modal.hidden) {
      renderGoogleButton();
    }
    toast(next === 'light' ? 'Switched to Light theme' : 'Switched to Dark theme', 'info');
  }

  // Apply theme immediately to avoid FOUC
  applyTheme(getSavedTheme());

  const listeners = new Set();
  const state = {
    config: null,
    user: null,
    enrolledCourseIds: new Set(),
    cart: readStorageArray(CART_KEY),
    wishlist: readStorageArray(WISHLIST_KEY),
    coursesCache: [],
    googleScriptLoaded: false,
    razorpayScriptLoaded: false,
    ready: false
  };

  function readStorageArray(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(parsed) ? Array.from(new Set(parsed.map(String).filter(Boolean))) : [];
    } catch {
      return [];
    }
  }

  function writeStorageArray(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr));
    } catch {
      // ignore storage quota errors
    }
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatINR(amount, isFreeFlag = false) {
    const n = Number(amount);
    if (isFreeFlag || n === 0) return 'Free';
    if (!Number.isFinite(n)) return '—';
    try {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
      }).format(n);
    } catch {
      return `₹${Math.round(n)}`;
    }
  }

  function extractYouTubeId(input) {
    const raw = String(input || '').trim();
    if (!raw) return '';
    if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
    try {
      const parsed = new URL(raw);
      const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
      if (host === 'youtu.be') {
        const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
        return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
      }
      if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
        const v = parsed.searchParams.get('v');
        if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
        const parts = parsed.pathname.split('/').filter(Boolean);
        const idx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
        if (idx !== -1 && parts[idx + 1] && /^[A-Za-z0-9_-]{11}$/.test(parts[idx + 1])) {
          return parts[idx + 1];
        }
      }
    } catch {
      return '';
    }
    return '';
  }

  function renderStars(rating, count = 0) {
    const r = Number(rating) || 0;
    if (r <= 0) {
      return '<span class="stars-count">New course</span>';
    }
    const full = Math.floor(r);
    const half = r - full >= 0.4;
    let icons = '';
    for (let i = 0; i < 5; i += 1) {
      if (i < full) icons += '<i class="fa-solid fa-star"></i>';
      else if (i === full && half) icons += '<i class="fa-solid fa-star-half-stroke"></i>';
      else icons += '<i class="fa-regular fa-star"></i>';
    }
    return `
      <span class="stars-row" aria-label="Rated ${r.toFixed(1)} out of 5">
        <span class="stars-num">${r.toFixed(1)}</span>
        <span class="stars-icons">${icons}</span>
        ${count ? `<span class="stars-count">(${count.toLocaleString('en-IN')})</span>` : ''}
      </span>
    `;
  }

  function getInitials(name) {
    return String(name || 'U')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0] || '')
      .join('')
      .toUpperCase();
  }

  function emit() {
    updateHeaderUI();
    renderMiniCart();
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (err) {
        console.error('LMS subscriber error:', err);
      }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  /* =========================
     TOASTS
  ========================= */
  function ensureToastContainer() {
    let box = document.getElementById('lms-toasts');
    if (!box) {
      box = document.createElement('div');
      box.id = 'lms-toasts';
      box.className = 'lms-toasts';
      document.body.appendChild(box);
    }
    return box;
  }

  function toast(message, type = 'info') {
    const box = ensureToastContainer();
    const el = document.createElement('div');
    el.className = `lms-toast ${type}`;
    const icon =
      type === 'success'
        ? 'fa-circle-check'
        : type === 'error'
          ? 'fa-circle-exclamation'
          : 'fa-circle-info';
    el.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHtml(message)}</span>`;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  /* =========================
     API HELPER
  ========================= */
  async function api(url, options = {}) {
    const res = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  /* =========================
     LOAD COURSES CATALOG
  ========================= */
  async function fetchCatalog(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        qs.set(k, String(v));
      }
    });
    const url = `/api/courses${qs.toString() ? `?${qs.toString()}` : ''}`;
    try {
      const data = await api(url);
      if (!qs.toString() && Array.isArray(data.courses)) {
        state.coursesCache = data.courses;
      }
      return data;
    } catch (err) {
      console.warn('API catalog unavailable, falling back to courses-data.json:', err.message);
      const fallbackRes = await fetch('courses-data.json', { cache: 'no-store' });
      const fallbackList = await fallbackRes.json();
      state.coursesCache = Array.isArray(fallbackList) ? fallbackList : [];
      return {
        ok: true,
        source: 'static',
        total: state.coursesCache.length,
        categories: Array.from(new Set(state.coursesCache.map((c) => c.category))),
        courses: state.coursesCache
      };
    }
  }

  /* =========================
     SHELL: HEADER, FOOTER, MODALS
  ========================= */
  function renderHeader(activePage = 'courses') {
    const mount = document.getElementById('lms-header-mount');
    if (!mount) return;

    mount.innerHTML = `
      <header class="lms-header">
        <div class="lms-nav">
          <a href="courses.html" class="lms-brand" aria-label="Mohd Saqib Academy Home">
            <span class="lms-brand-mark">MS</span>
            <span class="lms-brand-text">
              Mohd Saqib
              <span class="lms-brand-sub">Academy</span>
            </span>
          </a>

          <form class="lms-nav-search" id="lms-global-search-form" role="search">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input
              id="lms-global-search-input"
              type="search"
              placeholder="Search AI, Python, ML, SQL courses..."
              autocomplete="off"
            >
          </form>

          <nav class="lms-nav-links" aria-label="Courses navigation">
            <a href="courses.html" class="lms-nav-link ${activePage === 'courses' ? 'active' : ''}">Courses</a>
            <a href="my-learning.html" class="lms-nav-link ${activePage === 'learning' ? 'active' : ''}">My Learning</a>
            <a href="../index.html" class="lms-nav-link hide-tablet">Portfolio</a>
          </nav>

          <div class="lms-nav-actions">
            <button type="button" class="lms-icon-btn theme-toggle-btn" id="nav-theme-btn" title="Switch theme" aria-label="Switch theme">
              <i class="fa-solid fa-sun"></i>
            </button>

            <a href="my-learning.html?tab=wishlist" class="lms-icon-btn" title="Wishlist" aria-label="Wishlist">
              <i class="fa-regular fa-heart"></i>
              <span class="lms-badge-count" id="nav-wish-count" hidden>0</span>
            </a>

            <button type="button" class="lms-icon-btn" id="nav-cart-btn" title="Shopping Cart" aria-label="Shopping Cart">
              <i class="fa-solid fa-cart-shopping"></i>
              <span class="lms-badge-count" id="nav-cart-count" hidden>0</span>
            </button>

            <div id="nav-auth-slot">
              <button type="button" class="btn btn-primary btn-sm" id="nav-signin-btn">
                <i class="fa-solid fa-right-to-bracket"></i>
                Sign in
              </button>
            </div>
          </div>
        </div>
      </header>
    `;

    const form = document.getElementById('lms-global-search-form');
    const input = document.getElementById('lms-global-search-input');
    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = input.value.trim();
        if (activePage === 'courses' && document.getElementById('course-search')) {
          const pageSearch = document.getElementById('course-search');
          pageSearch.value = q;
          pageSearch.dispatchEvent(new Event('input'));
          pageSearch.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          window.location.href = `courses.html${q ? `?q=${encodeURIComponent(q)}` : ''}`;
        }
      });
    }

    const cartBtn = document.getElementById('nav-cart-btn');
    if (cartBtn) {
      cartBtn.addEventListener('click', openCartDrawer);
    }
    const themeBtn = document.getElementById('nav-theme-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', toggleTheme);
      applyTheme(document.documentElement.getAttribute('data-theme') || getSavedTheme());
    }
    const signInBtn = document.getElementById('nav-signin-btn');
    if (signInBtn) {
      signInBtn.addEventListener('click', () => openAuthModal('login'));
    }

    ensureAuthModal();
    ensureCartDrawer();
    ensureVideoModal();
    renderFooter();
    updateHeaderUI();
  }

  function renderFooter() {
    const mount = document.getElementById('lms-footer-mount');
    if (!mount) return;
    mount.innerHTML = `
      <footer class="lms-footer">
        <div class="lms-footer-inner">
          <div>
            <strong>Mohd Saqib Academy</strong> · Practical AI, Python, ML &amp; SQL courses with lifetime access.
          </div>
          <div class="lms-footer-links">
            <a href="courses.html">All Courses</a>
            <a href="my-learning.html">My Learning</a>
            <a href="cart.html">Cart</a>
            <a href="admin.html">Instructor Studio</a>
            <a href="../index.html">Portfolio</a>
          </div>
          <div>© ${new Date().getFullYear()} Mohd Saqib</div>
        </div>
      </footer>
    `;
  }

  function updateHeaderUI() {
    const cartBadge = document.getElementById('nav-cart-count');
    const wishBadge = document.getElementById('nav-wish-count');
    if (cartBadge) {
      cartBadge.textContent = String(state.cart.length);
      cartBadge.hidden = state.cart.length === 0;
    }
    if (wishBadge) {
      wishBadge.textContent = String(state.wishlist.length);
      wishBadge.hidden = state.wishlist.length === 0;
    }

    const authSlot = document.getElementById('nav-auth-slot');
    if (!authSlot) return;

    if (!state.user) {
      authSlot.innerHTML = `
        <button type="button" class="btn btn-primary btn-sm" id="nav-signin-btn">
          <i class="fa-solid fa-right-to-bracket"></i>
          Sign in
        </button>
      `;
      const btn = document.getElementById('nav-signin-btn');
      if (btn) btn.addEventListener('click', () => openAuthModal('login'));
      return;
    }

    const avatarHtml = state.user.avatar
      ? `<img class="lms-avatar" src="${escapeHtml(state.user.avatar)}" alt="${escapeHtml(state.user.name)}" referrerpolicy="no-referrer">`
      : `<span class="lms-avatar">${escapeHtml(getInitials(state.user.name))}</span>`;

    authSlot.innerHTML = `
      <div class="lms-user-menu">
        <button type="button" class="lms-user-trigger" id="user-menu-trigger" aria-haspopup="true" aria-expanded="false">
          ${avatarHtml}
          <span style="max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(state.user.name.split(' ')[0])}</span>
          <i class="fa-solid fa-chevron-down" style="font-size:0.7rem;color:var(--text-muted)"></i>
        </button>
        <div class="lms-dropdown" id="user-menu-dropdown" hidden>
          <div class="lms-dropdown-head">
            <strong>${escapeHtml(state.user.name)}</strong>
            <span>${escapeHtml(state.user.email)}</span>
          </div>
          <a href="my-learning.html" class="lms-dropdown-item">
            <i class="fa-solid fa-graduation-cap"></i> My Learning
          </a>
          <a href="my-learning.html?tab=wishlist" class="lms-dropdown-item">
            <i class="fa-regular fa-heart"></i> Wishlist
          </a>
          <a href="cart.html" class="lms-dropdown-item">
            <i class="fa-solid fa-cart-shopping"></i> Cart (${state.cart.length})
          </a>
          <a href="my-learning.html?tab=orders" class="lms-dropdown-item">
            <i class="fa-solid fa-receipt"></i> Purchase History
          </a>
          ${
            state.user.role === 'admin'
              ? `<a href="admin.html" class="lms-dropdown-item"><i class="fa-solid fa-screwdriver-wrench"></i> Instructor Studio</a>`
              : ''
          }
          <button type="button" class="lms-dropdown-item danger" id="user-logout-btn">
            <i class="fa-solid fa-right-from-bracket"></i> Sign out
          </button>
        </div>
      </div>
    `;

    const trigger = document.getElementById('user-menu-trigger');
    const dropdown = document.getElementById('user-menu-dropdown');
    if (trigger && dropdown) {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !dropdown.hidden;
        dropdown.hidden = isOpen;
        trigger.setAttribute('aria-expanded', String(!isOpen));
      });
      document.addEventListener('click', () => {
        dropdown.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      }, { once: false });
    }

    const logoutBtn = document.getElementById('user-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', logout);
    }
  }

  /* =========================
     AUTH MODAL + GOOGLE SIGN-IN
  ========================= */
  function ensureAuthModal() {
    if (document.getElementById('lms-auth-modal')) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <div id="lms-auth-modal" class="lms-modal" hidden aria-hidden="true">
        <div class="lms-modal-backdrop" data-close-auth></div>
        <div class="lms-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
          <div class="lms-modal-head">
            <div>
              <span class="section-label">MOHD SAQIB ACADEMY</span>
              <h2 id="auth-modal-title">Sign in to continue</h2>
            </div>
            <button type="button" class="lms-modal-close" data-close-auth aria-label="Close">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div id="auth-setup-note" class="setup-banner" style="margin-bottom:14px;" hidden>
            <i class="fa-solid fa-triangle-exclamation"></i>
            <span id="auth-setup-note-text">Configure MONGODB_URI and GOOGLE_CLIENT_ID in Vercel/.env to activate live sign-in.</span>
          </div>

          <div class="auth-tabs" role="tablist">
            <button type="button" class="auth-tab active" data-auth-tab="login">Sign In</button>
            <button type="button" class="auth-tab" data-auth-tab="register">Create Account</button>
          </div>

          <div class="google-btn-wrap" id="google-signin-button-wrap">
            <div class="google-fallback-note" id="google-fallback-note">
              <i class="fa-brands fa-google"></i> Google Sign-In ready when GOOGLE_CLIENT_ID is set
            </div>
          </div>

          <div class="auth-divider">or continue with email</div>

          <div id="auth-error-box" class="form-error" hidden></div>

          <form id="auth-login-form">
            <div class="form-group">
              <label for="login-email">Email address</label>
              <input id="login-email" type="email" class="form-control" placeholder="you@example.com" required autocomplete="email">
            </div>
            <div class="form-group">
              <label for="login-password">Password</label>
              <div class="password-wrap">
                <input id="login-password" type="password" class="form-control" placeholder="Enter your password" required autocomplete="current-password">
                <button type="button" class="password-eye" data-toggle-pass="login-password" aria-label="Show password"><i class="fa-regular fa-eye"></i></button>
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-block btn-lg" id="login-submit-btn">
              Sign In
            </button>
          </form>

          <form id="auth-register-form" hidden>
            <div class="form-group">
              <label for="reg-name">Full name</label>
              <input id="reg-name" type="text" class="form-control" placeholder="e.g. Ayesha Khan" required autocomplete="name">
            </div>
            <div class="form-group">
              <label for="reg-email">Email address</label>
              <input id="reg-email" type="email" class="form-control" placeholder="you@example.com" required autocomplete="email">
            </div>
            <div class="form-group">
              <label for="reg-password">Password (min 8 characters)</label>
              <div class="password-wrap">
                <input id="reg-password" type="password" class="form-control" placeholder="Create a strong password" minlength="8" required autocomplete="new-password">
                <button type="button" class="password-eye" data-toggle-pass="reg-password" aria-label="Show password"><i class="fa-regular fa-eye"></i></button>
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-block btn-lg" id="reg-submit-btn">
              Create Free Account
            </button>
          </form>

          <div class="auth-security-note">
            <i class="fa-solid fa-shield-halved"></i>
            Protected by Google OAuth 2.0 &amp; encrypted sessions
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper.firstElementChild);

    const modal = document.getElementById('lms-auth-modal');
    modal.querySelectorAll('[data-close-auth]').forEach((el) => {
      el.addEventListener('click', closeAuthModal);
    });
    modal.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      tab.addEventListener('click', () => switchAuthTab(tab.dataset.authTab));
    });
    modal.querySelectorAll('[data-toggle-pass]').forEach((eyeBtn) => {
      eyeBtn.addEventListener('click', () => {
        const inp = document.getElementById(eyeBtn.dataset.togglePass);
        if (!inp) return;
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        eyeBtn.innerHTML = `<i class="fa-regular ${show ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
        eyeBtn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    });

    document.getElementById('auth-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('auth-error-box');
      const btn = document.getElementById('login-submit-btn');
      errBox.hidden = true;
      btn.disabled = true;
      btn.textContent = 'Signing in...';
      try {
        const res = await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: document.getElementById('login-email').value.trim(),
            password: document.getElementById('login-password').value,
            guestCart: state.cart,
            guestWishlist: state.wishlist
          })
        });
        applyAuthenticatedUser(res);
        closeAuthModal();
        toast(`Welcome back, ${res.user.name.split(' ')[0]}!`, 'success');
      } catch (err) {
        errBox.textContent = err.message;
        errBox.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Sign In';
      }
    });

    document.getElementById('auth-register-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('auth-error-box');
      const btn = document.getElementById('reg-submit-btn');
      errBox.hidden = true;
      btn.disabled = true;
      btn.textContent = 'Creating account...';
      try {
        const res = await api('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: document.getElementById('reg-name').value.trim(),
            email: document.getElementById('reg-email').value.trim(),
            password: document.getElementById('reg-password').value,
            guestCart: state.cart,
            guestWishlist: state.wishlist
          })
        });
        applyAuthenticatedUser(res);
        closeAuthModal();
        toast(`Account created! Welcome, ${res.user.name.split(' ')[0]}!`, 'success');
      } catch (err) {
        errBox.textContent = err.message;
        errBox.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Create Free Account';
      }
    });
  }

  function switchAuthTab(tabName) {
    const loginForm = document.getElementById('auth-login-form');
    const regForm = document.getElementById('auth-register-form');
    const title = document.getElementById('auth-modal-title');
    const errBox = document.getElementById('auth-error-box');
    if (errBox) errBox.hidden = true;

    document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.authTab === tabName);
    });
    if (tabName === 'register') {
      loginForm.hidden = true;
      regForm.hidden = false;
      title.textContent = 'Create your free account';
    } else {
      loginForm.hidden = false;
      regForm.hidden = true;
      title.textContent = 'Sign in to continue';
    }
  }

  async function loadGoogleGsiScript() {
    if (state.googleScriptLoaded || (global.google && global.google.accounts && global.google.accounts.id)) {
      state.googleScriptLoaded = true;
      return;
    }
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.defer = true;
      s.onload = () => {
        state.googleScriptLoaded = true;
        resolve();
      };
      s.onerror = () => reject(new Error('Failed to load Google Sign-In SDK'));
      document.head.appendChild(s);
    });
  }

  async function renderGoogleButton() {
    const wrap = document.getElementById('google-signin-button-wrap');
    if (!wrap) return;
    if (!state.config) {
      wrap.innerHTML = `<div class="google-fallback-note"><i class="fa-solid fa-spinner fa-spin"></i> Loading Google Sign-In...</div>`;
      return;
    }
    if (!state.config.googleClientId) {
      wrap.innerHTML = `
        <div class="google-fallback-note">
          <i class="fa-brands fa-google"></i> Add <code>GOOGLE_CLIENT_ID</code> in Vercel/.env to enable one-click Sign in with Google.
        </div>
      `;
      return;
    }
    try {
      await loadGoogleGsiScript();
      if (!state.googleInitialized) {
        const cleanReturn = `${window.location.pathname}${window.location.search}`
          .replace(/([?&])(signed_in|auth_error)=[^&]*/g, '')
          .replace(/\?&/, '?')
          .replace(/[?&]$/, '');
        const returnTo = cleanReturn.startsWith('/courses/') ? cleanReturn : '/courses/courses.html';
        try {
          localStorage.setItem('ms_lms_return_to', returnTo);
        } catch {
          // ignore
        }
        const loginUri = `${window.location.origin}/api/auth/google-redirect`;
        global.google.accounts.id.initialize({
          client_id: state.config.googleClientId,
          ux_mode: 'redirect',
          login_uri: loginUri,
          auto_select: false,
          cancel_on_tap_outside: true,
          use_fedcm_for_button: false,
          callback: async (response) => {
            const errBox = document.getElementById('auth-error-box');
            if (errBox) errBox.hidden = true;
            if (!response || !response.credential) {
              const msg = 'Google did not return a sign-in credential. Please try again.';
              if (errBox) {
                errBox.textContent = msg;
                errBox.hidden = false;
              } else {
                toast(msg, 'error');
              }
              return;
            }
            try {
              const res = await api('/api/auth/google', {
                method: 'POST',
                body: JSON.stringify({
                  credential: response.credential,
                  guestCart: state.cart,
                  guestWishlist: state.wishlist
                })
              });
              applyAuthenticatedUser(res);
              closeAuthModal();
              toast(`Signed in with Google as ${res.user.name}!`, 'success');
            } catch (err) {
              console.error('Google sign-in API error:', err);
              const msg = err.message || 'Could not complete Google Sign-In.';
              if (errBox) {
                errBox.textContent = msg;
                errBox.hidden = false;
              } else {
                toast(msg, 'error');
              }
            }
          }
        });
        state.googleInitialized = true;
      }
      wrap.innerHTML = '';
      const isLight = (document.documentElement.getAttribute('data-theme') || 'dark') === 'light';
      global.google.accounts.id.renderButton(wrap, {
        theme: isLight ? 'outline' : 'filled_black',
        size: 'large',
        shape: 'pill',
        width: 340,
        text: 'continue_with'
      });
    } catch (err) {
      wrap.innerHTML = `<div class="google-fallback-note">${escapeHtml(err.message)}</div>`;
    }
  }

  function openAuthModal(tab = 'login') {
    ensureAuthModal();
    const modal = document.getElementById('lms-auth-modal');
    const setupNote = document.getElementById('auth-setup-note');
    if (setupNote) {
      const missingDb = Boolean(state.config && state.config.mongoConfigured === false);
      setupNote.hidden = !missingDb;
    }
    switchAuthTab(tab);
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    renderGoogleButton();
  }

  function closeAuthModal() {
    const modal = document.getElementById('lms-auth-modal');
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function applyAuthenticatedUser(payload) {
    state.user = payload.user || null;
    state.enrolledCourseIds = new Set(Array.isArray(payload.enrolledCourseIds) ? payload.enrolledCourseIds : []);
    if (state.user) {
      const mergedCart = Array.from(new Set([...(state.user.cart || []), ...state.cart]))
        .filter((id) => !state.enrolledCourseIds.has(id));
      state.cart = mergedCart;
      state.wishlist = Array.from(new Set([...(state.user.wishlist || []), ...state.wishlist]));
      writeStorageArray(CART_KEY, state.cart);
      writeStorageArray(WISHLIST_KEY, state.wishlist);
    }
    emit();
  }

  async function logout() {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    state.user = null;
    state.enrolledCourseIds = new Set();
    toast('Signed out successfully.', 'info');
    emit();
  }

  /* =========================
     CART & WISHLIST
  ========================= */
  async function syncCartToServer() {
    if (!state.user) return;
    try {
      await api('/api/courses/cart/sync', {
        method: 'POST',
        body: JSON.stringify({ cart: state.cart })
      });
    } catch {
      // non-fatal
    }
  }

  function addToCart(courseId, silent = false) {
    const id = String(courseId || '').trim();
    if (!id) return false;
    if (state.enrolledCourseIds.has(id)) {
      if (!silent) toast('You are already enrolled in this course!', 'info');
      return false;
    }
    if (!state.cart.includes(id)) {
      state.cart.push(id);
      writeStorageArray(CART_KEY, state.cart);
      syncCartToServer();
      emit();
      if (!silent) toast('Added to cart!', 'success');
      return true;
    }
    if (!silent) openCartDrawer();
    return false;
  }

  function removeFromCart(courseId) {
    const id = String(courseId || '').trim();
    state.cart = state.cart.filter((x) => x !== id);
    writeStorageArray(CART_KEY, state.cart);
    syncCartToServer();
    emit();
  }

  function clearCart() {
    state.cart = [];
    writeStorageArray(CART_KEY, []);
    syncCartToServer();
    emit();
  }

  async function toggleWishlist(courseId) {
    const id = String(courseId || '').trim();
    if (!id) return false;
    const exists = state.wishlist.includes(id);
    if (exists) {
      state.wishlist = state.wishlist.filter((x) => x !== id);
    } else {
      state.wishlist.push(id);
    }
    writeStorageArray(WISHLIST_KEY, state.wishlist);
    emit();

    if (state.user) {
      try {
        const res = await api('/api/courses/wishlist/toggle', {
          method: 'POST',
          body: JSON.stringify({ courseId: id })
        });
        state.wishlist = res.wishlist || state.wishlist;
        writeStorageArray(WISHLIST_KEY, state.wishlist);
        emit();
      } catch {
        // ignore network hiccup
      }
    }
    toast(exists ? 'Removed from wishlist.' : 'Saved to wishlist!', exists ? 'info' : 'success');
    return !exists;
  }

  /* =========================
     MINI CART DRAWER
  ========================= */
  function ensureCartDrawer() {
    if (document.getElementById('lms-cart-drawer')) return;
    const el = document.createElement('div');
    el.innerHTML = `
      <div id="lms-cart-drawer" class="cart-drawer" hidden aria-hidden="true">
        <div class="cart-drawer-backdrop" data-close-drawer></div>
        <aside class="cart-drawer-panel" role="dialog" aria-modal="true" aria-label="Shopping Cart">
          <div class="cart-drawer-head">
            <h3><i class="fa-solid fa-cart-shopping"></i> Your Cart (<span id="drawer-count">0</span>)</h3>
            <button type="button" class="lms-modal-close" data-close-drawer aria-label="Close cart">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <div class="cart-drawer-body" id="drawer-items"></div>
          <div class="cart-drawer-foot" id="drawer-foot"></div>
        </aside>
      </div>
    `;
    document.body.appendChild(el.firstElementChild);
    document.querySelectorAll('[data-close-drawer]').forEach((node) => {
      node.addEventListener('click', closeCartDrawer);
    });
  }

  function openCartDrawer() {
    ensureCartDrawer();
    renderMiniCart();
    const drawer = document.getElementById('lms-cart-drawer');
    drawer.hidden = false;
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCartDrawer() {
    const drawer = document.getElementById('lms-cart-drawer');
    if (!drawer) return;
    drawer.hidden = true;
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function renderMiniCart() {
    const countEl = document.getElementById('drawer-count');
    const bodyEl = document.getElementById('drawer-items');
    const footEl = document.getElementById('drawer-foot');
    if (!bodyEl || !footEl) return;

    if (countEl) countEl.textContent = String(state.cart.length);

    if (!state.cart.length) {
      bodyEl.innerHTML = `
        <div class="empty-state" style="padding:40px 16px;">
          <i class="fa-solid fa-bag-shopping" style="font-size:2rem;color:var(--text-muted);margin-bottom:10px;"></i>
          <p style="margin:0;">Your cart is empty.</p>
          <a href="courses.html" class="btn btn-outline btn-sm" style="margin-top:14px;">Explore Courses</a>
        </div>
      `;
      footEl.innerHTML = '';
      return;
    }

    const byId = new Map();
    state.coursesCache.forEach((c) => {
      byId.set(c.id, c);
      byId.set(c.slug, c);
    });

    let total = 0;
    bodyEl.innerHTML = state.cart
      .map((id) => {
        const course = byId.get(id);
        if (!course) {
          return `
            <div class="drawer-item">
              <div style="width:78px;height:52px;border-radius:8px;background:var(--surface);display:grid;place-items:center;"><i class="fa-solid fa-book"></i></div>
              <div><div class="drawer-item-title">${escapeHtml(id)}</div></div>
              <button type="button" class="lms-modal-close" data-drawer-remove="${escapeHtml(id)}" aria-label="Remove"><i class="fa-solid fa-trash-can"></i></button>
            </div>
          `;
        }
        const price = course.isFree ? 0 : Number(course.price) || 0;
        total += price;
        return `
          <div class="drawer-item">
            <img src="${escapeHtml(course.thumbnail)}" alt="${escapeHtml(course.title)}">
            <div>
              <a href="course.html?id=${encodeURIComponent(course.slug)}" class="drawer-item-title">${escapeHtml(course.title)}</a>
              <div class="drawer-item-price">${escapeHtml(formatINR(price, course.isFree))}</div>
            </div>
            <button type="button" class="lms-modal-close" data-drawer-remove="${escapeHtml(id)}" aria-label="Remove">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        `;
      })
      .join('');

    bodyEl.querySelectorAll('[data-drawer-remove]').forEach((btn) => {
      btn.addEventListener('click', () => removeFromCart(btn.dataset.drawerRemove));
    });

    footEl.innerHTML = `
      <div class="drawer-total-row">
        <span style="color:var(--text-secondary);">Estimated Total</span>
        <strong>${escapeHtml(formatINR(total))}</strong>
      </div>
      <a href="cart.html" class="btn btn-primary btn-block btn-lg">
        Go to Cart &amp; Checkout
        <i class="fa-solid fa-arrow-right"></i>
      </a>
    `;
  }

  /* =========================
     VIDEO / TRAILER MODAL
  ========================= */
  function ensureVideoModal() {
    if (document.getElementById('lms-video-modal')) return;
    const el = document.createElement('div');
    el.innerHTML = `
      <div id="lms-video-modal" class="lms-modal" hidden aria-hidden="true">
        <div class="lms-modal-backdrop" data-close-video></div>
        <div class="lms-modal-dialog video-dialog" role="dialog" aria-modal="true" aria-labelledby="video-modal-title">
          <div class="lms-modal-head" style="margin-bottom:14px;">
            <div>
              <span class="section-label" id="video-modal-label">COURSE TRAILER</span>
              <h2 id="video-modal-title" style="font-size:1.2rem;">Preview</h2>
            </div>
            <button type="button" class="lms-modal-close" data-close-video aria-label="Close video">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <div class="video-frame-wrap" id="video-modal-frame"></div>
        </div>
      </div>
    `;
    document.body.appendChild(el.firstElementChild);
    document.querySelectorAll('[data-close-video]').forEach((node) => {
      node.addEventListener('click', closeVideoModal);
    });
  }

  function openVideoModal({ title, label = 'COURSE TRAILER', youtubeId = '', videoUrl = '' }) {
    ensureVideoModal();
    const modal = document.getElementById('lms-video-modal');
    const titleEl = document.getElementById('video-modal-title');
    const labelEl = document.getElementById('video-modal-label');
    const frame = document.getElementById('video-modal-frame');
    titleEl.textContent = title || 'Course Preview';
    labelEl.textContent = label;

    const resolvedYt = youtubeId || extractYouTubeId(videoUrl);
    if (resolvedYt) {
      frame.innerHTML = `
        <iframe
          src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(resolvedYt)}?autoplay=1&rel=0&modestbranding=1"
          title="${escapeHtml(title || 'Video')}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
      `;
    } else if (videoUrl && /^https?:\/\//i.test(videoUrl)) {
      frame.innerHTML = `
        <video src="${escapeHtml(videoUrl)}" controls autoplay playsinline></video>
      `;
    } else {
      frame.innerHTML = `
        <div class="video-placeholder">
          <div>
            <i class="fa-solid fa-clapperboard"></i>
            <h3>Trailer Coming Soon</h3>
            <p style="color:var(--text-secondary);max-width:420px;margin:8px auto 0;">
              Add a YouTube trailer or preview lecture URL in Instructor Studio (<code>admin.html</code>) and it will play right here.
            </p>
          </div>
        </div>
      `;
    }

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeVideoModal() {
    const modal = document.getElementById('lms-video-modal');
    const frame = document.getElementById('video-modal-frame');
    if (frame) frame.innerHTML = '';
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* =========================
     RAZORPAY CHECKOUT
  ========================= */
  async function loadRazorpayScript() {
    if (state.razorpayScriptLoaded && global.Razorpay) return true;
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.async = true;
      s.onload = () => {
        state.razorpayScriptLoaded = true;
        resolve();
      };
      s.onerror = () => reject(new Error('Could not load Razorpay Checkout. Check your internet connection.'));
      document.head.appendChild(s);
    });
    return true;
  }

  async function checkoutCourses(courseIds, couponCode = '') {
    if (!state.user) {
      toast('Please sign in with Google or email to complete checkout.', 'info');
      openAuthModal('login');
      return { ok: false, reason: 'auth_required' };
    }

    const orderRes = await api('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ courseIds, couponCode: couponCode || undefined })
    });

    if (orderRes.freeEnrolled) {
      (orderRes.courseIds || []).forEach((id) => state.enrolledCourseIds.add(id));
      state.cart = state.cart.filter((id) => !(orderRes.courseIds || []).includes(id));
      writeStorageArray(CART_KEY, state.cart);
      emit();
      toast('Enrolled successfully! Enjoy your course.', 'success');
      return { ok: true, freeEnrolled: true, courseIds: orderRes.courseIds };
    }

    await loadRazorpayScript();

    return new Promise((resolve, reject) => {
      const options = {
        key: orderRes.keyId,
        amount: orderRes.amount,
        currency: orderRes.currency || 'INR',
        name: 'Mohd Saqib Academy',
        description:
          orderRes.items.length === 1
            ? orderRes.items[0].title
            : `${orderRes.items.length} courses bundle`,
        order_id: orderRes.orderId,
        prefill: orderRes.prefill || {},
        theme: { color: '#7c6cff' },
        handler: async (paymentResponse) => {
          try {
            const verifyRes = await api('/api/payments/verify', {
              method: 'POST',
              body: JSON.stringify(paymentResponse)
            });
            (verifyRes.courseIds || []).forEach((id) => state.enrolledCourseIds.add(id));
            state.cart = state.cart.filter((id) => !(verifyRes.courseIds || []).includes(id));
            writeStorageArray(CART_KEY, state.cart);
            emit();
            toast('Payment verified! Lifetime course access unlocked.', 'success');
            resolve({ ok: true, verified: true, courseIds: verifyRes.courseIds, paymentId: verifyRes.paymentId });
          } catch (verifyErr) {
            toast(verifyErr.message || 'Payment verification failed.', 'error');
            reject(verifyErr);
          }
        },
        modal: {
          ondismiss: () => resolve({ ok: false, dismissed: true })
        }
      };
      const rzp = new global.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        const msg = (resp && resp.error && resp.error.description) || 'Payment failed. Please try again.';
        toast(msg, 'error');
      });
      rzp.open();
    });
  }

  /* =========================
     BOOTSTRAP
  ========================= */
  async function init(activePage = 'courses') {
    renderHeader(activePage);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAuthModal();
        closeCartDrawer();
        closeVideoModal();
      }
    });

    try {
      const [cfg, me, catalog] = await Promise.allSettled([
        api('/api/auth/config'),
        api('/api/auth/me'),
        fetchCatalog()
      ]);
      if (cfg.status === 'fulfilled') state.config = cfg.value;
      const openModal = document.getElementById('lms-auth-modal');
      if (openModal && !openModal.hidden) {
        const setupNote = document.getElementById('auth-setup-note');
        if (setupNote) {
          setupNote.hidden = !(state.config && state.config.mongoConfigured === false);
        }
        renderGoogleButton();
      }
      if (me.status === 'fulfilled' && me.value.user) {
        applyAuthenticatedUser(me.value);
      }
      if (catalog.status === 'fulfilled' && Array.isArray(catalog.value.courses)) {
        state.coursesCache = catalog.value.courses;
      }
    } catch {
      // safe fallback
    }
    state.ready = true;
    emit();

    // Handle redirect-mode Google Sign-In feedback query params
    try {
      const qs = new URLSearchParams(window.location.search);
      const signedIn = qs.get('signed_in');
      const authError = qs.get('auth_error');
      if (signedIn || authError) {
        if (signedIn === 'google' && state.user) {
          let desiredReturn = '';
          try {
            desiredReturn = localStorage.getItem('ms_lms_return_to') || '';
            localStorage.removeItem('ms_lms_return_to');
          } catch {
            desiredReturn = '';
          }
          const here = `${window.location.pathname}${window.location.search}`
            .replace(/([?&])(signed_in|auth_error)=[^&]*/g, '')
            .replace(/\?&/, '?')
            .replace(/[?&]$/, '');
          if (
            desiredReturn &&
            desiredReturn.startsWith('/courses/') &&
            !desiredReturn.startsWith('//') &&
            desiredReturn !== here
          ) {
            const sep = desiredReturn.includes('?') ? '&' : '?';
            window.location.replace(`${desiredReturn}${sep}signed_in=google`);
            return state;
          }
          toast(`Signed in with Google as ${state.user.name}!`, 'success');
        } else if (authError) {
          toast(authError, 'error');
          openAuthModal('login');
          const errBox = document.getElementById('auth-error-box');
          if (errBox) {
            errBox.textContent = authError;
            errBox.hidden = false;
          }
        }
        qs.delete('signed_in');
        qs.delete('auth_error');
        const nextUrl = `${window.location.pathname}${qs.toString() ? `?${qs.toString()}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      }
    } catch {
      // ignore
    }

    return state;
  }

  global.LMS = {
    state,
    init,
    api,
    fetchCatalog,
    subscribe,
    toast,
    escapeHtml,
    formatINR,
    extractYouTubeId,
    renderStars,
    openAuthModal,
    closeAuthModal,
    openCartDrawer,
    closeCartDrawer,
    openVideoModal,
    closeVideoModal,
    addToCart,
    removeFromCart,
    clearCart,
    toggleWishlist,
    checkoutCourses,
    logout,
    toggleTheme,
    applyTheme
  };
})(window);
