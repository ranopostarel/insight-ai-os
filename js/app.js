/* ==========================================================================
   INSIGHT // AI OS v7 — Application Bootstrap (Checkpoint B)
   Clean module wiring, defensive error handling, initial #step-1 / hash load.
   ========================================================================== */

(function (global) {
  'use strict';

  var NS = (global.INSIGHT_OS = global.INSIGHT_OS || {});

  function showFatalState(message) {
    var shell = document.getElementById('desktop-shell');
    var empty = document.getElementById('os-empty-state');
    if (shell) shell.setAttribute('data-ux-state', 'error');
    if (empty) {
      empty.hidden = false;
      var text = empty.querySelector('.body-text');
      if (text) text.textContent = message;
    }
  }

  function bootstrap() {
    if (!global.INSIGHT_CONTENT) {
      showFatalState('Не удалось загрузить данные воркшопа. Обновите страницу.');
      return;
    }

    if (
      typeof NS.createOS !== 'function' ||
      typeof NS.createWidgets !== 'function' ||
      typeof NS.createDeck !== 'function'
    ) {
      showFatalState('Не все модули интерфейса загрузились. Обновите страницу.');
      return;
    }

    try {
      var os = NS.createOS();
      var widgets = NS.createWidgets(os);
      var deck = NS.createDeck(os, widgets);

      os.setCallbacks({
        onWindowHide: function (winId) {
          if (winId === 'cases') {
            widgets.pauseVideo();
          } else if (winId === 'agent') {
            widgets.cancelSimulator();
          }
        },
        onWindowShow: function (winId) {
          if (winId === 'cases' && os.getActiveTab('cases') === 'video') {
            widgets.ensureVideoSrcAttached();
          }
        },
        onTabChange: function (winId, tabId, prevTab) {
          if (winId === 'cases') {
            if (prevTab === 'video' && tabId !== 'video') {
              widgets.pauseVideo();
            } else if (tabId === 'video') {
              widgets.ensureVideoSrcAttached();
            }
          } else if (winId === 'agent' && prevTab === 'sim' && tabId !== 'sim') {
            widgets.cancelSimulator();
          }
        },
        onSelectWindowInPresent: function (winId) {
          deck.goToWindow(winId);
        },
        onOpenTabInPresent: function (winId, tabId) {
          deck.goToWindow(winId, tabId);
        },
        onModeChange: function (nextMode, activeWinId) {
          if (nextMode === 'present' && activeWinId) {
            deck.syncStepToWindow(activeWinId);
          }
        },
        onRestorePresent: function () {
          deck.go(deck.getCurrentIndex());
        }
      });

      var startIndex = deck.parseInitialStep();
      deck.go(startIndex, { skipFocus: true });

      NS.api = {
        os: os,
        widgets: widgets,
        deck: deck
      };
    } catch (err) {
      showFatalState('Ошибка запуска интерфейса. Обновите страницу.');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})(window);
