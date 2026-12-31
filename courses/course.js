'use strict';

(function () {
  const pageState = {
    slug: new URLSearchParams(window.location.search).get('id') || '',
    course: null,
    reviews: [],
    myReview: null,
    appliedCoupon: null,
    selectedRating: 5
  };

  function setSeoMetadata(course) {
    document.title = `${course.title} | Mohd Saqib Academy`;
    const desc = course.subtitle || course.description || '';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);

    const setOg = (prop, content) => {
      let tag = document.querySelector(`meta[property="${prop}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('property', prop);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };
    setOg('og:title', `${course.title} | Mohd Saqib Academy`);
    setOg('og:description', desc);
    setOg('og:url', window.location.href);

    // JSON-LD Course schema for search engines & marketing
    const existingLd = document.getElementById('course-jsonld');
    if (existingLd) existingLd.remove();
    const ld = document.createElement('script');
    ld.id = 'course-jsonld';
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: course.title,
      description: desc,
      provider: {
        '@type': 'Person',
        name: 'Mohd Saqib',
        url: 'https://mohd-saqib-portfolio.vercel.app/'
      },
      offers: {
        '@type': 'Offer',
        price: course.isFree ? 0 : course.price,
        priceCurrency: course.currency || 'INR',
        availability: course.status === 'Published' ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder'
      }
    });
    document.head.appendChild(ld);
  }

  function renderPriceBlock() {
    const course = pageState.course;
    const el = document.getElementById('course-price');
    const isFree = Boolean(course.isFree) || Number(course.price) === 0;
    const esc = LMS.escapeHtml;

    if (isFree) {
      el.innerHTML = `<span class="price-current free">Free</span><span class="badge badge-free">₹0 Forever</span>`;
      return;
    }

    const basePrice = Number(course.price) || 0;
    const effective = pageState.appliedCoupon ? Math.max(0, basePrice - pageState.appliedCoupon.discount) : basePrice;
    const compare = pageState.appliedCoupon ? basePrice : Number(course.originalPrice) || 0;
    const pct = compare > effective ? Math.round(((compare - effective) / compare) * 100) : 0;

    el.innerHTML = `
      <span class="price-current ${effective === 0 ? 'free' : ''}">${esc(LMS.formatINR(effective))}</span>
      ${compare > effective ? `<span class="price-original">${esc(LMS.formatINR(compare))}</span>` : ''}
      ${pct > 0 ? `<span class="badge badge-discount">${pct}% off</span>` : ''}
    `;
  }

  function renderCtaButtons() {
    const course = pageState.course;
    const stack = document.getElementById('course-cta-stack');
    const couponSection = document.getElementById('coupon-section');
    const isFree = Boolean(course.isFree) || Number(course.price) === 0;
    const isComingSoon = String(course.status || '').toLowerCase() === 'coming soon';
    const isEnrolled =
      Boolean(course.enrolled) ||
      LMS.state.enrolledCourseIds.has(course.id) ||
      LMS.state.enrolledCourseIds.has(course.slug);
    const inCart = LMS.state.cart.includes(course.id) || LMS.state.cart.includes(course.slug);

    if (isEnrolled) {
      couponSection.hidden = true;
      stack.innerHTML = `
        <a href="learn.html?id=${encodeURIComponent(course.slug)}" class="btn btn-success btn-lg btn-block">
          <i class="fa-solid fa-play"></i> Go to Course Player
        </a>
        <div style="text-align:center;font-size:0.82rem;color:var(--success);font-weight:600;">
          <i class="fa-solid fa-circle-check"></i> You have lifetime access to this course
        </div>
      `;
      return;
    }

    if (isComingSoon) {
      couponSection.hidden = true;
      stack.innerHTML = `
        <button type="button" class="btn btn-outline btn-lg btn-block" disabled>
          <i class="fa-solid fa-clock"></i> Launching Soon
        </button>
        <button type="button" class="btn btn-primary btn-block" id="notify-wish-btn">
          <i class="fa-regular fa-heart"></i> Save to Wishlist
        </button>
      `;
      document.getElementById('notify-wish-btn').addEventListener('click', () => {
        LMS.toggleWishlist(course.id);
      });
      return;
    }

    if (isFree) {
      couponSection.hidden = true;
      stack.innerHTML = `
        <button type="button" class="btn btn-success btn-lg btn-block" id="enroll-free-btn">
          <i class="fa-solid fa-bolt"></i> Enroll for Free
        </button>
      `;
      document.getElementById('enroll-free-btn').addEventListener('click', async (e) => {
        if (!LMS.state.user) {
          LMS.toast('Sign in free with Google or email to unlock this course!', 'info');
          LMS.openAuthModal('login');
          return;
        }
        e.currentTarget.disabled = true;
        e.currentTarget.textContent = 'Enrolling...';
        try {
          await LMS.api(`/api/courses/${encodeURIComponent(course.slug)}/enroll-free`, { method: 'POST' });
          LMS.state.enrolledCourseIds.add(course.id);
          course.enrolled = true;
          LMS.toast('Enrolled! Launching course player...', 'success');
          setTimeout(() => {
            window.location.href = `learn.html?id=${encodeURIComponent(course.slug)}`;
          }, 500);
        } catch (err) {
          LMS.toast(err.message, 'error');
          renderCtaButtons();
        }
      });
      return;
    }

    couponSection.hidden = false;
    stack.innerHTML = `
      <button type="button" class="btn btn-primary btn-lg btn-block" id="buy-now-btn">
        <i class="fa-solid fa-lock"></i> Buy Now — ${LMS.escapeHtml(LMS.formatINR(pageState.appliedCoupon ? Math.max(0, course.price - pageState.appliedCoupon.discount) : course.price))}
      </button>
      ${
        inCart
          ? `<a href="cart.html" class="btn btn-outline btn-lg btn-block"><i class="fa-solid fa-cart-shopping"></i> Go to Cart</a>`
          : `<button type="button" class="btn btn-outline btn-lg btn-block" id="add-to-cart-btn"><i class="fa-solid fa-cart-plus"></i> Add to Cart</button>`
      }
    `;

    document.getElementById('buy-now-btn').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      try {
        const res = await LMS.checkoutCourses(
          [course.id],
          pageState.appliedCoupon ? pageState.appliedCoupon.code : ''
        );
        if (res && res.ok) {
          course.enrolled = true;
          setTimeout(() => {
            window.location.href = `learn.html?id=${encodeURIComponent(course.slug)}`;
          }, 700);
        }
      } catch (err) {
        LMS.toast(err.message, 'error');
      } finally {
        btn.disabled = false;
      }
    });

    const addCartBtn = document.getElementById('add-to-cart-btn');
    if (addCartBtn) {
      addCartBtn.addEventListener('click', () => {
        LMS.addToCart(course.id);
      });
    }
  }

  function renderWishlistButton() {
    const btn = document.getElementById('wishlist-btn');
    if (!btn || !pageState.course) return;
    const wished =
      LMS.state.wishlist.includes(pageState.course.id) ||
      LMS.state.wishlist.includes(pageState.course.slug);
    btn.innerHTML = `<i class="${wished ? 'fa-solid' : 'fa-regular'} fa-heart" style="${wished ? 'color:#ff6b8b' : ''}"></i> ${wished ? 'Saved' : 'Wishlist'}`;
  }

  function renderCurriculum(course) {
    const esc = LMS.escapeHtml;
    const sections = Array.isArray(course.curriculum) ? course.curriculum : [];
    const totalLectures = sections.reduce((sum, s) => sum + ((s.lectures || []).length), 0);
    const isEnrolled =
      Boolean(course.enrolled) ||
      LMS.state.enrolledCourseIds.has(course.id) ||
      LMS.state.enrolledCourseIds.has(course.slug);

    document.getElementById('curriculum-summary').textContent =
      `${sections.length} sections • ${totalLectures || course.lectures} lectures • ${course.duration || 'Self-paced'}`;

    const container = document.getElementById('curriculum-list');
    container.innerHTML = sections
      .map((sec, idx) => {
        const list = Array.isArray(sec.lectures) ? sec.lectures : [];
        return `
          <div class="curr-section ${idx === 0 ? 'open' : ''}">
            <button type="button" class="curr-head" aria-expanded="${idx === 0}">
              <span class="curr-head-left">
                <i class="fa-solid fa-chevron-down curr-chevron"></i>
                <span>${esc(sec.title)}</span>
              </span>
              <span class="curr-count">${list.length} ${list.length === 1 ? 'lecture' : 'lectures'}</span>
            </button>
            <div class="curr-lectures">
              ${list
                .map((lec) => {
                  const canPreview = Boolean(lec.isPreview) || isEnrolled;
                  return `
                    <div class="curr-lecture ${canPreview ? 'preview-able' : ''}">
                      <div class="curr-lecture-left">
                        <i class="fa-solid ${canPreview ? 'fa-circle-play' : 'fa-lock'}"></i>
                        <span>${esc(lec.title)}</span>
                      </div>
                      <div class="curr-lecture-right">
                        ${
                          isEnrolled
                            ? `<a href="learn.html?id=${encodeURIComponent(course.slug)}&lesson=${encodeURIComponent(lec.id)}" class="preview-link">Watch</a>`
                            : lec.isPreview
                              ? `<button type="button" class="preview-link" data-preview-lec="${esc(lec.id)}">Preview</button>`
                              : ''
                        }
                        ${lec.duration ? `<span class="curr-duration">${esc(lec.duration)}</span>` : ''}
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('.curr-head').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = btn.closest('.curr-section');
        const open = sec.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(open));
      });
    });

    container.querySelectorAll('[data-preview-lec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lid = btn.dataset.previewLec;
        let found = null;
        sections.forEach((s) => {
          (s.lectures || []).forEach((l) => {
            if (l.id === lid) found = l;
          });
        });
        if (!found) return;
        LMS.openVideoModal({
          title: found.title,
          label: 'FREE PREVIEW LECTURE',
          youtubeId: found.youtubeId,
          videoUrl: found.videoUrl
        });
      });
    });

    const toggleAllBtn = document.getElementById('toggle-all-sections');
    let allOpen = false;
    toggleAllBtn.onclick = () => {
      allOpen = !allOpen;
      container.querySelectorAll('.curr-section').forEach((sec) => {
        sec.classList.toggle('open', allOpen);
        const h = sec.querySelector('.curr-head');
        if (h) h.setAttribute('aria-expanded', String(allOpen));
      });
      toggleAllBtn.textContent = allOpen ? 'Collapse all sections' : 'Expand all sections';
    };
  }

  function renderReviews() {
    const esc = LMS.escapeHtml;
    const course = pageState.course;
    const isEnrolled =
      Boolean(course.enrolled) ||
      LMS.state.enrolledCourseIds.has(course.id) ||
      LMS.state.enrolledCourseIds.has(course.slug);

    const formWrap = document.getElementById('review-form-wrap');
    formWrap.hidden = !isEnrolled;

    document.getElementById('reviews-summary').innerHTML = LMS.renderStars(course.rating, course.reviewCount);

    const list = document.getElementById('reviews-list');
    if (!pageState.reviews.length) {
      list.innerHTML = `<div class="empty-state" style="padding:28px;">No written reviews yet. ${isEnrolled ? 'Be the first to review!' : 'Enroll to leave the first review!'}</div>`;
      return;
    }

    list.innerHTML = pageState.reviews
      .map(
        (r) => `
          <article class="review-card">
            <div class="review-head">
              <div class="review-author">
                <span class="lms-avatar" style="width:34px;height:34px;font-size:0.75rem;">${esc((r.userName || 'S').slice(0, 2).toUpperCase())}</span>
                <div>
                  <strong>${esc(r.userName || 'Student')}</strong>
                  <div style="font-size:0.75rem;color:var(--text-muted);">${new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</div>
                </div>
              </div>
              ${LMS.renderStars(r.rating)}
            </div>
            ${r.comment ? `<p>${esc(r.comment)}</p>` : ''}
          </article>
        `
      )
      .join('');
  }

  function renderCourse() {
    const esc = LMS.escapeHtml;
    const course = pageState.course;
    setSeoMetadata(course);

    document.getElementById('course-cat-crumb').textContent = course.category;
    document.getElementById('course-title-crumb').textContent = course.shortTitle || course.title;
    document.getElementById('course-title').textContent = course.title;
    document.getElementById('course-subtitle').textContent = course.subtitle || course.description;
    document.getElementById('course-thumbnail').src = course.thumbnail;
    document.getElementById('course-thumbnail').alt = course.title;

    const badges = [];
    if (course.isFree || Number(course.price) === 0) badges.push('<span class="badge badge-free">Free Course</span>');
    if (course.bestseller) badges.push('<span class="badge badge-bestseller">Bestseller</span>');
    if (course.featured) badges.push('<span class="badge badge-featured">Featured</span>');
    if (String(course.status).toLowerCase() === 'coming soon') badges.push('<span class="badge badge-soon">Coming Soon</span>');
    document.getElementById('course-badges').innerHTML = badges.join('');

    document.getElementById('course-rating').innerHTML = LMS.renderStars(course.rating, course.reviewCount);
    document.getElementById('course-students').textContent = `${Number(course.enrollmentCount || 0).toLocaleString('en-IN')} students enrolled`;
    document.getElementById('course-updated').innerHTML = `<i class="fa-solid fa-rotate"></i> Updated ${esc(course.updatedAtLabel || 'Recently')}`;
    document.getElementById('course-language').innerHTML = `<i class="fa-solid fa-globe"></i> ${esc(course.language || 'English')}`;
    document.getElementById('course-level').innerHTML = `<i class="fa-solid fa-signal"></i> ${esc(course.level || 'All Levels')}`;

    document.getElementById('course-tags').innerHTML = (course.tags || [])
      .map((t) => `<span class="cd-tag">${esc(t)}</span>`)
      .join('');

    document.getElementById('course-includes').innerHTML = [
      `<li><i class="fa-solid fa-video"></i> ${esc(course.duration || 'Self-paced')} video curriculum (${esc(course.lectures)} lectures)</li>`,
      `<li><i class="fa-solid fa-infinity"></i> Full lifetime access &amp; future updates</li>`,
      `<li><i class="fa-solid fa-file-arrow-down"></i> Starter code &amp; downloadable resources</li>`,
      `<li><i class="fa-solid fa-mobile-screen"></i> Access on mobile, tablet &amp; desktop</li>`,
      `<li><i class="fa-solid fa-certificate"></i> Certificate of completion</li>`
    ].join('');

    document.getElementById('learning-outcomes').innerHTML = (course.learningOutcomes || [])
      .map((item) => `<div class="outcome-item"><i class="fa-solid fa-check"></i><span>${esc(item)}</span></div>`)
      .join('');

    document.getElementById('course-requirements').innerHTML = (course.requirements || [])
      .map((item) => `<li>${esc(item)}</li>`)
      .join('');

    const paras = String(course.fullDescription || course.description || '')
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    document.getElementById('course-full-description').innerHTML = paras
      .map((p) => `<p>${esc(p)}</p>`)
      .join('');

    // Share links for YouTube / social marketing
    const shareUrl = window.location.href;
    const shareText = `Check out "${course.title}" by Mohd Saqib!`;
    document.getElementById('share-wa-btn').href = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
    document.getElementById('share-li-btn').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;

    renderPriceBlock();
    renderCtaButtons();
    renderWishlistButton();
    renderCurriculum(course);
    renderReviews();

    document.getElementById('course-loading').hidden = true;
    document.getElementById('course-error').hidden = true;
    document.getElementById('course-content').hidden = false;
  }

  function wireEvents() {
    document.getElementById('watch-trailer-btn').addEventListener('click', () => {
      const c = pageState.course;
      if (!c) return;
      LMS.openVideoModal({
        title: c.title,
        label: 'COURSE TRAILER',
        youtubeId: c.trailerYoutubeId,
        videoUrl: c.trailerUrl
      });
    });

    document.getElementById('wishlist-btn').addEventListener('click', () => {
      if (!pageState.course) return;
      LMS.toggleWishlist(pageState.course.id);
    });

    document.getElementById('share-copy-btn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        LMS.toast('Course link copied! Ready to share.', 'success');
      } catch {
        LMS.toast(window.location.href, 'info');
      }
    });

    document.getElementById('coupon-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('coupon-input');
      const feedback = document.getElementById('coupon-feedback');
      const code = input.value.trim().toUpperCase();
      if (!code || !pageState.course) return;
      feedback.hidden = false;
      feedback.className = 'cd-coupon-feedback';
      feedback.textContent = 'Checking coupon...';
      try {
        const res = await LMS.api('/api/payments/validate-coupon', {
          method: 'POST',
          body: JSON.stringify({ code, courseIds: [pageState.course.id] })
        });
        pageState.appliedCoupon = res;
        feedback.className = 'cd-coupon-feedback ok';
        feedback.textContent = `✓ ${res.code} applied — you save ${LMS.formatINR(res.discount)}!`;
        renderPriceBlock();
        renderCtaButtons();
      } catch (err) {
        pageState.appliedCoupon = null;
        feedback.className = 'cd-coupon-feedback err';
        feedback.textContent = err.message;
        renderPriceBlock();
        renderCtaButtons();
      }
    });

    const starBtns = document.querySelectorAll('#star-picker button');
    const paintStars = (val) => {
      starBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.star) <= val));
    };
    paintStars(pageState.selectedRating);
    starBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        pageState.selectedRating = Number(btn.dataset.star);
        paintStars(pageState.selectedRating);
      });
    });

    document.getElementById('review-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('review-submit-btn');
      btn.disabled = true;
      try {
        const res = await LMS.api(`/api/courses/${encodeURIComponent(pageState.course.slug)}/reviews`, {
          method: 'POST',
          body: JSON.stringify({
            rating: pageState.selectedRating,
            comment: document.getElementById('review-comment').value.trim()
          })
        });
        pageState.course.rating = res.rating;
        pageState.course.reviewCount = res.reviewCount;
        LMS.toast('Thanks for your review!', 'success');
        const detail = await LMS.api(`/api/courses/${encodeURIComponent(pageState.course.slug)}`);
        pageState.reviews = detail.reviews || [];
        renderReviews();
        document.getElementById('course-rating').innerHTML = LMS.renderStars(res.rating, res.reviewCount);
      } catch (err) {
        LMS.toast(err.message, 'error');
      } finally {
        btn.disabled = false;
      }
    });
  }

  async function boot() {
    await LMS.init('courses');
    if (!pageState.slug) {
      document.getElementById('course-loading').hidden = true;
      document.getElementById('course-error').hidden = false;
      return;
    }

    try {
      const data = await LMS.api(`/api/courses/${encodeURIComponent(pageState.slug)}`);
      pageState.course = data.course;
      pageState.reviews = data.reviews || [];
      pageState.myReview = data.myReview || null;
    } catch {
      // Fallback to static courses-data.json
      const fallback = (LMS.state.coursesCache || []).find(
        (c) => c.slug === pageState.slug || c.id === pageState.slug
      );
      if (!fallback) {
        document.getElementById('course-loading').hidden = true;
        document.getElementById('course-error').hidden = false;
        return;
      }
      pageState.course = fallback;
    }

    wireEvents();
    renderCourse();

    LMS.subscribe(() => {
      if (!pageState.course) return;
      renderCtaButtons();
      renderWishlistButton();
      renderCurriculum(pageState.course);
      renderReviews();
    });
  }

  boot();
})();
