/* ==========================================================================
   INSIGHT // AI OS v7 — Window Manager & Desktop Shell (Checkpoint B)
   Compositor-only rAF drag (translate3d), z-index stack, dock, icons,
   focus return, inert state management, empty desktop state.
   ========================================================================== */

(function (global) {
  'use strict';

  var NS = (global.INSIGHT_OS = global.INSIGHT_OS || {});
  var WIN_IDS = ['start', 'agent', 'cases', 'limits', 'practice', 'launch', 'memes'];
  var MOBILE_BP = 768;

  function clamp(val, min, max) {
    if (min > max) return min;
    return Math.max(min, Math.min(max, val));
  }

  function isMobileViewport() {
    return global.innerWidth <= MOBILE_BP;
  }

  function createOS(callbacks) {
    var cb = callbacks || {};
    var shell = document.getElementById('desktop-shell');
    var stage = document.getElementById('os-stage');
    var emptyState = document.getElementById('os-empty-state');
    var restoreBtn = document.getElementById('btn-restore-windows');
    var resetLayoutBtn = document.getElementById('btn-reset-layout');

    var mode = (shell && shell.getAttribute('data-mode')) || 'present';
    var activeId = 'start';
    var zTop = 30;
    var drag = null;

    var winEls = {};
    var dockEls = {};
    var iconEls = {};
    var winState = {};
    var winZ = {};
    var positions = {};

    WIN_IDS.forEach(function (id, idx) {
      winEls[id] = document.getElementById('win-' + id);
      dockEls[id] = document.querySelector('[data-dock-win="' + id + '"]');
      iconEls[id] = document.querySelector('[data-open-win="' + id + '"]');
      winState[id] = id === 'start' ? 'open' : 'closed';
      winZ[id] = 20 + idx;
      positions[id] = { x: 0, y: 0 };
    });

    function computeCascadePositions() {
      var stageW = stage ? stage.clientWidth : 1280;
      var stageH = stage ? stage.clientHeight : 720;
      var maxDx = Math.max(0, stageW - 136 - Math.min(1080, stageW - 168) - 16);
      var maxDy = Math.max(0, stageH - 24 - Math.min(740, stageH - 48) - 12);
      var stepX = Math.min(28, Math.floor(maxDx / 4));
      var stepY = Math.min(16, Math.floor(maxDy / 3));

      WIN_IDS.forEach(function (id, i) {
        var slot = i % 4;
        positions[id] = {
          x: clamp(slot * stepX, 0, Math.max(0, maxDx)),
          y: clamp(slot * stepY, 0, Math.max(0, maxDy))
        };
      });
    }

    function applyTransform(id) {
      var el = winEls[id];
      if (!el) return;
      if (mode !== 'free' || isMobileViewport() || el.classList.contains('is-maximized')) {
        el.style.transform = '';
        return;
      }
      var pos = positions[id] || { x: 0, y: 0 };
      el.style.transform = 'translate3d(' + pos.x + 'px, ' + pos.y + 'px, 0)';
    }

    function getOpenIds() {
      return WIN_IDS.filter(function (id) {
        return winState[id] === 'open';
      });
    }

    function pickTopOpenWindow(excludeId) {
      var bestId = null;
      var bestZ = -1;
      WIN_IDS.forEach(function (id) {
        if (id === excludeId || winState[id] !== 'open') return;
        if (winZ[id] > bestZ) {
          bestZ = winZ[id];
          bestId = id;
        }
      });
      return bestId;
    }

    function syncModeButtons() {
      var modeBtns = document.querySelectorAll('[data-set-mode]');
      modeBtns.forEach(function (btn) {
        var isCurrent = btn.getAttribute('data-set-mode') === mode;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });
    }

    function syncUi() {
      if (!shell) return;
      shell.setAttribute('data-mode', mode);
      syncModeButtons();

      var openIds = getOpenIds();
      var isEmpty = openIds.length === 0;
      if (emptyState) {
        emptyState.hidden = !isEmpty;
      }
      shell.setAttribute('data-ux-state', isEmpty ? 'empty' : 'ideal');

      WIN_IDS.forEach(function (id) {
        var el = winEls[id];
        var dock = dockEls[id];
        var icon = iconEls[id];
        var st = winState[id];

        if (el) {
          var isVisible = mode === 'present' ? (st === 'open' && id === activeId) : (st === 'open');
          var isActive = isVisible && id === activeId;

          el.classList.toggle('is-open', isVisible);
          el.classList.toggle('is-active', isActive);
          el.inert = !isVisible;

          // Preserve explicit loading/error state on cases window when active
          var currentUx = el.getAttribute('data-ux-state');
          if (isActive) {
            if (id !== 'cases' || (currentUx !== 'loading' && currentUx !== 'error')) {
              el.setAttribute('data-ux-state', 'ideal');
            }
          } else {
            el.setAttribute('data-ux-state', 'partial');
          }

          applyTransform(id);
        }

        if (dock) {
          var dockActive = st === 'open' && id === activeId;
          dock.classList.toggle('is-active', dockActive);
          dock.classList.toggle('is-minimized', st === 'minimized');
          dock.setAttribute('aria-pressed', dockActive ? 'true' : 'false');
          dock.title = st === 'minimized' ? 'Свёрнуто — нажмите, чтобы открыть' : '';
        }

        if (icon) {
          icon.classList.toggle('is-active', st === 'open' && id === activeId);
        }
      });
    }

    function focusWindow(id, opts) {
      var options = opts || {};
      if (!winEls[id]) return;

      var prevActive = activeId;
      if (options.ensureOpen !== false) {
        winState[id] = 'open';
      }
      activeId = id;
      zTop += 1;
      winZ[id] = zTop;
      winEls[id].style.zIndex = String(zTop);

      if (options.resetScroll) {
        resetWindowScroll(id);
      }

      if (mode === 'present' && prevActive && prevActive !== id && typeof cb.onWindowHide === 'function') {
        cb.onWindowHide(prevActive);
      }

      syncUi();

      if (typeof cb.onWindowShow === 'function') {
        cb.onWindowShow(id);
      }

      if (options.focusTitle) {
        focusWindowTitle(id);
      }
    }

    function focusWindowTitle(id) {
      var titleEl = document.getElementById('win-title-' + id);
      if (titleEl && !winEls[id].inert) {
        try {
          titleEl.focus({ preventScroll: true });
        } catch (err) {
          titleEl.focus();
        }
      }
    }

    function resetWindowScroll(id) {
      var el = winEls[id];
      if (!el) return;
      var body = el.querySelector('.os-window__body');
      if (body) {
        body.scrollTop = 0;
      }
    }

    function minimizeWindow(id) {
      if (!winEls[id]) return;
      winState[id] = 'minimized';
      winEls[id].classList.remove('is-maximized');

      if (typeof cb.onWindowHide === 'function') {
        cb.onWindowHide(id);
      }

      if (activeId === id) {
        activeId = pickTopOpenWindow(id);
      }
      syncUi();

      var dockBtn = dockEls[id];
      if (dockBtn) {
        try {
          dockBtn.focus({ preventScroll: true });
        } catch (err) {
          dockBtn.focus();
        }
      }
    }

    function closeWindow(id) {
      if (!winEls[id]) return;
      winState[id] = 'closed';
      winEls[id].classList.remove('is-maximized');

      if (typeof cb.onWindowHide === 'function') {
        cb.onWindowHide(id);
      }

      if (activeId === id) {
        activeId = pickTopOpenWindow(id);
      }
      syncUi();

      var targetFocus = null;
      if (!isMobileViewport() && mode === 'free' && iconEls[id] && iconEls[id].offsetParent !== null) {
        targetFocus = iconEls[id];
      } else if (dockEls[id]) {
        targetFocus = dockEls[id];
      }

      if (targetFocus) {
        try {
          targetFocus.focus({ preventScroll: true });
        } catch (err) {
          targetFocus.focus();
        }
      }
    }

    function toggleMaximize(id) {
      var el = winEls[id];
      if (!el || mode !== 'free' || isMobileViewport()) return;
      el.classList.toggle('is-maximized');
      focusWindow(id, { ensureOpen: true });
    }

    function setMode(nextMode, opts) {
      var options = opts || {};
      if (nextMode !== 'present' && nextMode !== 'free') return;
      if (isMobileViewport() && nextMode === 'free') {
        // Mobile viewport always renders single-window mode cleanly
        nextMode = 'present';
      }

      var prevMode = mode;
      mode = nextMode;

      if (mode === 'free') {
        computeCascadePositions();
        var openIds = getOpenIds();
        if (openIds.length <= 1) {
          var starter = ['start', 'agent', 'cases'];
          starter.forEach(function (id) {
            if (winState[id] === 'closed') {
              winState[id] = 'open';
            }
          });
        }
        if (!activeId || winState[activeId] !== 'open') {
          activeId = pickTopOpenWindow(null) || 'start';
          winState[activeId] = 'open';
        }
        zTop += 1;
        winZ[activeId] = zTop;
        if (winEls[activeId]) {
          winEls[activeId].style.zIndex = String(zTop);
        }
      } else {
        // Entering present mode
        WIN_IDS.forEach(function (id) {
          if (winEls[id]) winEls[id].classList.remove('is-maximized');
        });
        if (!activeId || winState[activeId] !== 'open') {
          activeId = pickTopOpenWindow(null) || 'start';
          winState[activeId] = 'open';
        }
        // Pause non-active windows (e.g. cases video if switching to present on another window)
        WIN_IDS.forEach(function (id) {
          if (id !== activeId && typeof cb.onWindowHide === 'function') {
            cb.onWindowHide(id);
          }
        });
      }

      syncUi();

      if (prevMode !== mode && !options.silent && typeof cb.onModeChange === 'function') {
        cb.onModeChange(mode, activeId);
      }
    }

    function resetLayout() {
      computeCascadePositions();
      WIN_IDS.forEach(function (id) {
        if (winEls[id]) {
          winEls[id].classList.remove('is-maximized');
        }
      });
      if (getOpenIds().length === 0) {
        winState.start = 'open';
        winState.agent = 'open';
        winState.cases = 'open';
        activeId = 'start';
      }
      if (activeId && winState[activeId] === 'open') {
        zTop += 1;
        winZ[activeId] = zTop;
        if (winEls[activeId]) winEls[activeId].style.zIndex = String(zTop);
      }
      syncUi();
      if (activeId) focusWindowTitle(activeId);
    }

    function restoreWindows() {
      computeCascadePositions();
      WIN_IDS.forEach(function (id) {
        if (winEls[id]) winEls[id].classList.remove('is-maximized');
      });

      if (mode === 'free') {
        winState.start = 'open';
        winState.agent = 'open';
        winState.cases = 'open';
        focusWindow('start', { ensureOpen: true, focusTitle: true, resetScroll: true });
      } else {
        winState.start = 'open';
        if (typeof cb.onRestorePresent === 'function') {
          cb.onRestorePresent();
        } else {
          focusWindow('start', { ensureOpen: true, focusTitle: true, resetScroll: true });
        }
      }
    }

    function activateTab(winId, tabId) {
      var winEl = winEls[winId];
      if (!winEl) return;

      var tabBtns = winEl.querySelectorAll('[data-tab-group="' + winId + '"]');
      var panels = winEl.querySelectorAll('[data-tab-panel^="' + winId + ':"]');
      var targetPanelKey = winId + ':' + tabId;
      var prevTab = null;

      tabBtns.forEach(function (btn) {
        if (btn.classList.contains('is-active')) {
          prevTab = btn.getAttribute('data-tab');
        }
        var active = btn.getAttribute('data-tab') === tabId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      panels.forEach(function (panel) {
        var active = panel.getAttribute('data-tab-panel') === targetPanelKey;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });

      if (typeof cb.onTabChange === 'function') {
        cb.onTabChange(winId, tabId, prevTab);
      }
    }

    function getActiveTab(winId) {
      var winEl = winEls[winId];
      if (!winEl) return null;
      var activeBtn = winEl.querySelector('[data-tab-group="' + winId + '"].is-active');
      return activeBtn ? activeBtn.getAttribute('data-tab') : null;
    }

    // -----------------------------------------------------------------------
    // 60fps Compositor-only rAF Drag (strictly on outer .os-window)
    // -----------------------------------------------------------------------
    function onPointerDown(e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      var targetWin = e.target.closest('.os-window');
      if (targetWin && mode === 'free') {
        var clickedWinId = targetWin.getAttribute('data-win');
        if (clickedWinId && clickedWinId !== activeId) {
          focusWindow(clickedWinId, { ensureOpen: false });
        }
      }

      if (mode !== 'free' || isMobileViewport()) return;

      var handle = e.target.closest('[data-drag-handle]');
      if (!handle || e.target.closest('.win-ctrl') || e.target.closest('button')) return;

      var winEl = handle.closest('.os-window');
      if (!winEl || winEl.classList.contains('is-maximized')) return;

      var id = winEl.getAttribute('data-win');
      if (!id || !stage) return;

      focusWindow(id, { ensureOpen: true });

      // Single getBoundingClientRect() read on pointerdown — zero reads during move/rAF
      var winRect = winEl.getBoundingClientRect();
      var stageRect = stage.getBoundingClientRect();
      var currentPos = positions[id] || { x: 0, y: 0 };
      var baseLeft = winRect.left - currentPos.x;
      var baseTop = winRect.top - currentPos.y;
      var minVisibleX = Math.min(200, winRect.width);
      var titleH = 52;

      var minX = Math.round(stageRect.left - winRect.width + minVisibleX - baseLeft);
      var maxX = Math.round(stageRect.right - minVisibleX - baseLeft);
      var minY = Math.round(stageRect.top + 4 - baseTop);
      var maxY = Math.round(stageRect.bottom - titleH - baseTop);

      winEl.style.willChange = 'transform';
      winEl.classList.add('is-dragging');

      try {
        handle.setPointerCapture(e.pointerId);
      } catch (err) {
        // Synthetic pointer events in tests may not support capture
      }

      drag = {
        id: id,
        winEl: winEl,
        handle: handle,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startX: currentPos.x,
        startY: currentPos.y,
        curX: currentPos.x,
        curY: currentPos.y,
        minX: minX,
        maxX: maxX,
        minY: minY,
        maxY: maxY,
        rafId: 0,
        dirty: false
      };
    }

    function commitDragFrame() {
      if (!drag) return;
      drag.rafId = 0;
      if (!drag.dirty) return;
      drag.dirty = false;
      drag.winEl.style.transform = 'translate3d(' + drag.curX + 'px, ' + drag.curY + 'px, 0)';
      positions[drag.id] = { x: drag.curX, y: drag.curY };
    }

    function onPointerMove(e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      var nextX = Math.round(clamp(drag.startX + (e.clientX - drag.startClientX), drag.minX, drag.maxX));
      var nextY = Math.round(clamp(drag.startY + (e.clientY - drag.startClientY), drag.minY, drag.maxY));
      if (nextX === drag.curX && nextY === drag.curY) return;

      drag.curX = nextX;
      drag.curY = nextY;
      drag.dirty = true;

      if (!drag.rafId) {
        drag.rafId = global.requestAnimationFrame(commitDragFrame);
      }
    }

    function endDrag(e) {
      if (!drag) return;
      if (e && typeof e.pointerId === 'number' && e.pointerId !== drag.pointerId) return;

      if (drag.rafId) {
        global.cancelAnimationFrame(drag.rafId);
        drag.rafId = 0;
      }
      if (drag.dirty) {
        drag.winEl.style.transform = 'translate3d(' + drag.curX + 'px, ' + drag.curY + 'px, 0)';
        positions[drag.id] = { x: drag.curX, y: drag.curY };
        drag.dirty = false;
      }

      drag.winEl.style.willChange = 'auto';
      drag.winEl.classList.remove('is-dragging');
      try {
        drag.handle.releasePointerCapture(drag.pointerId);
      } catch (err) {
        // Ignore if not captured
      }
      drag = null;
    }

    // -----------------------------------------------------------------------
    // Delegated UI Events
    // -----------------------------------------------------------------------
    function onClick(e) {
      var btn = e.target.closest('button');

      // Mode switch buttons
      var modeBtn = e.target.closest('[data-set-mode]');
      if (modeBtn) {
        modeBtn.blur();
        setMode(modeBtn.getAttribute('data-set-mode'));
        return;
      }

      // Desktop icon
      var iconBtn = e.target.closest('[data-open-win]');
      if (iconBtn) {
        var targetWin = iconBtn.getAttribute('data-open-win');
        iconBtn.blur();
        if (mode === 'present' && typeof cb.onSelectWindowInPresent === 'function') {
          cb.onSelectWindowInPresent(targetWin);
        } else {
          focusWindow(targetWin, { ensureOpen: true, focusTitle: true });
        }
        return;
      }

      // Dock button
      var dockBtn = e.target.closest('[data-dock-win]');
      if (dockBtn) {
        var dockWin = dockBtn.getAttribute('data-dock-win');
        dockBtn.blur();
        if (mode === 'present') {
          if (typeof cb.onSelectWindowInPresent === 'function') {
            cb.onSelectWindowInPresent(dockWin);
          } else {
            focusWindow(dockWin, { ensureOpen: true, focusTitle: true });
          }
        } else if (winState[dockWin] === 'open' && activeId === dockWin && !isMobileViewport()) {
          minimizeWindow(dockWin);
        } else {
          focusWindow(dockWin, { ensureOpen: true, focusTitle: true });
        }
        return;
      }

      // Window controls (minimize / maximize / close)
      var ctrlBtn = e.target.closest('[data-win-action]');
      if (ctrlBtn) {
        var action = ctrlBtn.getAttribute('data-win-action');
        var ownerWin = ctrlBtn.closest('.os-window');
        var ownerId = ownerWin ? ownerWin.getAttribute('data-win') : null;
        if (!ownerId) return;

        if (action === 'minimize') {
          minimizeWindow(ownerId);
        } else if (action === 'maximize') {
          ctrlBtn.blur();
          toggleMaximize(ownerId);
        } else if (action === 'close') {
          closeWindow(ownerId);
        }
        return;
      }

      // Restore windows (empty state CTA)
      if (restoreBtn && e.target.closest('[data-action="restore-windows"]')) {
        restoreBtn.blur();
        restoreWindows();
        return;
      }

      // Reset layout (free mode dock button)
      if (resetLayoutBtn && e.target.closest('[data-action="reset-layout"]')) {
        resetLayoutBtn.blur();
        resetLayout();
        return;
      }

      // Window tabs
      var tabBtn = e.target.closest('[data-tab-group][data-tab]');
      if (tabBtn) {
        tabBtn.blur();
        activateTab(tabBtn.getAttribute('data-tab-group'), tabBtn.getAttribute('data-tab'));
        return;
      }

      // Quick cross-tab / cross-window jump ([data-open-tab="win:tab"])
      var openTabBtn = e.target.closest('[data-open-tab]');
      if (openTabBtn) {
        openTabBtn.blur();
        var spec = openTabBtn.getAttribute('data-open-tab') || '';
        var parts = spec.split(':');
        if (parts.length === 2) {
          if (mode === 'present' && typeof cb.onOpenTabInPresent === 'function') {
            cb.onOpenTabInPresent(parts[0], parts[1]);
          } else {
            focusWindow(parts[0], { ensureOpen: true, resetScroll: true });
            activateTab(parts[0], parts[1]);
          }
        }
        return;
      }

      // Mandatory btn.blur() after clicking any non-focus-transferring button
      if (btn && !btn.matches('[data-lightbox-close]')) {
        btn.blur();
      }
    }

    var resizeRaf = 0;
    function onResize() {
      if (resizeRaf) return;
      resizeRaf = global.requestAnimationFrame(function () {
        resizeRaf = 0;
        if (isMobileViewport() && mode === 'free') {
          setMode('present');
          return;
        }
        if (mode === 'free') {
          WIN_IDS.forEach(applyTransform);
        }
      });
    }

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', endDrag);
    document.addEventListener('pointercancel', endDrag);
    document.addEventListener('click', onClick);
    global.addEventListener('resize', onResize);

    computeCascadePositions();
    syncUi();

    return {
      WIN_IDS: WIN_IDS,
      getMode: function () { return mode; },
      getActiveId: function () { return activeId; },
      getWindowState: function (id) { return winState[id]; },
      setMode: setMode,
      focusWindow: focusWindow,
      focusWindowTitle: focusWindowTitle,
      resetWindowScroll: resetWindowScroll,
      minimizeWindow: minimizeWindow,
      closeWindow: closeWindow,
      toggleMaximize: toggleMaximize,
      resetLayout: resetLayout,
      restoreWindows: restoreWindows,
      activateTab: activateTab,
      getActiveTab: getActiveTab,
      syncUi: syncUi,
      unmaximizeAll: function () {
        var changed = false;
        WIN_IDS.forEach(function (id) {
          if (winEls[id] && winEls[id].classList.contains('is-maximized')) {
            winEls[id].classList.remove('is-maximized');
            applyTransform(id);
            changed = true;
          }
        });
        return changed;
      },
      setCallbacks: function (nextCb) {
        cb = Object.assign({}, cb, nextCb || {});
      }
    };
  }

  NS.createOS = createOS;
})(window);
