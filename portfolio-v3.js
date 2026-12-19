/* ==========================================================================
   PORTFOLIO-V3.JS — Interactive Engineering Portfolio Enhancements
   - Engineering Analytics Dashboard (live /api/portfolio-stats & /api/health)
   - SVG Credit Velocity Chart & GATE Progression Bars
   - Project Explorer (filters, search, Case-Study Modal)
   - Academic Course Explorer (search, institution tabs, compact toggle)
   - Global Command Palette (Ctrl+K / Cmd+K)
   - Scroll-Spy active highlight on sticky quick-jump bar
   ========================================================================== */
(function () {
  'use strict';

  const PROJECT_CASE_STUDIES = {
    'sevapath': {
      title: 'SevaPath — Guided Preparation for Aadhaar Visits',
      category: 'Full-Stack',
      badge: 'Sep 2026 | BSMS4002',
      summary: 'A Design-Thinking civic-tech web app guiding citizens through exact document checklists before visiting an Aadhaar Seva Kendra, eliminating repeat trips and rejected applications.',
      liveUrl: 'https://sevapath-five.vercel.app',
      repoUrl: 'https://github.com/24f1001940/sevapath',
      metrics: [
        ['24 / 25', 'GP1 Evaluation Score'],
        ['25 / 25', 'GP2 Evaluation Score'],
        ['Live', 'Vercel Production']
      ],
      highlights: [
        'Translated real citizen pain points into a step-by-step interactive preparation flow.',
        'Covers demographic, address, and biometric update categories with clear verification rules.',
        'Responsive mobile-first UI optimized for quick pre-visit checklist usage.'
      ],
      stack: ['Design Thinking', 'Civic Tech', 'Web App', 'Vercel']
    },
    'queue-analytics': {
      title: 'Vision-Based Queue Analytics System',
      category: 'AI / ML / CV',
      badge: 'Jan 2026 - May 2026 | Major Project',
      summary: 'Automated real-time crowd and queue density estimator built with YOLOv8 person detection, multi-object tracking, and ROI counting from CCTV streams.',
      liveUrl: 'https://majorproject-ashy.vercel.app',
      repoUrl: 'https://github.com/24f1001940/major_project_jmi',
      metrics: [
        ['93.3%', 'mAP@0.5 Accuracy'],
        ['ShanghaiTech', 'Benchmark Dataset'],
        ['Live', 'Web Dashboard']
      ],
      highlights: [
        'Detects and tracks people across queue regions of interest (ROI) to estimate wait times.',
        'Benchmarked under dense crowd conditions and packaged with an interactive dashboard.',
        'B.Tech Computer Engineering Major Project at Jamia Millia Islamia.'
      ],
      stack: ['Python', 'YOLOv8', 'OpenCV', 'Streamlit', 'Deep Learning']
    },
    'eventflow': {
      title: 'EventFlow — Rental Operations Platform',
      category: 'Full-Stack',
      badge: 'Feb 2026 - Apr 2026 | IITM Capstone',
      summary: 'Scalable monorepo operations platform managing sound & light rental inventory, bookings, RBAC workflows, and billing across 18+ relational tables.',
      liveUrl: 'https://se-project-main-fresh.vercel.app',
      repoUrl: '',
      metrics: [
        ['18+', 'Database Tables'],
        ['12+', 'Type-Safe oRPC Routers'],
        ['114', 'Automated Vitest Tests']
      ],
      highlights: [
        'Role-based access control (Admin, Manager, Staff) powered by Better Auth.',
        'End-to-end type safety using oRPC and Drizzle ORM inside a Bun monorepo.',
        'Built collaboratively using agile Scrum sprints and automated testing.'
      ],
      stack: ['React 19', 'Tailwind v4', 'Bun', 'oRPC', 'Drizzle ORM']
    },
    'vqa': {
      title: 'Visual Question Answering (VQA) — Image & Video',
      category: 'AI / ML / CV',
      badge: 'Oct 2025 - Nov 2025 | Minor Project',
      summary: 'Unified multimodal deep learning pipeline answering natural-language questions over both images and videos using BLIP (ViT + BERT) fusion.',
      liveUrl: 'https://img-vqa-model.vercel.app',
      repoUrl: 'https://github.com/24f1001940/vqa_minor_project_2025-26',
      metrics: [
        ['~62%', 'VQAv2 Accuracy'],
        ['BLIP', 'ViT + BERT Fusion'],
        ['Live', 'Web Dashboard']
      ],
      highlights: [
        'Extracts video keyframes via OpenCV and aggregates confidence-weighted answers.',
        'Provides an interactive frontend for live multimodal experimentation.',
        'B.Tech Minor Project at Jamia Millia Islamia (2025–26).'
      ],
      stack: ['Python', 'PyTorch', 'BLIP', 'Hugging Face', 'OpenCV', 'Flask']
    },
    'tds-solver': {
      title: 'TDS Solver — LLM API for Assignment Questions',
      category: 'AI / ML / CV',
      badge: 'Feb 2025 | IIT Madras TDS',
      summary: 'Production REST API that accepts natural-language assignment prompts and uploaded files, returning structured answers via GPT-4o-mini inference.',
      liveUrl: 'https://tds-project-2-2025-8c5a.vercel.app',
      repoUrl: 'https://github.com/24f1001940/tds-project-2-2025',
      metrics: [
        ['100%', '5 Graded Sets Accuracy'],
        ['REST API', 'Structured JSON'],
        ['Live', 'Vercel Endpoint']
      ],
      highlights: [
        'Handles multipart file uploads and parses CSV/Excel/data attachments automatically.',
        'Deployed serverless on Vercel for low-latency automated evaluation.'
      ],
      stack: ['Python', 'FastAPI', 'GPT-4o-mini', 'REST API', 'Vercel']
    },
    'canteen': {
      title: 'Jamia Canteen Management System',
      category: 'Full-Stack',
      badge: 'May 2024 | JMI DBMS',
      summary: 'Order management and live inventory platform designed to coordinate dining workflows across 4 parallel canteens.',
      liveUrl: 'https://projectdbms2024.vercel.app',
      repoUrl: 'https://github.com/24f1001940/projectdbms2024',
      metrics: [
        ['4', 'Parallel Canteens'],
        ['MySQL', 'Relational Schema'],
        ['Live', 'Vercel Demo']
      ],
      highlights: [
        'Real-time order queues, inventory tracking, and normalized MySQL database design.',
        'Built collaboratively for the Jamia Millia Islamia DBMS capstone.'
      ],
      stack: ['Node.js', 'Express.js', 'MySQL', 'Bootstrap', 'JavaScript']
    },
    'mujahid-pos': {
      title: 'Business Optimization & Mujahid Electronics POS',
      category: 'Data & Research',
      badge: 'BDM Capstone + Live POS',
      summary: 'Digitized 30+ days of real retail sales and inventory records to uncover SKU margin leaks — evolved into a deployed Next.js Point-of-Sale web application.',
      liveUrl: 'https://mujahid-electronics-next.vercel.app',
      repoUrl: 'https://github.com/24f1001940/mujahid-electronic-goods-app',
      metrics: [
        ['30+ Days', 'Sales Digitized'],
        ['Next.js', 'Live POS App'],
        ['BDM', 'IITM Capstone']
      ],
      highlights: [
        'Analyzed fast-moving vs slow-moving electronics inventory with Python, Pandas, and Excel.',
        'Shipped a real usable POS interface for tracking sales and electronics goods.'
      ],
      stack: ['Next.js', 'Python', 'Pandas', 'Excel', 'Matplotlib']
    },
    'quizmaster': {
      title: 'Quiz Master V2 — Multi-User Exam Portal',
      category: 'Full-Stack',
      badge: 'Jun 2025 | MAD-II',
      summary: 'Full-stack multi-role exam portal built with Flask, Vue.js, SQLite, Redis, and Celery — paired with a live interactive frontend showcase.',
      liveUrl: 'demos/quizmaster/',
      repoUrl: 'https://github.com/MOHDSAQIB695786',
      metrics: [
        ['Redis+Celery', 'Async Jobs'],
        ['Vue + Flask', 'Full-Stack'],
        ['Live', 'Frontend Demo']
      ],
      highlights: [
        'Supports Admin/Student roles, timed quizzes, CSV exports, and scheduled email reports.',
        'Includes an architecture case study blog post plus a live interactive landing demo.'
      ],
      stack: ['Flask', 'Vue.js', 'SQLite', 'Redis', 'Celery', 'Bootstrap']
    },
    'library-v2': {
      title: 'Library Management System V2',
      category: 'Full-Stack',
      badge: 'Live Web Demo',
      summary: 'Clean browser-based library catalog, borrowing tracker, and member management interface deployed directly inside this portfolio.',
      liveUrl: 'demos/library-v2/',
      repoUrl: 'https://github.com/24f1001940',
      metrics: [
        ['Live', 'Browser Demo'],
        ['Zero Setup', 'Static SPA'],
        ['Responsive', 'Mobile Ready']
      ],
      highlights: [
        'Searchable book catalog with issue/return workflows and instant client-side state.',
        'Deployed live at /demos/library-v2/ for one-click exploration.'
      ],
      stack: ['HTML5', 'CSS3', 'JavaScript', 'LocalStorage']
    },
    'parkeasy': {
      title: 'ParkEasy — Smart Vehicle Parking App',
      category: 'Full-Stack',
      badge: 'Live Web Demo',
      summary: 'Interactive smart parking slot allocation, booking status, and fee calculation dashboard deployed directly inside this portfolio.',
      liveUrl: 'demos/parkeasy/',
      repoUrl: 'https://github.com/24f1001940',
      metrics: [
        ['Live', 'Browser Demo'],
        ['Real-Time UI', 'Slot Grid'],
        ['Responsive', 'Mobile Ready']
      ],
      highlights: [
        'Visual slot map, vehicle entry/exit management, and instant billing preview.',
        'Deployed live at /demos/parkeasy/ with zero backend setup required.'
      ],
      stack: ['HTML5', 'CSS3', 'JavaScript', 'UI Systems']
    },
    'games-hub': {
      title: 'Game Hub — Interactive Browser Arcade',
      category: 'Full-Stack',
      badge: 'Live Web Demo',
      summary: 'Unified dark-mode arcade hub bundling interactive JavaScript mini-games with score tracking and clean responsive navigation.',
      liveUrl: 'demos/games-hub/',
      repoUrl: 'https://github.com/24f1001940',
      metrics: [
        ['Live', 'Browser Arcade'],
        ['Vanilla JS', 'Zero Dependencies'],
        ['Fast', 'Instant Load']
      ],
      highlights: [
        'Smooth 60fps canvas/DOM games optimized for both desktop and mobile screens.',
        'Deployed directly at /demos/games-hub/.'
      ],
      stack: ['HTML5', 'CSS3', 'JavaScript']
    },
    'llm-agent': {
      title: 'LLM-based Automation Agent',
      category: 'AI / ML / CV',
      badge: 'Jan 2025 | Docker Agent',
      summary: 'Plain-English task execution agent powered by GPT-4o-mini handling file conversions, SQL queries, OCR, and shell automation inside Docker.',
      liveUrl: '',
      repoUrl: 'https://github.com/24f1001940/project1-llm-based-automation-agent',
      metrics: [
        ['10+', 'Automated Ops Tasks'],
        ['Docker', 'Sandboxed Runtime'],
        ['Open Source', 'GitHub Repo']
      ],
      highlights: [
        'Accepts structured `/run?task=...` API instructions and selects safe tool handlers.',
        'Requires server API key & container runtime (full source available on GitHub).'
      ],
      stack: ['Python', 'GPT-4o-mini', 'Docker', 'Shell Tools', 'FastAPI']
    },
    'market-research': {
      title: 'Market Research & Brand Health — Cooking Oil',
      category: 'Data & Research',
      badge: 'Team 22 | Grade A',
      summary: 'Primary consumer survey and quantitative brand-health analysis across 106 respondents using Welch t-tests, ANOVA, Pearson correlation, and NPS.',
      liveUrl: '',
      repoUrl: '',
      metrics: [
        ['106', 'Survey Respondents'],
        ['52.5%', 'Freedom TOM Recall'],
        ['-38.46', 'Overall Category NPS']
      ],
      highlights: [
        'Evaluated top-of-mind awareness, repeat purchase drivers, and packaging preferences.',
        'Delivered segment-specific brand positioning recommendations (IIT Madras Grade A).'
      ],
      stack: ['Statistical Analysis', 'Excel', 'ANOVA', 'NPS', 'Market Research']
    },
    'spg': {
      title: "Preparing for Tomorrow's Careers (SPG)",
      category: 'Data & Research',
      badge: 'Team 20 Leader | Grade A',
      summary: 'Qualitative capstone examining AI-era software & data engineering roles, skill gaps, and structured upskilling pathways.',
      liveUrl: '',
      repoUrl: '',
      metrics: [
        ['6', 'Industry Interviews'],
        ['Leader', 'Team 20'],
        ['Grade A', 'IITM Diploma']
      ],
      highlights: [
        'Conducted thematic analysis across interviews with practicing engineers.',
        'Synthesized an actionable learning roadmap for transitioning students.'
      ],
      stack: ['Qualitative Research', 'Thematic Analysis', 'Project Leadership']
    }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  /* ---------- 1. Hero Metric Strip ---------- */
  function enhanceHero() {
    const hero = document.getElementById('home');
    if (!hero || hero.querySelector('.v3-hero-metrics')) return;

    const pill = el('div', 'v3-hero-pill');
    const dot = el('span', 'v3-status-dot');
    dot.setAttribute('aria-hidden', 'true');
    pill.append(dot, document.createTextNode('M.Tech AI & ML @ JMI • IITM BS (142 Cr in 3 Years) • GATE 2026 CS & DA'));
    hero.prepend(pill);

    const h2 = hero.querySelector('h2');
    if (h2 && !hero.querySelector('.v3-hero-lead')) {
      const lead = el(
        'p',
        'v3-hero-lead',
        'Building production full-stack platforms, multimodal AI/RAG agents, and computer-vision pipelines — backed by 59 verified credentials, 14 live demos, and 4,869+ Udemy learners.'
      );
      h2.insertAdjacentElement('afterend', lead);
    }

    const metrics = [
      ['142 Cr', 'IITM BS in 3 Years'],
      ['59', 'Verified Credentials'],
      ['4,869+', 'Udemy Learners'],
      ['13.1K+', 'LinkedIn Followers']
    ];
    const strip = el('div', 'v3-hero-metrics');
    metrics.forEach(([val, lbl]) => {
      const box = el('div', 'v3-hero-metric');
      box.append(el('strong', '', val), el('span', '', lbl));
      strip.appendChild(box);
    });
    hero.appendChild(strip);
  }

  /* ---------- 2. Engineering Analytics Dashboard ---------- */
  function buildAnalyticsSection() {
    const about = document.getElementById('about');
    if (!about || document.getElementById('analytics')) return;

    const section = el('section', 'v3-analytics-section');
    section.id = 'analytics';

    const header = el('div', 'section-header');
    header.append(
      el('h2', 'section-title', 'Engineering & Academic Snapshot'),
      el('p', 'section-subtitle', 'Live metrics pulled from the portfolio backend API, academic milestones, GATE progression, and credential tracks.')
    );

    const healthStrip = el('div', 'v3-health-strip');
    const healthTitle = el('div', '');
    healthTitle.innerHTML = '<strong>Live System Status</strong> <span class="v3-count-label" id="v3-health-summary">Checking backend services...</span>';
    const healthBadges = el('div', 'v3-health-badges');
    healthBadges.id = 'v3-health-badges';
    healthStrip.append(healthTitle, healthBadges);

    const kpiGrid = el('div', 'v3-kpi-grid');
    kpiGrid.id = 'v3-kpi-grid';
    const defaultKpis = [
      ['Verified Credentials', '59', '57 w/ Preview Images', 'v3-kpi-certs'],
      ['Courses Completed', '100', 'JMI, IITM, NPTEL (8)', 'v3-kpi-courses'],
      ['Live Project Demos', '14', 'Vercel & Portfolio Apps', 'v3-kpi-demos'],
      ['GATE 2026 CS Score', '533', 'AIR 5,633 / 2,11,020', 'v3-kpi-gate'],
      ['YouTube Views', 'Live', 'Fetching /api/youtube', 'v3-kpi-yt']
    ];
    defaultKpis.forEach(([label, val, sub, id]) => {
      const card = el('div', 'v3-kpi-card');
      card.append(
        el('div', 'v3-kpi-label', label),
        Object.assign(el('div', 'v3-kpi-value', val), { id }),
        el('div', 'v3-kpi-sub', sub)
      );
      kpiGrid.appendChild(card);
    });

    const chartsGrid = el('div', 'v3-charts-grid');

    // Chart A: GATE Progression
    const gateCard = el('div', 'v3-chart-card');
    gateCard.append(
      el('h3', '', 'GATE Score Progression'),
      el('p', 'v3-chart-sub', 'Normalized score out of 1000 across 2025 & 2026 papers')
    );
    const gateBars = el('div', 'v3-bar-list');
    [
      ['GATE 2025 CS', 364, 600, '364 (AIR 19.3k)', 'is-amber'],
      ['GATE 2026 DA', 442, 600, '442 (AIR 4,412)', ''],
      ['GATE 2026 CS', 533, 600, '533 (AIR 5,633)', 'is-emerald']
    ].forEach(([lbl, val, max, txt, cls]) => {
      const row = el('div', 'v3-bar-row');
      const track = el('div', 'v3-bar-track');
      const fill = el('div', `v3-bar-fill ${cls}`.trim());
      fill.style.width = `${Math.round((val / max) * 100)}%`;
      track.appendChild(fill);
      row.append(el('span', 'v3-bar-label', lbl), track, el('span', 'v3-bar-val', txt.split(' ')[0]));
      row.title = txt;
      gateBars.appendChild(row);
    });
    gateCard.appendChild(gateBars);

    // Chart B: Credential Breakdown (updated live by /api/portfolio-stats)
    const certCard = el('div', 'v3-chart-card');
    certCard.append(
      el('h3', '', 'Credentials by Track'),
      el('p', 'v3-chart-sub', 'Distribution across verified specializations, degrees & exams')
    );
    const certBars = el('div', 'v3-bar-list');
    certBars.id = 'v3-cert-breakdown';
    certCard.appendChild(certBars);

    // Chart C: IITM BS 3-Year Credit Velocity (clean inline SVG)
    const svgCard = el('div', 'v3-chart-card');
    svgCard.append(
      el('h3', '', 'IITM BS 3-Year Credit Velocity'),
      el('p', 'v3-chart-sub', '142-credit 4-year BS accelerated to 3 years (Jan 2024 – Dec 2026)')
    );
    const svgWrap = el('div', 'v3-svg-wrap');
    svgWrap.innerHTML = `
      <svg viewBox="0 0 380 155" role="img" aria-label="IIT Madras BS credit velocity chart reaching 142 credits in 3 years">
        <defs>
          <linearGradient id="v3Area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6366f1" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#22d3ee" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <line x1="32" y1="125" x2="362" y2="125" stroke="rgba(148,163,184,0.28)" stroke-width="1"/>
        <line x1="32" y1="80" x2="362" y2="80" stroke="rgba(148,163,184,0.14)" stroke-dasharray="4 4"/>
        <line x1="32" y1="35" x2="362" y2="35" stroke="rgba(148,163,184,0.14)" stroke-dasharray="4 4"/>
        <path d="M 38 125 L 118 102 L 198 71 L 278 36 L 352 24 L 352 125 Z" fill="url(#v3Area)"/>
        <path d="M 38 125 L 118 102 L 198 71 L 278 36 L 352 24" fill="none" stroke="#22d3ee" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <g fill="#f1f5f9" font-size="10" font-family="Inter, sans-serif" font-weight="600" text-anchor="middle">
          <circle cx="38" cy="125" r="4" fill="#6366f1"/><text x="38" y="142" fill="#94a3b8">Jan '24</text>
          <circle cx="118" cy="102" r="4" fill="#6366f1"/><text x="118" y="92">32</text><text x="118" y="142" fill="#94a3b8">Sep '24</text>
          <circle cx="198" cy="71" r="4" fill="#6366f1"/><text x="198" y="61">76</text><text x="198" y="142" fill="#94a3b8">Sep '25</text>
          <circle cx="278" cy="36" r="4" fill="#22d3ee"/><text x="278" y="26">126</text><text x="278" y="142" fill="#94a3b8">May '26</text>
          <circle cx="352" cy="24" r="4.5" fill="#34d399"/><text x="348" y="15" fill="#34d399">142 Cr</text><text x="348" y="142" fill="#94a3b8">Dec '26</text>
        </g>
      </svg>`;
    svgCard.appendChild(svgWrap);

    chartsGrid.append(gateCard, certCard, svgCard);
    section.append(header, healthStrip, kpiGrid, chartsGrid);
    about.insertAdjacentElement('afterend', section);

    const renderBreakdown = (map) => {
      certBars.replaceChildren();
      const entries = Object.entries(map || {}).sort((a, b) => b[1] - a[1]);
      const maxVal = entries.reduce((m, [, v]) => Math.max(m, v), 1);
      entries.forEach(([k, v], i) => {
        const row = el('div', 'v3-bar-row');
        const track = el('div', 'v3-bar-track');
        const fill = el('div', `v3-bar-fill ${i === 0 ? '' : i % 2 === 0 ? 'is-emerald' : 'is-amber'}`.trim());
        fill.style.width = `${Math.round((v / maxVal) * 100)}%`;
        track.appendChild(fill);
        row.append(el('span', 'v3-bar-label', k), track, el('span', 'v3-bar-val', String(v)));
        certBars.appendChild(row);
      });
    };

    renderBreakdown({
      'AI & Cloud': 24,
      'Dev & Simulations': 16,
      'NPTEL': 8,
      'IIT Madras': 4,
      'GATE': 3,
      'JMI B.Tech': 2,
      'Experience & Edu': 2
    });

    // Hydrate live backend health & stats
    fetch('/api/portfolio-stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        const c = data.counts || {};
        const certEl = document.getElementById('v3-kpi-certs');
        const courseEl = document.getElementById('v3-kpi-courses');
        if (certEl && c.certifications) certEl.textContent = String(c.certifications);
        if (courseEl && c.coursesCompleted) courseEl.textContent = String(c.coursesCompleted);
        if (data.certsByCategory && Object.keys(data.certsByCategory).length > 0) {
          renderBreakdown(data.certsByCategory);
        }
        const svc = data.services || {};
        const badges = document.getElementById('v3-health-badges');
        const summary = document.getElementById('v3-health-summary');
        if (badges) {
          badges.replaceChildren();
          const list = [
            ['YouTube API', svc.youtube],
            ['Drive API', svc.drive],
            ['AI Chat', svc.chat],
            ['Contact DB', svc.contact]
          ];
          const okCount = list.filter(([, ok]) => ok).length;
          if (summary) summary.textContent = `${okCount}/${list.length} services configured & online`;
          list.forEach(([name, ok]) => {
            const chip = el('span', `v3-health-chip ${ok ? 'is-ok' : 'is-warn'}`, `${ok ? '●' : '○'} ${name}`);
            badges.appendChild(chip);
          });
        }
      })
      .catch(() => {});

    fetch('/api/youtube/stats?channel=UCbxEfgKTCsqz6g0eMNph_Hg')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const ytEl = document.getElementById('v3-kpi-yt');
        if (ytEl && data && data.viewCount) {
          ytEl.textContent = data.viewCount;
          const sub = ytEl.nextElementSibling;
          if (sub) sub.textContent = `${data.videoCount || '325'} videos • ${data.subscriberCount || '73'} subs`;
        }
      })
      .catch(() => {});
  }

  /* ---------- 3. Case-Study Modal & Project Explorer ---------- */
  function ensureCaseModal() {
    let modal = document.getElementById('v3-case-modal');
    if (modal) return modal;

    modal = el('div', '');
    modal.id = 'v3-case-modal';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    const dialog = el('div', 'v3-case-dialog');
    const header = el('div', 'cert-modal-header');
    const title = el('h3', 'cert-modal-title');
    title.id = 'v3-case-title';
    const closeBtn = el('button', 'cert-modal-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close project case study');
    header.append(title, closeBtn);

    const meta = el('p', 'cert-modal-meta');
    meta.id = 'v3-case-meta';
    const summary = el('p', '');
    summary.id = 'v3-case-summary';
    const metrics = el('div', 'v3-case-metrics');
    metrics.id = 'v3-case-metrics';
    const hTitle = el('h4', '', 'Key Engineering Highlights');
    const highlights = el('ul', 'v3-case-highlights');
    highlights.id = 'v3-case-highlights';
    const stack = el('div', 'v3-skill-chips');
    stack.id = 'v3-case-stack';
    const actions = el('div', 'project-actions');
    actions.id = 'v3-case-actions';

    dialog.append(header, meta, summary, metrics, hTitle, highlights, stack, actions);
    modal.appendChild(dialog);
    document.body.appendChild(modal);

    const close = () => {
      modal.hidden = true;
      document.body.style.overflow = '';
    };
    closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });
    return modal;
  }

  function openCaseStudy(key) {
    const cs = PROJECT_CASE_STUDIES[key];
    if (!cs) return;
    const modal = ensureCaseModal();
    modal.querySelector('#v3-case-title').textContent = cs.title;
    modal.querySelector('#v3-case-meta').textContent = `${cs.category} • ${cs.badge}`;
    modal.querySelector('#v3-case-summary').textContent = cs.summary;

    const mEl = modal.querySelector('#v3-case-metrics');
    mEl.replaceChildren();
    cs.metrics.forEach(([val, lbl]) => {
      const box = el('div', 'v3-case-metric');
      box.append(el('strong', '', val), el('span', '', lbl));
      mEl.appendChild(box);
    });

    const hEl = modal.querySelector('#v3-case-highlights');
    hEl.replaceChildren();
    cs.highlights.forEach((h) => hEl.appendChild(el('li', '', h)));

    const sEl = modal.querySelector('#v3-case-stack');
    sEl.replaceChildren();
    cs.stack.forEach((s) => sEl.appendChild(el('span', 'v3-skill-chip', s)));

    const aEl = modal.querySelector('#v3-case-actions');
    aEl.replaceChildren();
    if (cs.liveUrl) {
      const live = el('a', 'btn btn--primary btn--sm', 'Open Live Demo');
      live.href = cs.liveUrl;
      live.target = '_blank';
      live.rel = 'noopener noreferrer';
      aEl.appendChild(live);
    }
    if (cs.repoUrl) {
      const repo = el('a', 'btn btn--outline btn--sm', 'View Source Code');
      repo.href = cs.repoUrl;
      repo.target = '_blank';
      repo.rel = 'noopener noreferrer';
      aEl.appendChild(repo);
    }

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function inferProjectKey(title) {
    const t = title.toLowerCase();
    if (t.includes('sevapath')) return 'sevapath';
    if (t.includes('queue analytics')) return 'queue-analytics';
    if (t.includes('eventflow')) return 'eventflow';
    if (t.includes('vqa') || t.includes('visual question')) return 'vqa';
    if (t.includes('tds solver')) return 'tds-solver';
    if (t.includes('canteen')) return 'canteen';
    if (t.includes('mujahid') || t.includes('business optimization')) return 'mujahid-pos';
    if (t.includes('quiz master')) return 'quizmaster';
    if (t.includes('library management')) return 'library-v2';
    if (t.includes('parkeasy')) return 'parkeasy';
    if (t.includes('game hub')) return 'games-hub';
    if (t.includes('automation agent')) return 'llm-agent';
    if (t.includes('cooking oil') || t.includes('market research')) return 'market-research';
    if (t.includes('tomorrow') || t.includes('spg')) return 'spg';
    return '';
  }

  function inferProjectCategory(card, cs) {
    if (cs) return cs.category;
    const text = card.textContent.toLowerCase();
    if (text.includes('yolov8') || text.includes('llm') || text.includes('machine learning') || text.includes('kaggle')) return 'AI / ML / CV';
    if (text.includes('survey') || text.includes('research') || text.includes('pandas')) return 'Data & Research';
    return 'Full-Stack';
  }

  function enhanceProjects() {
    const section = document.getElementById('projects');
    if (!section || section.dataset.v3Enhanced === 'true') return;
    const grid = section.querySelector('.projects-grid');
    if (!grid) return;
    section.dataset.v3Enhanced = 'true';

    // Append newly deployed portfolio demo cards (Library V2, ParkEasy, Game Hub)
    const extraDemos = [
      ['library-v2', 'Library Management System V2', 'Live Browser Demo', 'Interactive book catalog, borrowing workflows, and member management interface deployed directly on this portfolio.', 'HTML5, CSS3, JavaScript, LocalStorage', 'demos/library-v2/'],
      ['parkeasy', 'ParkEasy — Smart Parking App', 'Live Browser Demo', 'Smart parking slot map, entry/exit tracker, and instant billing dashboard deployed live on this portfolio.', 'HTML5, CSS3, JavaScript', 'demos/parkeasy/'],
      ['games-hub', 'Game Hub — Browser Arcade', 'Live Browser Demo', 'Unified arcade hub with responsive vanilla JS mini-games and fast 60fps canvas gameplay.', 'HTML5, CSS3, JavaScript', 'demos/games-hub/']
    ];
    extraDemos.forEach(([key, title, badge, desc, stack, url]) => {
      const card = el('div', 'project-card card');
      const body = el('div', 'card__body');
      const b = el('span', 'badge', badge);
      b.style.cssText = 'display:inline-block;margin:8px 0 10px;';
      const pStack = el('p', 'mt-8');
      pStack.innerHTML = '<strong>Tech Stack:</strong> ';
      pStack.appendChild(document.createTextNode(stack));
      const actions = el('div', 'project-actions');
      const live = el('a', 'btn btn--primary btn--sm', 'Live Demo');
      live.href = url;
      live.target = '_blank';
      live.rel = 'noopener noreferrer';
      actions.appendChild(live);
      body.append(el('h3', '', title), b, el('p', '', desc), pStack, actions);
      card.appendChild(body);
      card.dataset.v3Key = key;
      grid.appendChild(card);
    });

    // Attach categories, tags, and Case Study button to every card
    const cards = Array.from(grid.querySelectorAll('.project-card'));
    cards.forEach((card) => {
      const h3 = card.querySelector('h3');
      const key = card.dataset.v3Key || (h3 ? inferProjectKey(h3.textContent) : '');
      const cs = PROJECT_CASE_STUDIES[key];
      const hasLive = Boolean(card.querySelector('a[href*="vercel.app"], a[href^="demos/"]')) || Boolean(cs && cs.liveUrl);
      const category = inferProjectCategory(card, cs);
      card.dataset.v3Cat = category;
      card.dataset.v3Live = hasLive ? 'true' : 'false';

      const body = card.querySelector('.card__body');
      if (body && key && !body.querySelector('.v3-project-case-btn')) {
        let actions = body.querySelector('.project-actions');
        if (!actions) {
          actions = el('div', 'project-actions');
          body.appendChild(actions);
        }
        // Add Quiz Master live demo link if missing
        if (key === 'quizmaster' && !actions.querySelector('a[href^="demos/quizmaster"]')) {
          const demo = el('a', 'btn btn--primary btn--sm', 'Live Demo');
          demo.href = 'demos/quizmaster/';
          demo.target = '_blank';
          demo.rel = 'noopener noreferrer';
          actions.prepend(demo);
        }
        const btn = el('button', 'v3-project-case-btn', 'Case Study');
        btn.type = 'button';
        btn.addEventListener('click', () => openCaseStudy(key));
        actions.appendChild(btn);
      }

      if (body && !body.querySelector('.v3-project-tags')) {
        const tags = el('div', 'v3-project-tags');
        tags.appendChild(el('span', 'v3-chip', category));
        if (hasLive) tags.appendChild(el('span', 'v3-chip is-live', '● Live Demo'));
        body.appendChild(tags);
      }
    });

    // Inject Explorer Toolbar
    const toolbar = el('div', 'v3-toolbar');
    const search = el('input', 'v3-search-input');
    search.type = 'search';
    search.placeholder = 'Search projects by title, stack, or topic...';
    search.setAttribute('aria-label', 'Search projects');

    const pills = el('div', 'v3-pill-group');
    const categories = ['All', 'Live Demos', 'AI / ML / CV', 'Full-Stack', 'Data & Research'];
    const countLabel = el('span', 'v3-count-label');
    let activeCat = 'All';
    let query = '';

    const applyFilter = () => {
      const q = query.trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const catOk =
          activeCat === 'All' ||
          (activeCat === 'Live Demos' ? card.dataset.v3Live === 'true' : card.dataset.v3Cat === activeCat);
        const txtOk = !q || card.textContent.toLowerCase().includes(q);
        const show = catOk && txtOk;
        card.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });
      countLabel.textContent = `Showing ${visible} of ${cards.length} projects`;
    };

    categories.forEach((cat) => {
      const cnt =
        cat === 'All'
          ? cards.length
          : cat === 'Live Demos'
            ? cards.filter((c) => c.dataset.v3Live === 'true').length
            : cards.filter((c) => c.dataset.v3Cat === cat).length;
      const p = el('button', `v3-pill${cat === activeCat ? ' is-active' : ''}`, `${cat} (${cnt})`);
      p.type = 'button';
      p.addEventListener('click', () => {
        activeCat = cat;
        pills.querySelectorAll('.v3-pill').forEach((other) => other.classList.toggle('is-active', other === p));
        applyFilter();
      });
      pills.appendChild(p);
    });

    search.addEventListener('input', (e) => {
      query = e.target.value || '';
      applyFilter();
    });

    toolbar.append(search, pills, countLabel);
    grid.parentNode.insertBefore(toolbar, grid);
    applyFilter();
  }

  /* ---------- 4. Global Command Palette (Ctrl+K) ---------- */
  function buildCommandPalette() {
    const headerNav = document.querySelector('.header > nav');
    if (headerNav && !headerNav.querySelector('.v3-cmd-trigger')) {
      const trigger = el('button', 'v3-cmd-trigger');
      trigger.type = 'button';
      trigger.setAttribute('aria-label', 'Open quick search command palette');
      trigger.innerHTML = '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> <span class="v3-cmd-label">Search</span> <span class="v3-cmd-kbd">Ctrl+K</span>';
      const themeBtn = document.getElementById('theme-toggle');
      if (themeBtn) headerNav.insertBefore(trigger, themeBtn);
      else headerNav.appendChild(trigger);
      trigger.addEventListener('click', () => openCmdPalette());
    }

    const actions = [
      { title: 'Jump to Analytics Snapshot', meta: 'Section', run: () => go('#analytics') },
      { title: 'Jump to Education (JMI + IIT Madras)', meta: 'Section', run: () => go('#education') },
      { title: 'Jump to Experience (Udemy + Agnirva)', meta: 'Section', run: () => go('#experience') },
      { title: 'Jump to Projects Explorer', meta: 'Section', run: () => go('#projects') },
      { title: 'Jump to Courses Completed (100)', meta: 'Section', run: () => go('#courses') },
      { title: 'Jump to Courses I Teach (Udemy)', meta: 'Section', run: () => go('#my-courses') },
      { title: 'Jump to Certifications (57)', meta: 'Section', run: () => go('#certifications') },
      { title: 'Jump to YouTube Videos & Live Views', meta: 'Section', run: () => go('#youtube-views-section') },
      { title: 'Jump to Contact', meta: 'Section', run: () => go('#contact') },
      { title: 'Open Drive Explorer (JMI Notes)', meta: 'App', run: () => window.open('drive.html', '_blank') },
      { title: 'Open SevaPath Live Demo', meta: 'Live Demo', run: () => window.open('https://sevapath-five.vercel.app', '_blank') },
      { title: 'Open Queue Analytics Live Demo', meta: 'Live Demo', run: () => window.open('https://majorproject-ashy.vercel.app', '_blank') },
      { title: 'Open EventFlow Live Demo', meta: 'Live Demo', run: () => window.open('https://se-project-main-fresh.vercel.app', '_blank') },
      { title: 'Open VQA System Live Demo', meta: 'Live Demo', run: () => window.open('https://img-vqa-model.vercel.app', '_blank') },
      { title: 'Open QuizMaster Live Demo', meta: 'Live Demo', run: () => window.open('demos/quizmaster/', '_blank') },
      { title: 'Open Library Management V2 Demo', meta: 'Live Demo', run: () => window.open('demos/library-v2/', '_blank') },
      { title: 'Open ParkEasy Smart Parking Demo', meta: 'Live Demo', run: () => window.open('demos/parkeasy/', '_blank') },
      { title: 'Open Game Hub Arcade', meta: 'Live Demo', run: () => window.open('demos/games-hub/', '_blank') },
      { title: 'Toggle Dark / Light Theme', meta: 'Action', run: () => { const b = document.getElementById('theme-toggle'); if (b) b.click(); } },
      { title: 'Download Resume PDF', meta: 'File', run: () => window.open('mohd saqib resume.pdf', '_blank') },
      { title: 'Visit LinkedIn Profile (13.1K+)', meta: 'External', run: () => window.open('https://www.linkedin.com/in/mohd-saqib-94b6042ba/', '_blank') },
      { title: 'Visit Udemy Instructor Profile', meta: 'External', run: () => window.open('https://www.udemy.com/user/mohd-saqib-118/', '_blank') },
      { title: 'Visit GitHub (24f1001940)', meta: 'External', run: () => window.open('https://github.com/24f1001940', '_blank') }
    ];

    function go(selector) {
      const target = document.querySelector(selector);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    let modal = document.getElementById('v3-cmd-modal');
    if (!modal) {
      modal = el('div', '');
      modal.id = 'v3-cmd-modal';
      modal.hidden = true;
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'Command palette');

      const dialog = el('div', 'v3-cmd-dialog');
      const wrap = el('div', 'v3-cmd-input-wrap');
      const icon = el('i', 'fa-solid fa-magnifying-glass');
      const input = el('input', 'v3-cmd-input');
      input.type = 'search';
      input.placeholder = 'Jump to section, open live demo, or run action...';
      const esc = el('span', 'v3-cmd-esc', 'ESC');
      wrap.append(icon, input, esc);

      const results = el('div', 'v3-cmd-results');
      const footer = el('div', 'v3-cmd-footer');
      footer.innerHTML = '<span>↑↓ Navigate • Enter Open</span><span>Ctrl+K anywhere</span>';

      dialog.append(wrap, results, footer);
      modal.appendChild(dialog);
      document.body.appendChild(modal);

      let selIdx = 0;
      let filtered = actions.slice();

      const close = () => {
        modal.hidden = true;
        document.body.style.overflow = '';
      };

      const render = () => {
        results.replaceChildren();
        filtered.forEach((item, idx) => {
          const btn = el('button', `v3-cmd-item${idx === selIdx ? ' is-selected' : ''}`);
          btn.type = 'button';
          btn.append(el('span', 'v3-cmd-item-title', item.title), el('span', 'v3-cmd-item-meta', item.meta));
          btn.addEventListener('click', () => { close(); item.run(); });
          results.appendChild(btn);
        });
      };

      input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        filtered = q ? actions.filter((a) => `${a.title} ${a.meta}`.toLowerCase().includes(q)) : actions.slice();
        selIdx = 0;
        render();
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          selIdx = Math.min(filtered.length - 1, selIdx + 1);
          render();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          selIdx = Math.max(0, selIdx - 1);
          render();
        } else if (e.key === 'Enter' && filtered[selIdx]) {
          e.preventDefault();
          const chosen = filtered[selIdx];
          close();
          chosen.run();
        }
      });

      modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          openCmdPalette();
        } else if (e.key === 'Escape' && !modal.hidden) {
          close();
        }
      });

      modal._render = () => {
        input.value = '';
        filtered = actions.slice();
        selIdx = 0;
        render();
        input.focus();
      };
    }

    function openCmdPalette() {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      if (modal._render) modal._render();
    }
  }

  /* ---------- 5. Scroll-Spy for Sticky Quick-Jump Bar ---------- */
  function initScrollSpy() {
    const pills = Array.from(document.querySelectorAll('.quick-nav-pill[href^="#"]'));
    if (!pills.length || !('IntersectionObserver' in window)) return;

    const pillById = new Map();
    pills.forEach((p) => {
      const id = p.getAttribute('href').slice(1);
      if (id) pillById.set(id, p);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const p = pillById.get(entry.target.id);
            if (p) {
              pills.forEach((o) => o.classList.remove('is-current'));
              p.classList.add('is-current');
            }
          }
        });
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );

    pillById.forEach((_, id) => {
      const sec = document.getElementById(id);
      if (sec) io.observe(sec);
    });
  }

  /* ---------- 6. Academic Courses Search & Compact Filter ---------- */
  function enhanceCoursesFilter() {
    const section = document.getElementById('courses');
    const grid = document.getElementById('courses-grid');
    if (!section || !grid || section.dataset.v3Enhanced === 'true') return;
    section.dataset.v3Enhanced = 'true';

    const toolbar = el('div', 'v3-toolbar');
    const search = el('input', 'v3-search-input');
    search.type = 'search';
    search.placeholder = 'Search 100 completed courses by name, code, or institution...';
    search.setAttribute('aria-label', 'Search completed courses');

    const pills = el('div', 'v3-pill-group');
    const countLabel = el('span', 'v3-count-label');
    const expandWrap = el('div', 'v3-expand-wrap');
    const expandBtn = el('button', 'v3-expand-btn');
    expandBtn.type = 'button';
    expandWrap.appendChild(expandBtn);

    let activeInst = 'All';
    let query = '';
    let expanded = false;
    const LIMIT = 12;

    const getCards = () => Array.from(grid.querySelectorAll('.project-card'));

    const applyFilter = () => {
      const cards = getCards();
      if (!cards.length) return;
      const q = query.trim().toLowerCase();
      const matching = cards.filter((card) => {
        const text = card.textContent.toLowerCase();
        const instOk =
          activeInst === 'All' ||
          (activeInst === 'IIT Madras' && text.includes('iit madras')) ||
          (activeInst === 'Jamia Millia Islamia' && text.includes('jamia millia')) ||
          (activeInst === 'NPTEL' && text.includes('nptel')) ||
          (activeInst === 'School' && (text.includes('school') || text.includes('gbsss') || text.includes('rpvv')));
        return instOk && (!q || text.includes(q));
      });

      const showSet = new Set(activeInst === 'All' && !q && !expanded ? matching.slice(0, LIMIT) : matching);
      cards.forEach((card) => { card.style.display = showSet.has(card) ? '' : 'none'; });
      countLabel.textContent = `Showing ${showSet.size} of ${matching.length} matching courses`;

      if (activeInst === 'All' && !q && matching.length > LIMIT) {
        expandWrap.hidden = false;
        expandBtn.textContent = expanded ? `Show Fewer (${LIMIT})` : `Show All ${matching.length} Courses (+${matching.length - LIMIT} More)`;
      } else {
        expandWrap.hidden = true;
      }
    };

    ['All', 'IIT Madras', 'Jamia Millia Islamia', 'NPTEL', 'School'].forEach((inst) => {
      const b = el('button', `v3-pill${inst === activeInst ? ' is-active' : ''}`, inst);
      b.type = 'button';
      b.addEventListener('click', () => {
        activeInst = inst;
        pills.querySelectorAll('.v3-pill').forEach((o) => o.classList.toggle('is-active', o === b));
        applyFilter();
      });
      pills.appendChild(b);
    });

    search.addEventListener('input', (e) => { query = e.target.value || ''; applyFilter(); });
    expandBtn.addEventListener('click', () => { expanded = !expanded; applyFilter(); });

    toolbar.append(search, pills, countLabel);
    grid.parentNode.insertBefore(toolbar, grid);
    grid.parentNode.appendChild(expandWrap);

    const observer = new MutationObserver(() => {
      if (getCards().length) {
        observer.disconnect();
        applyFilter();
      }
    });
    observer.observe(grid, { childList: true });
    applyFilter();
  }

  function boot() {
    enhanceHero();
    buildAnalyticsSection();
    enhanceProjects();
    enhanceCoursesFilter();
    buildCommandPalette();
    initScrollSpy();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
