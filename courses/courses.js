'use strict';

(function () {
  const filterState = {
    category: 'all',
    price: 'all',
    sort: 'featured',
    search: '',
    courses: []
  };

  const DOM = {
    grid: document.getElementById('courses-grid'),
    empty: document.getElementById('empty-state'),
    count: document.getElementById('course-count'),
    search: document.getElementById('course-search'),
    sort: document.getElementById('course-sort'),
    catPills: document.getElementById('category-pills'),
    pricePills: document.querySelectorAll('.price-pill'),
    resetBtn: document.getElementById('reset-filters-btn'),
    spotlightImg: document.getElementById('spotlight-img'),
    spotlightTitle: document.getElementById('spotlight-title'),
    spotlightSub: document.getElementById('spotlight-sub'),
    spotlightPrice: document.getElementById('spotlight-price'),
    spotlightLink: document.getElementById('spotlight-link'),
    spotlightPlay: document.getElementById('spotlight-play-btn')
  };

  function getFilteredCourses() {
    const q = filterState.search.trim().toLowerCase();
    let list = [...filterState.courses];

    if (filterState.category !== 'all') {
      list = list.filter((c) => c.category.toLowerCase() === filterState.category.toLowerCase());
    }
    if (filterState.price === 'free') {
      list = list.filter((c) => c.isFree || Number(c.price) === 0);
    } else if (filterState.price === 'paid') {
      list = list.filter((c) => !c.isFree && Number(c.price) > 0);
    }
    if (q) {
      list = list.filter((c) => {
        const hay = [c.title, c.subtitle, c.description, c.category, c.level, ...(c.tags || [])]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }

    switch (filterState.sort) {
      case 'price-asc':
        list.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price-desc':
        list.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'rating':
        list.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
        break;
      case 'students':
        list.sort((a, b) => (Number(b.enrollmentCount) || 0) - (Number(a.enrollmentCount) || 0));
        break;
      default:
        list.sort(
          (a, b) =>
            Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
            Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)) ||
            (Number(b.enrollmentCount) || 0) - (Number(a.enrollmentCount) || 0)
        );
    }
    return list;
  }

  function renderCategoryPills(courses) {
    const categories = Array.from(new Set(courses.map((c) => c.category).filter(Boolean))).sort();
    DOM.catPills.innerHTML = [
      `<button type="button" class="cat-pill ${filterState.category === 'all' ? 'active' : ''}" data-category="all">All Topics</button>`,
      ...categories.map(
        (cat) =>
          `<button type="button" class="cat-pill ${filterState.category === cat ? 'active' : ''}" data-category="${LMS.escapeHtml(cat)}">${LMS.escapeHtml(cat)}</button>`
      )
    ].join('');

    DOM.catPills.querySelectorAll('.cat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterState.category = btn.dataset.category || 'all';
        DOM.catPills.querySelectorAll('.cat-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderGrid();
      });
    });
  }

  function hydrateSpotlight(courses) {
    const featured = courses.find((c) => c.featured && c.status === 'Published') || courses[0];
    if (!featured) return;
    DOM.spotlightImg.src = featured.thumbnail;
    DOM.spotlightImg.alt = featured.title;
    DOM.spotlightTitle.textContent = featured.title;
    DOM.spotlightSub.textContent = featured.subtitle || featured.description;
    DOM.spotlightLink.href = `course.html?id=${encodeURIComponent(featured.slug)}`;
    DOM.spotlightPrice.innerHTML = featured.isFree
      ? `<span class="price-current free">Free</span>`
      : `
          <span class="price-current">${LMS.escapeHtml(LMS.formatINR(featured.price))}</span>
          ${featured.originalPrice > featured.price ? `<span class="price-original">${LMS.escapeHtml(LMS.formatINR(featured.originalPrice))}</span>` : ''}
          ${featured.discountPercent ? `<span class="badge badge-discount">${featured.discountPercent}% off</span>` : ''}
        `;
    DOM.spotlightPlay.onclick = () => {
      LMS.openVideoModal({
        title: featured.title,
        label: 'COURSE TRAILER',
        youtubeId: featured.trailerYoutubeId,
        videoUrl: featured.trailerUrl
      });
    };
  }

  function renderCard(course) {
    const esc = LMS.escapeHtml;
    const isComingSoon = String(course.status || '').toLowerCase() === 'coming soon';
    const isEnrolled = LMS.state.enrolledCourseIds.has(course.id) || LMS.state.enrolledCourseIds.has(course.slug) || Boolean(course.enrolled);
    const isFree = Boolean(course.isFree) || Number(course.price) === 0;
    const inCart = LMS.state.cart.includes(course.id) || LMS.state.cart.includes(course.slug);
    const wished = LMS.state.wishlist.includes(course.id) || LMS.state.wishlist.includes(course.slug);
    const detailUrl = `course.html?id=${encodeURIComponent(course.slug)}`;

    const badges = [];
    if (isEnrolled) badges.push('<span class="badge badge-enrolled"><i class="fa-solid fa-check"></i> Enrolled</span>');
    else if (isComingSoon) badges.push('<span class="badge badge-soon">Coming Soon</span>');
    else if (isFree) badges.push('<span class="badge badge-free">Free</span>');
    else if (course.bestseller) badges.push('<span class="badge badge-bestseller">Bestseller</span>');
    else if (course.featured) badges.push('<span class="badge badge-featured">Featured</span>');

    let primaryBtn;
    if (isEnrolled) {
      primaryBtn = `<a href="learn.html?id=${encodeURIComponent(course.slug)}" class="btn btn-success btn-sm"><i class="fa-solid fa-play"></i> Continue Learning</a>`;
    } else if (isComingSoon) {
      primaryBtn = `<a href="${detailUrl}" class="btn btn-outline btn-sm">View Details</a>`;
    } else if (isFree) {
      primaryBtn = `<button type="button" class="btn btn-success btn-sm" data-enroll-free="${esc(course.slug)}"><i class="fa-solid fa-bolt"></i> Enroll Free</button>`;
    } else if (inCart) {
      primaryBtn = `<a href="cart.html" class="btn btn-outline btn-sm"><i class="fa-solid fa-cart-shopping"></i> Go to Cart</a>`;
    } else {
      primaryBtn = `<button type="button" class="btn btn-primary btn-sm" data-add-cart="${esc(course.id)}"><i class="fa-solid fa-cart-plus"></i> Add to Cart</button>`;
    }

    return `
      <article class="course-card">
        <div class="card-thumb-wrap">
          <a href="${detailUrl}">
            <img src="${esc(course.thumbnail)}" alt="${esc(course.title)}" loading="lazy">
          </a>
          <div class="card-badges-tl">${badges.join('')}</div>
          <button
            type="button"
            class="card-wish-btn ${wished ? 'active' : ''}"
            data-toggle-wish="${esc(course.id)}"
            aria-label="${wished ? 'Remove from wishlist' : 'Save to wishlist'}"
            title="${wished ? 'Saved in wishlist' : 'Save to wishlist'}"
          >
            <i class="${wished ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
          </button>
          ${
            course.trailerUrl || course.previewCount > 0
              ? `
                <button type="button" class="card-trailer-overlay" data-watch-trailer="${esc(course.slug)}">
                  <i class="fa-solid fa-play"></i> Trailer
                </button>
              `
              : ''
          }
        </div>

        <div class="card-body">
          <div class="card-cat-row">
            <span>${esc(course.category)}</span>
            <span>${esc(course.level)}</span>
          </div>
          <h3 class="card-title"><a href="${detailUrl}">${esc(course.title)}</a></h3>
          <div class="card-instructor">Mohd Saqib</div>

          <div class="card-rating-row">
            ${LMS.renderStars(course.rating, course.reviewCount)}
            ${course.enrollmentCount > 0 ? `<span class="card-students">${Number(course.enrollmentCount).toLocaleString('en-IN')} students</span>` : ''}
          </div>

          <div class="card-meta-chips">
            <span><i class="fa-solid fa-video"></i> ${esc(course.lectures)} lectures</span>
            ${course.duration ? `<span><i class="fa-regular fa-clock"></i> ${esc(course.duration)}</span>` : ''}
          </div>

          <div class="card-footer">
            <div class="card-price-row">
              <div class="price-block">
                ${
                  isFree
                    ? '<span class="price-current free">Free</span>'
                    : `<span class="price-current">${esc(LMS.formatINR(course.price))}</span>`
                }
                ${
                  !isFree && course.originalPrice > course.price
                    ? `<span class="price-original">${esc(LMS.formatINR(course.originalPrice))}</span>`
                    : ''
                }
              </div>
              ${
                !isFree && course.discountPercent > 0
                  ? `<span class="badge badge-discount">${course.discountPercent}% off</span>`
                  : ''
              }
            </div>

            <div class="card-actions">
              ${primaryBtn}
              <a href="${detailUrl}" class="btn btn-outline btn-sm" title="View Course Details" aria-label="View Course Details">
                <i class="fa-solid fa-arrow-right"></i>
              </a>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderGrid() {
    const list = getFilteredCourses();
    DOM.count.textContent = `${list.length} ${list.length === 1 ? 'course' : 'courses'}`;

    if (!list.length) {
      DOM.grid.innerHTML = '';
      DOM.empty.hidden = false;
      return;
    }

    DOM.empty.hidden = true;
    DOM.grid.innerHTML = list.map(renderCard).join('');

    DOM.grid.querySelectorAll('[data-add-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        LMS.addToCart(btn.dataset.addCart);
      });
    });

    DOM.grid.querySelectorAll('[data-toggle-wish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        LMS.toggleWishlist(btn.dataset.toggleWish);
      });
    });

    DOM.grid.querySelectorAll('[data-watch-trailer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const course = filterState.courses.find((c) => c.slug === btn.dataset.watchTrailer);
        if (!course) return;
        LMS.openVideoModal({
          title: course.title,
          label: 'COURSE TRAILER',
          youtubeId: course.trailerYoutubeId,
          videoUrl: course.trailerUrl
        });
      });
    });

    DOM.grid.querySelectorAll('[data-enroll-free]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const slug = btn.dataset.enrollFree;
        if (!LMS.state.user) {
          LMS.toast('Sign in free with Google or email to enroll!', 'info');
          LMS.openAuthModal('login');
          return;
        }
        btn.disabled = true;
        try {
          await LMS.api(`/api/courses/${encodeURIComponent(slug)}/enroll-free`, { method: 'POST' });
          LMS.state.enrolledCourseIds.add(slug);
          LMS.toast('Enrolled in free course! Opening player...', 'success');
          setTimeout(() => {
            window.location.href = `learn.html?id=${encodeURIComponent(slug)}`;
          }, 600);
        } catch (err) {
          LMS.toast(err.message, 'error');
          btn.disabled = false;
        }
      });
    });
  }

  function initEvents() {
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get('q');
    if (initialQ) {
      filterState.search = initialQ;
      DOM.search.value = initialQ;
    }

    DOM.search.addEventListener('input', (e) => {
      filterState.search = e.target.value;
      renderGrid();
    });

    DOM.sort.addEventListener('change', (e) => {
      filterState.sort = e.target.value;
      renderGrid();
    });

    DOM.pricePills.forEach((pill) => {
      pill.addEventListener('click', () => {
        filterState.price = pill.dataset.price || 'all';
        DOM.pricePills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        renderGrid();
      });
    });

    DOM.resetBtn.addEventListener('click', () => {
      filterState.category = 'all';
      filterState.price = 'all';
      filterState.search = '';
      filterState.sort = 'featured';
      DOM.search.value = '';
      DOM.sort.value = 'featured';
      DOM.pricePills.forEach((p) => p.classList.toggle('active', p.dataset.price === 'all'));
      renderCategoryPills(filterState.courses);
      renderGrid();
    });

    const promoDismiss = document.getElementById('promo-dismiss');
    if (promoDismiss) {
      promoDismiss.addEventListener('click', () => {
        document.getElementById('promo-strip').hidden = true;
      });
    }

    const copyBtn = document.getElementById('copy-promo-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(copyBtn.dataset.code);
          LMS.toast(`Coupon ${copyBtn.dataset.code} copied! Apply it at checkout.`, 'success');
        } catch {
          LMS.toast(`Use coupon code: ${copyBtn.dataset.code}`, 'info');
        }
      });
    }
  }

  async function boot() {
    initEvents();
    await LMS.init('courses');
    filterState.courses = LMS.state.coursesCache || [];
    if (!filterState.courses.length) {
      const catalog = await LMS.fetchCatalog();
      filterState.courses = catalog.courses || [];
    }
    renderCategoryPills(filterState.courses);
    hydrateSpotlight(filterState.courses);
    renderGrid();

    LMS.subscribe(() => {
      renderGrid();
    });
  }

  boot();
})();
