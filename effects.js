/**
 * EFFECTS.JS — Multi-Mode Three.js 3D WebGL Engine & Interactive UI Physics
 * Works seamlessly with Mohd Saqib's Portfolio (index.html, app.js, chatbot.js)
 */

(function () {
  'use strict';

  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     1. NEON SCROLL PROGRESS BAR
     ========================================================================== */
  function initScrollProgress() {
    let bar = document.getElementById('fx-scroll-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'fx-scroll-progress';
      document.body.prepend(bar);
    }

    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* ==========================================================================
     2. DUAL-RING MAGNETIC CURSOR & CLICK SPARKS
     ========================================================================== */
  function initCursorAndSparks() {
    // Disabled custom tracking cursor and click sparks for smooth, distraction-free scrolling.
  }

  /* ==========================================================================
     3. 3D PERSPECTIVE TILT & GLARE FOR PORTFOLIO CARDS
     ========================================================================== */
  function init3DTiltCards() {
    // Disabled per-frame mousemove tilt/glare transforms to eliminate scroll and layout jank.
  }

  /* ==========================================================================
     4. MAGNETIC BUTTON PHYSICS
     ========================================================================== */
  function initMagneticButtons() {
    // Disabled cursor-following button offsets for crisp click targets.
  }

  /* ==========================================================================
     5. SCROLL REVEAL OBSERVER (LIGHTWEIGHT INSTANT VISIBILITY)
     ========================================================================== */
  function initScrollReveal3D() {
    document.querySelectorAll('.fx-reveal').forEach((el) => {
      el.classList.add('fx-visible');
    });
  }

  /* ==========================================================================
     6. MULTI-MODE THREE.JS 3D WEBGL ENGINE + LIVE HUD SWITCHER
     ========================================================================== */
  function initThreeJSEngine() {
    if (prefersReducedMotion) return;

    if (window.THREE) {
      setup3DWorld();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    script.async = true;
    script.onload = setup3DWorld;
    document.head.appendChild(script);
  }

  function setup3DWorld() {
    const THREE = window.THREE;
    if (!THREE) return;

    let canvas = document.getElementById('webgl-3d-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'webgl-3d-canvas';
      document.body.prepend(canvas);
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 32;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Groups for 3 switchable 3D modes
    const coreModeGroup = new THREE.Group();
    const vortexModeGroup = new THREE.Group();
    const gridModeGroup = new THREE.Group();
    scene.add(coreModeGroup, vortexModeGroup, gridModeGroup);

    // --- MODE 1: CYBER CORE (Wireframe Icosahedron + Torus Rings + Starfield) ---
    const pCount = isTouchDevice ? 550 : 1300;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const colors = [
      new THREE.Color('#6366f1'),
      new THREE.Color('#06b6d4'),
      new THREE.Color('#a855f7'),
      new THREE.Color('#10b981')
    ];

    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 95;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 95;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 70;
      const c = colors[i % colors.length];
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });
    const starMesh = new THREE.Points(starGeo, starMat);
    coreModeGroup.add(starMesh);

    const polyGroup = new THREE.Group();
    const icoMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(7.2, 1),
      new THREE.MeshBasicMaterial({ color: 0x6366f1, wireframe: true, transparent: true, opacity: 0.17 })
    );
    const torusMesh = new THREE.Mesh(
      new THREE.TorusGeometry(11.2, 0.08, 16, 100),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.3 })
    );
    torusMesh.rotation.x = Math.PI / 3;
    const octaMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(4.0, 0),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, wireframe: true, transparent: true, opacity: 0.24 })
    );
    polyGroup.add(icoMesh, torusMesh, octaMesh);
    polyGroup.position.x = window.innerWidth > 992 ? 12 : 0;
    coreModeGroup.add(polyGroup);

    // --- MODE 2: QUANTUM VORTEX (3D Spiral Galaxy) ---
    const vCount = isTouchDevice ? 800 : 2000;
    const vPos = new Float32Array(vCount * 3);
    const vCol = new Float32Array(vCount * 3);
    for (let i = 0; i < vCount; i++) {
      const radius = Math.random() * 35;
      const spinAngle = radius * 0.45;
      const branchAngle = ((i % 3) / 3) * Math.PI * 2;
      const randomX = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 3;
      const randomY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 3;
      const randomZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 3;

      vPos[i * 3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
      vPos[i * 3 + 1] = randomY * 2;
      vPos[i * 3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

      const mixedColor = colors[0].clone().lerp(colors[1], radius / 35);
      vCol[i * 3] = mixedColor.r;
      vCol[i * 3 + 1] = mixedColor.g;
      vCol[i * 3 + 2] = mixedColor.b;
    }
    const vortexGeo = new THREE.BufferGeometry();
    vortexGeo.setAttribute('position', new THREE.BufferAttribute(vPos, 3));
    vortexGeo.setAttribute('color', new THREE.BufferAttribute(vCol, 3));
    const vortexMesh = new THREE.Points(
      vortexGeo,
      new THREE.PointsMaterial({ size: 0.2, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
    );
    vortexMesh.rotation.x = 0.65;
    vortexModeGroup.add(vortexMesh);

    // --- MODE 3: NEURAL WAVE GRID (Interactive 3D Terrain) ---
    const gridGeo = new THREE.PlaneGeometry(90, 60, 48, 32);
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.2
    });
    const gridMesh = new THREE.Mesh(gridGeo, gridMat);
    gridMesh.rotation.x = -Math.PI / 2.6;
    gridMesh.position.y = -10;
    gridModeGroup.add(gridMesh);

    // --- MODE SWITCHER HUD (default 'off' for effortless scrolling; toggle on anytime) ---
    let currentMode = localStorage.getItem('saqib_3d_mode_v2') || 'off';
    let animFrameId = null;

    function applyMode(mode) {
      currentMode = mode;
      localStorage.setItem('saqib_3d_mode_v2', mode);
      coreModeGroup.visible = mode === 'core';
      vortexModeGroup.visible = mode === 'vortex';
      gridModeGroup.visible = mode === 'grid';
      canvas.style.opacity = mode === 'off' ? '0' : '0.88';
      canvas.style.display = mode === 'off' ? 'none' : 'block';

      document.querySelectorAll('.fx-3d-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
      });

      if (mode !== 'off' && !animFrameId) {
        animate();
      } else if (mode === 'off' && animFrameId) {
        window.cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    }

    const hud = document.createElement('div');
    hud.className = 'fx-3d-hud';
    hud.innerHTML = `
      <span class="fx-3d-hud-label">3D Scene</span>
      <button type="button" class="fx-3d-btn" data-mode="core">Cyber Core</button>
      <button type="button" class="fx-3d-btn" data-mode="vortex">Galaxy</button>
      <button type="button" class="fx-3d-btn" data-mode="grid">Wave Grid</button>
      <button type="button" class="fx-3d-btn" data-mode="off">Off</button>
    `;
    document.body.appendChild(hud);

    hud.addEventListener('click', (e) => {
      const btn = e.target.closest('.fx-3d-btn');
      if (btn && btn.dataset.mode) {
        applyMode(btn.dataset.mode);
      }
    });

    applyMode(currentMode);

    // --- MOUSE & SCROLL TRACKING ---
    let targetX = 0;
    let targetY = 0;
    let scrollY = window.scrollY;

    window.addEventListener('mousemove', (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('scroll', () => {
      scrollY = window.scrollY;
    }, { passive: true });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      polyGroup.position.x = window.innerWidth > 992 ? 12 : 0;
    });

    // --- ANIMATION LOOP (runs only when a 3D mode is active) ---
    const clock = new THREE.Clock();
    const gridPosAttr = gridGeo.attributes.position;

    function animate() {
      if (currentMode === 'off') {
        animFrameId = null;
        return;
      }
      animFrameId = window.requestAnimationFrame(animate);

      const t = clock.getElapsedTime();

      if (currentMode === 'core') {
        icoMesh.rotation.y = t * 0.18;
        icoMesh.rotation.x = t * 0.1;
        torusMesh.rotation.z = -t * 0.24;
        octaMesh.rotation.y = -t * 0.35;
        polyGroup.position.y = Math.sin(t * 0.8) * 1.2 - scrollY * 0.006;
        polyGroup.rotation.y += (targetX * 0.6 - polyGroup.rotation.y) * 0.05;
        polyGroup.rotation.x += (targetY * 0.6 - polyGroup.rotation.x) * 0.05;

        starMesh.rotation.y = t * 0.025 + targetX * 0.1;
        starMesh.rotation.x = -scrollY * 0.0003 + targetY * 0.1;
      } else if (currentMode === 'vortex') {
        vortexMesh.rotation.y = t * 0.08 + scrollY * 0.0005;
        vortexModeGroup.rotation.y += (targetX * 0.35 - vortexModeGroup.rotation.y) * 0.05;
        vortexModeGroup.rotation.x += (targetY * 0.35 - vortexModeGroup.rotation.x) * 0.05;
      } else if (currentMode === 'grid') {
        for (let i = 0; i < gridPosAttr.count; i++) {
          const gx = gridPosAttr.getX(i);
          const gy = gridPosAttr.getY(i);
          const wave = Math.sin(gx * 0.18 + t * 1.6) * 1.4 + Math.cos(gy * 0.18 + t * 1.2) * 1.4;
          gridPosAttr.setZ(i, wave);
        }
        gridPosAttr.needsUpdate = true;
        gridMesh.rotation.z = targetX * 0.15;
      }

      renderer.render(scene, camera);
    }

    if (currentMode !== 'off') {
      animate();
    }
  }

  /* ==========================================================================
     BOOT ALL EFFECTS
     ========================================================================== */
  function boot() {
    initScrollProgress();
    initCursorAndSparks();
    init3DTiltCards();
    initMagneticButtons();
    initScrollReveal3D();
    initThreeJSEngine();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();