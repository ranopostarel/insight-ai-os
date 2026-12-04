/* ==========================================================================
   INSIGHT // AI OS v7 — Presentation Deck State Machine (Checkpoint B)
   7-step go(index) pipeline, dynamic step counter from INSIGHT_CONTENT.deckSteps,
   safe keyboard filters, hash sync (#step-N), btn.blur() enforcement.
   ========================================================================== */

(function (global) {
  'use strict';

  var NS = (global.INSIGHT_OS = global.INSIGHT_OS || {});

  var INTERACTIVE_SELECTOR =
    'input, textarea, select, button, a[href], summary, [role="tablist"], [role="tab"], [contenteditable], video';

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  function parseHashStep(total) {
    var raw = (global.location && global.location.hash) || '';
    var match = raw.match(/^#step-(\d+)$/i);
    if (!match) return 0;
    var parsed = parseInt(match[1], 10) - 1;
    if (!Number.isFinite(parsed)) return 0;
    return Math.max(0, Math.min(total - 1, parsed));
  }

  function createDeck(os, widgets) {
    var content = global.INSIGHT_CONTENT;
    var steps = (content && Array.isArray(content.deckSteps)) ? content.deckSteps : [];
    var counterEl = document.getElementById('step-counter');
    var prevBtn = document.getElementById('btn-prev');
    var nextBtn = document.getElementById('btn-next');

    var currentIndex = 0;

    function updateCounter(index) {
      if (counterEl && steps.length > 0) {
        counterEl.textContent = pad2(index + 1) + ' / ' + pad2(steps.length);
      }
      if (prevBtn) {
        prevBtn.setAttribute('aria-disabled', index <= 0 ? 'true' : 'false');
      }
      if (nextBtn) {
        nextBtn.setAttribute('aria-disabled', index >= steps.length - 1 ? 'true' : 'false');
      }
    }

    function updateHash(index) {
      var nextHash = '#step-' + (index + 1);
      if (global.location && global.location.hash === nextHash) return;
      try {
        if (global.history && typeof global.history.replaceState === 'function') {
          global.history.replaceState(null, '', nextHash);
        } else {
          global.location.hash = nextHash;
        }
      } catch (err) {
        // Ignore history restrictions on opaque origins
      }
    }

    /**
     * Strict 7-step transition contract (CONTRACT.md & SITE_INTERACTIVE_BRIEF_V7.md):
     * 1. Cancel active simulator run & timers
     * 2. Close open lightbox / overlays
     * 3. Pause <video> if target step is not a video case
     * 4. Reset scrollTop = 0 in target window
     * 5. Hide other windows with inert = true in present mode
     * 6. Activate target window/tab/sub-state and focus #win-title-<id> (preventScroll: true)
     * 7. Update #step-counter (from deckSteps.length) and #step-N via history.replaceState
     */
    function go(index, opts) {
      if (!steps.length) return;
      var options = opts || {};
      var targetIdx = Math.max(0, Math.min(steps.length - 1, index));
      var step = steps[targetIdx];
      if (!step) return;

      currentIndex = targetIdx;

      // Step 1: Cancel active simulator run & timers
      if (widgets && typeof widgets.cancelSimulator === 'function') {
        widgets.cancelSimulator();
      }

      // Step 2: Close open lightbox / overlays
      if (widgets && typeof widgets.closeLightbox === 'function') {
        widgets.closeLightbox({ restoreFocus: false });
      }

      // Step 3: Pause video if target step is not a video case
      var isVideoStep = step.win === 'cases' && step.tab === 'video';
      if (!isVideoStep && widgets && typeof widgets.pauseVideo === 'function') {
        widgets.pauseVideo();
      }

      // Step 4: Reset scrollTop = 0 inside target window
      os.resetWindowScroll(step.win);

      // Step 5: Ensure present mode and hide other windows with inert = true
      if (os.getMode() !== 'present') {
        os.setMode('present', { silent: true });
      }
      os.focusWindow(step.win, { ensureOpen: true, focusTitle: false, resetScroll: true });

      // Step 6: Activate target tab/sub-state & focus window heading
      if (step.tab) {
        os.activateTab(step.win, step.tab);
      }

      if (widgets) {
        if (typeof step.simIndex === 'number' && typeof widgets.selectSimPreset === 'function') {
          widgets.selectSimPreset(step.simIndex);
        }
        if (typeof step.videoIndex === 'number' && typeof widgets.selectVideoTrack === 'function') {
          widgets.selectVideoTrack(step.videoIndex, { lazyLoad: true });
        }
        if (typeof step.screenIndex === 'number' && typeof widgets.selectScreenCase === 'function') {
          widgets.selectScreenCase(step.screenIndex);
        }
        if (typeof step.memeIndex === 'number' && typeof widgets.selectMeme === 'function') {
          widgets.selectMeme(step.memeIndex);
        }
        if (typeof step.practiceStep === 'number' && typeof widgets.selectPracticeStep === 'function') {
          widgets.selectPracticeStep(step.practiceStep);
        }
      }

      if (!options.skipFocus) {
        os.focusWindowTitle(step.win);
      }

      // Step 7: Update counter & hash (#step-N)
      updateCounter(currentIndex);
      if (!options.skipHash) {
        updateHash(currentIndex);
      }
    }

    function next() {
      if (currentIndex < steps.length - 1) {
        go(currentIndex + 1);
      }
    }

    function prev() {
      if (currentIndex > 0) {
        go(currentIndex - 1);
      }
    }

    function goToWindow(winId, tabId) {
      var idx = -1;
      if (tabId) {
        idx = steps.findIndex(function (s) {
          return s.win === winId && s.tab === tabId;
        });
      }
      if (idx === -1) {
        idx = steps.findIndex(function (s) {
          return s.win === winId;
        });
      }
      if (idx !== -1) {
        go(idx);
        if (tabId && steps[idx].tab !== tabId) {
          os.activateTab(winId, tabId);
        }
      } else {
        os.focusWindow(winId, { ensureOpen: true, focusTitle: true, resetScroll: true });
        if (tabId) os.activateTab(winId, tabId);
      }
    }

    function syncStepToWindow(winId) {
      var currentStep = steps[currentIndex];
      if (currentStep && currentStep.win === winId) return;
      var idx = steps.findIndex(function (s) {
        return s.win === winId;
      });
      if (idx !== -1) {
        currentIndex = idx;
        updateCounter(currentIndex);
        updateHash(currentIndex);
      }
    }

    function isInteractiveElement(el) {
      if (!el || el === document.body || el === document.documentElement) return false;
      if (el.isContentEditable) return true;
      return Boolean(el.closest && el.closest(INTERACTIVE_SELECTOR));
    }

    function onClick(e) {
      var actionBtn = e.target.closest('[data-deck-action]');
      if (!actionBtn) return;
      actionBtn.blur();
      var action = actionBtn.getAttribute('data-deck-action');
      if (action === 'next') {
        next();
      } else if (action === 'prev') {
        prev();
      }
    }

    function onKeyDown(e) {
      // Escape closes lightbox first, otherwise unmaximizes windows
      if (e.key === 'Escape') {
        if (widgets && typeof widgets.isLightboxOpen === 'function' && widgets.isLightboxOpen()) {
          e.preventDefault();
          widgets.closeLightbox({ restoreFocus: true });
          return;
        }
        os.unmaximizeAll();
        return;
      }

      // Ignore any modifier shortcuts (Cmd/Ctrl/Alt/Shift)
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;

      // Ignore when lightbox is open
      if (widgets && typeof widgets.isLightboxOpen === 'function' && widgets.isLightboxOpen()) {
        return;
      }

      // Deck navigation shortcuts active only in present mode
      if (os.getMode() !== 'present') return;

      var isDeckKey = e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.code === 'Space' || e.key === ' ';
      if (!isDeckKey) return;

      // Never hijack keys inside inputs, buttons, tabs, interactive controls or <video>
      if (isInteractiveElement(e.target) || isInteractiveElement(document.activeElement)) {
        return;
      }

      e.preventDefault();
      if (e.key === 'ArrowLeft') {
        prev();
      } else {
        next();
      }
    }

    function onHashChange() {
      if (!steps.length) return;
      var idx = parseHashStep(steps.length);
      if (idx !== currentIndex || os.getMode() !== 'present') {
        go(idx, { skipHash: true });
      }
    }

    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeyDown);
    global.addEventListener('hashchange', onHashChange);

    updateCounter(0);

    return {
      go: go,
      next: next,
      prev: prev,
      goToWindow: goToWindow,
      syncStepToWindow: syncStepToWindow,
      parseInitialStep: function () {
        return parseHashStep(steps.length);
      },
      getCurrentIndex: function () {
        return currentIndex;
      },
      getTotalSteps: function () {
        return steps.length;
      }
    };
  }

  NS.createDeck = createDeck;
})(window);
