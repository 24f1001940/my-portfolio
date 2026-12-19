/**
 * EFFECTS.JS — Lightweight Scroll Progress Bar
 * (Heavy 3D WebGL scene, cursor rings, and tilt effects removed for crisp UX & mobile speed.)
 */
(function () {
  'use strict';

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

  function removeLegacy3DArtifacts() {
    ['webgl-3d-canvas', 'canvas-3d'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    document.querySelectorAll('.fx-3d-hud, .fx-cursor-dot, .fx-cursor-ring').forEach((el) => el.remove());
  }

  function boot() {
    removeLegacy3DArtifacts();
    initScrollProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
