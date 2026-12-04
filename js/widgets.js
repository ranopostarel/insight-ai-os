/* ==========================================================================
   INSIGHT // AI OS v7 — Interactive Widgets & Media Engine (Checkpoint B)
   Strict DOM/Data Contract:
   - localStorage wrapped in try/catch (0 secrets, 3 versioned keys)
   - scaleX progress bars & seekbar (compositor-only)
   - textContent-only simulator log + AbortController / ++simRunId
   - Lazy <video> src + 5 player states + 5s loading timeout + auto-pause
   - Triple-fallback [data-copy] + live region announcement
   - Honest time calculator with clamp, payback & edge verdicts
   ========================================================================== */

(function (global) {
  'use strict';

  var NS = (global.INSIGHT_OS = global.INSIGHT_OS || {});

  var STORAGE_KEYS = {
    prep: 'insight_os:v1:prep',
    practice: 'insight_os:v1:practice',
    os: 'insight_os:v1:os'
  };

  var PLAYER_LOAD_TIMEOUT_MS = 5000;

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function fmtTime(sec) {
    var safe = Number.isFinite(sec) && sec >= 0 ? Math.floor(sec) : 0;
    return pad2(Math.floor(safe / 60)) + ':' + pad2(safe % 60);
  }

  function fmtHours(num) {
    return num.toFixed(1).replace('.', ',');
  }

  function pluralWeeks(n) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'неделю';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'недели';
    return 'недель';
  }

  function storageRead(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function storageWrite(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // Private mode or storage quota exceeded — degrade silently
    }
  }

  function storageReadString(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw === null ? fallback : raw;
    } catch (err) {
      return fallback;
    }
  }

  function storageWriteString(key, value) {
    try {
      global.localStorage.setItem(key, String(value));
    } catch (err) {
      // Private mode — degrade silently
    }
  }

  function prefersReducedMotion() {
    return Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function createWidgets(os) {
    var content = global.INSIGHT_CONTENT;
    var liveRegion = document.getElementById('os-live-region');
    var compactMedia = global.matchMedia ? global.matchMedia('(max-width: 480px)') : null;

    var announceTimer = 0;
    function announce(message) {
      if (!liveRegion || !message) return;
      if (announceTimer) global.clearTimeout(announceTimer);
      liveRegion.textContent = '';
      announceTimer = global.setTimeout(function () {
        announceTimer = 0;
        liveRegion.textContent = message;
      }, 30);
    }

    // =======================================================================
    // UNIVERSAL [data-copy] WITH TRIPLE FALLBACK
    // =======================================================================
    function selectFallbackElement(btn) {
      var box = btn.closest('.cmd-box, .prompt-card, .sim-prompt-row, .paper-card');
      if (!box) return false;
      var target = box.querySelector('.cmd-code, .prompt-text, #sim-prompt-text, code');
      if (!target || !global.getSelection) return false;
      try {
        var range = document.createRange();
        range.selectNodeContents(target);
        var sel = global.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        return true;
      } catch (err) {
        return false;
      }
    }

    function copyTextWithFallback(text, btn) {
      var tryLegacy = function () {
        var ok = false;
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '0';
          ta.style.left = '-9999px';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          ta.setSelectionRange(0, text.length);
          ok = document.execCommand('copy');
          ta.remove();
        } catch (err) {
          ok = false;
        }
        if (ok) return 'copied';
        return selectFallbackElement(btn) ? 'selected' : 'failed';
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && global.isSecureContext) {
        return navigator.clipboard.writeText(text).then(
          function () { return 'copied'; },
          function () { return tryLegacy(); }
        );
      }
      return Promise.resolve(tryLegacy());
    }

    function handleCopyClick(btn) {
      var text = btn.getAttribute('data-copy');
      if (!text) return;

      if (!btn.dataset.origLabel) {
        btn.dataset.origLabel = btn.textContent;
      }

      copyTextWithFallback(text, btn).then(function (status) {
        if (btn._copyTimer) {
          global.clearTimeout(btn._copyTimer);
        }

        if (status === 'copied') {
          btn.classList.add('is-copied');
          btn.textContent = 'Скопировано ✓';
          announce('Скопировано в буфер обмена');
        } else {
          btn.classList.remove('is-copied');
          btn.textContent = 'Нажмите Cmd+C / Ctrl+C';
          announce('Текст выделен, нажмите Cmd+C или Ctrl+C');
        }

        btn._copyTimer = global.setTimeout(function () {
          btn._copyTimer = 0;
          btn.classList.remove('is-copied');
          btn.textContent = btn.dataset.origLabel || 'Скопировать';
        }, 1500);
      });
    }

    // =======================================================================
    // 01 START — PREP CHECKLIST (insight_os:v1:prep)
    // =======================================================================
    var prepContainer = document.getElementById('prep-checklist');
    var prepFill = document.getElementById('prep-progress-fill');
    var prepLabel = document.getElementById('prep-progress-label');
    var prepResetBtn = document.getElementById('btn-reset-prep');
    var prepItems = (content && Array.isArray(content.prep)) ? content.prep : [];

    var prepState = {};
    (function loadPrepState() {
      var saved = storageRead(STORAGE_KEYS.prep, null);
      prepItems.forEach(function (item) {
        prepState[item.key] = Boolean(saved && typeof saved === 'object' && saved[item.key]);
      });
    })();

    function updatePrepProgress() {
      var total = prepItems.length;
      var done = prepItems.reduce(function (acc, item) {
        return acc + (prepState[item.key] ? 1 : 0);
      }, 0);
      var ratio = total > 0 ? done / total : 0;
      if (prepFill) {
        prepFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
      if (prepLabel) {
        prepLabel.textContent = done + ' из ' + total + ' готово';
      }
    }

    function renderPrepChecklist() {
      if (!prepContainer) return;
      prepContainer.textContent = '';

      prepItems.forEach(function (item) {
        var checked = Boolean(prepState[item.key]);
        var card = el('div', 'check-item' + (checked ? ' is-done' : ''));
        var label = el('label', 'check-label');
        var input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = checked;
        input.setAttribute('data-prep-key', item.key);

        var copy = document.createElement('div');
        copy.appendChild(el('div', 'check-title', item.num + ' · ' + item.title));
        copy.appendChild(el('p', 'check-desc', item.desc));

        label.appendChild(input);
        label.appendChild(copy);
        card.appendChild(label);
        prepContainer.appendChild(card);

        input.addEventListener('change', function () {
          prepState[item.key] = input.checked;
          card.classList.toggle('is-done', input.checked);
          storageWrite(STORAGE_KEYS.prep, prepState);
          updatePrepProgress();
          announce(item.title + (input.checked ? ': отмечено' : ': снято'));
        });
      });

      updatePrepProgress();
    }

    if (prepResetBtn) {
      prepResetBtn.addEventListener('click', function () {
        prepItems.forEach(function (item) {
          prepState[item.key] = false;
        });
        storageWrite(STORAGE_KEYS.prep, prepState);
        renderPrepChecklist();
        announce('Отметки подготовки сброшены');
      });
    }

    // =======================================================================
    // 02 AGENT — COMPARE, ARCH DIAGRAM, MEMORY/MCP, SIMULATOR
    // =======================================================================
    var compareCard = document.getElementById('agent-compare-card');
    var archDiagram = document.getElementById('agent-arch-diagram');
    var archDetail = document.getElementById('agent-arch-detail');
    var memoryList = document.getElementById('agent-memory-list');
    var mcpList = document.getElementById('agent-mcp-list');

    function renderCompare(modeKey) {
      if (!compareCard || !content || !content.agent || !content.agent.compare) return;
      var data = content.agent.compare[modeKey] || content.agent.compare.agent;

      document.querySelectorAll('[data-compare]').forEach(function (btn) {
        var active = btn.getAttribute('data-compare') === modeKey;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      compareCard.textContent = '';
      compareCard.appendChild(el('strong', '', data.title));
      var ul = document.createElement('ul');
      (data.points || []).forEach(function (pt) {
        ul.appendChild(el('li', '', pt));
      });
      compareCard.appendChild(ul);
    }

    function selectArchNode(nodeKey) {
      if (!archDetail || !content || !content.agent || !content.agent.archNodes) return;
      var node = content.agent.archNodes[nodeKey];
      if (!node) return;

      document.querySelectorAll('[data-arch-node]').forEach(function (btn) {
        var active = btn.getAttribute('data-arch-node') === nodeKey;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      archDetail.textContent = '';
      archDetail.appendChild(el('strong', '', node.title));
      archDetail.appendChild(el('p', '', node.text));
    }

    if (archDiagram) {
      archDiagram.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var nodes = Array.prototype.slice.call(archDiagram.querySelectorAll('[data-arch-node]'));
        var idx = nodes.indexOf(document.activeElement);
        if (idx === -1) return;
        e.preventDefault();
        e.stopPropagation();
        var nextIdx = e.key === 'ArrowRight'
          ? (idx + 1) % nodes.length
          : (idx - 1 + nodes.length) % nodes.length;
        nodes[nextIdx].focus();
        selectArchNode(nodes[nextIdx].getAttribute('data-arch-node'));
      });
    }

    function renderAgentLists() {
      if (!content || !content.agent) return;
      if (memoryList) {
        memoryList.textContent = '';
        (content.agent.memoryFiles || []).forEach(function (item) {
          var card = el('div', 'noir-card');
          card.appendChild(el('strong', '', item.name));
          card.appendChild(el('p', '', item.desc));
          memoryList.appendChild(card);
        });
      }
      if (mcpList) {
        mcpList.textContent = '';
        (content.agent.mcpServices || []).forEach(function (item) {
          var card = el('div', 'noir-card');
          card.appendChild(el('strong', '', item.name));
          card.appendChild(el('p', '', item.desc));
          mcpList.appendChild(card);
        });
      }
    }

    // Simulator
    var simPresetsEl = document.getElementById('sim-presets');
    var simConsole = document.getElementById('sim-console');
    var simPromptText = document.getElementById('sim-prompt-text');
    var simCopyBtn = document.getElementById('sim-copy-prompt');
    var simLogEl = document.getElementById('sim-log');
    var simResultEl = document.getElementById('sim-result');
    var simScenarios = (content && Array.isArray(content.simulator)) ? content.simulator : [];

    var simIndex = 0;
    var simRunId = 0;
    var simAbort = null;
    var simTimers = [];

    function clearSimTimers() {
      while (simTimers.length) {
        global.clearTimeout(simTimers.pop());
      }
    }

    function cancelSimulator(showStopLine) {
      simRunId += 1;
      if (simAbort) {
        try {
          simAbort.abort();
        } catch (err) {
          // Ignore
        }
        simAbort = null;
      }
      clearSimTimers();

      if (showStopLine && simConsole && simConsole.getAttribute('data-ux-state') === 'loading') {
        if (simLogEl) {
          simLogEl.appendChild(el('div', 'sim-line', 'Демонстрация остановлена.'));
        }
        simConsole.setAttribute('data-ux-state', 'partial');
      }
    }

    function sleepAbortable(ms, signal) {
      return new Promise(function (resolve, reject) {
        if (signal && signal.aborted) {
          reject(new Error('aborted'));
          return;
        }
        var tid = global.setTimeout(function () {
          resolve();
        }, ms);
        simTimers.push(tid);
        if (signal) {
          signal.addEventListener('abort', function () {
            global.clearTimeout(tid);
            reject(new Error('aborted'));
          }, { once: true });
        }
      });
    }

    function renderSimPresets() {
      if (!simPresetsEl) return;
      simPresetsEl.textContent = '';
      simScenarios.forEach(function (sc, idx) {
        var btn = el('button', 'os-btn' + (idx === simIndex ? ' is-active' : ''), sc.label);
        btn.type = 'button';
        btn.setAttribute('data-sim-preset', String(idx));
        btn.setAttribute('aria-pressed', idx === simIndex ? 'true' : 'false');
        simPresetsEl.appendChild(btn);
      });
    }

    function selectSimPreset(index) {
      if (!simScenarios.length) return;
      cancelSimulator(false);
      simIndex = clamp(index, 0, simScenarios.length - 1);
      var sc = simScenarios[simIndex];

      if (simPresetsEl) {
        simPresetsEl.querySelectorAll('[data-sim-preset]').forEach(function (btn) {
          var active = Number(btn.getAttribute('data-sim-preset')) === simIndex;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }

      if (simPromptText) simPromptText.textContent = sc.prompt;
      if (simCopyBtn) simCopyBtn.setAttribute('data-copy', sc.prompt);
      if (simLogEl) {
        simLogEl.textContent = '';
        simLogEl.appendChild(
          el('div', 'sim-line', 'Готово к запуску. Нажми «Запустить» или «Показать сразу».')
        );
      }
      if (simResultEl) simResultEl.textContent = '';
      if (simConsole) simConsole.setAttribute('data-ux-state', 'empty');
    }

    function showSimInstant() {
      if (!simScenarios.length) return;
      cancelSimulator(false);
      var sc = simScenarios[simIndex];
      if (simLogEl) {
        simLogEl.textContent = '';
        (sc.steps || []).forEach(function (stepText, i) {
          simLogEl.appendChild(
            el('div', 'sim-line', '[' + (i + 1) + '/' + sc.steps.length + '] ' + stepText)
          );
        });
      }
      if (simResultEl) {
        simResultEl.textContent = sc.result;
      }
      if (simConsole) {
        simConsole.setAttribute('data-ux-state', 'ideal');
      }
    }

    function runSimulator() {
      if (!simScenarios.length) return;
      if (prefersReducedMotion()) {
        showSimInstant();
        return;
      }

      cancelSimulator(false);
      var runId = simRunId;
      var sc = simScenarios[simIndex];
      simAbort = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var signal = simAbort ? simAbort.signal : null;

      if (simLogEl) simLogEl.textContent = '';
      if (simResultEl) simResultEl.textContent = '';
      if (simConsole) simConsole.setAttribute('data-ux-state', 'loading');

      var stepsList = sc.steps || [];
      var chain = Promise.resolve();

      stepsList.forEach(function (stepText, i) {
        chain = chain.then(function () {
          return sleepAbortable(i === 0 ? 180 : 400, signal).then(function () {
            if (runId !== simRunId || (signal && signal.aborted)) return;
            if (simLogEl) {
              simLogEl.appendChild(
                el('div', 'sim-line', '[' + (i + 1) + '/' + stepsList.length + '] ' + stepText)
              );
            }
          });
        });
      });

      chain
        .then(function () {
          return sleepAbortable(360, signal);
        })
        .then(function () {
          if (runId !== simRunId || (signal && signal.aborted)) return;
          if (simResultEl) simResultEl.textContent = sc.result;
          if (simConsole) simConsole.setAttribute('data-ux-state', 'ideal');
        })
        .catch(function () {
          // Expected when aborted/cancelled
        });
    }

    // =======================================================================
    // 03 CASES — WINAMP VIDEO PLAYER, SCREEN CASES, LIGHTBOX, ROUTINES
    // =======================================================================
    var videoEl = document.getElementById('cases-video');
    var winCasesEl = document.getElementById('win-cases');
    var playerStatusEl = document.getElementById('player-status');
    var playerStatusText = document.getElementById('player-status-text');
    var playerRetryBtn = document.getElementById('player-retry');
    var lcdTitleEl = document.getElementById('player-lcd-title');
    var lcdTimeEl = document.getElementById('player-lcd-time');
    var lcdSpecEl = document.getElementById('player-lcd-spec');
    var seekWrapEl = document.getElementById('player-seek-wrap');
    var seekFillEl = document.getElementById('player-seek-fill');
    var playerNoteEl = document.getElementById('player-note');
    var playerTranscriptEl = document.getElementById('player-transcript');
    var playlistEl = document.getElementById('cases-playlist');

    var videos = (content && content.cases && Array.isArray(content.cases.videos))
      ? content.cases.videos
      : [];
    var currentVideoIdx = 0;
    var attachedVideoSrc = '';
    var playerLoadTimer = 0;

    function clearPlayerLoadTimer() {
      if (playerLoadTimer) {
        global.clearTimeout(playerLoadTimer);
        playerLoadTimer = 0;
      }
    }

    function setPlayerStatus(state, message) {
      if (!playerStatusEl) return;
      clearPlayerLoadTimer();

      playerStatusEl.setAttribute('data-player-state', state);

      if (state === 'idle') {
        playerStatusEl.hidden = true;
        if (playerRetryBtn) {
          playerRetryBtn.hidden = true;
          playerRetryBtn.style.display = 'none';
        }
        if (winCasesEl) {
          winCasesEl.setAttribute('data-ux-state', os.getActiveId() === 'cases' ? 'ideal' : 'partial');
        }
        return;
      }

      playerStatusEl.hidden = false;
      if (playerStatusText) {
        playerStatusText.textContent = message || (
          state === 'loading'
            ? 'Загружаем видео…'
            : 'Не удалось загрузить видео. Проверьте соединение и попробуйте снова.'
        );
      }
      if (playerRetryBtn) {
        var showRetry = state === 'error';
        playerRetryBtn.hidden = !showRetry;
        playerRetryBtn.style.display = showRetry ? '' : 'none';
      }
      if (winCasesEl) {
        winCasesEl.setAttribute('data-ux-state', state === 'error' ? 'error' : 'loading');
      }

      if (state === 'loading') {
        playerLoadTimer = global.setTimeout(function () {
          playerLoadTimer = 0;
          if (videoEl && videoEl.readyState < 2 && !videoEl.paused) {
            setPlayerStatus('error', 'Видео загружается дольше 5 секунд. Нажмите «Повторить».');
          } else if (playerStatusEl.getAttribute('data-player-state') === 'loading') {
            setPlayerStatus('error', 'Видео не успело загрузиться за 5 секунд. Нажмите «Повторить».');
          }
        }, PLAYER_LOAD_TIMEOUT_MS);
      }
    }

    function updateLcdTitle() {
      var track = videos[currentVideoIdx];
      if (!track || !lcdTitleEl) return;
      var isCompact = Boolean(compactMedia && compactMedia.matches) || global.innerWidth <= 480;
      lcdTitleEl.textContent = isCompact ? (track.shortTitle || track.title) : track.title;
    }

    function updateSeekBar() {
      if (!videoEl) return;
      var track = videos[currentVideoIdx];
      var dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
      var cur = Number.isFinite(videoEl.currentTime) ? videoEl.currentTime : 0;
      var ratio = dur > 0 ? clamp(cur / dur, 0, 1) : 0;

      if (seekFillEl) {
        seekFillEl.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
      if (lcdTimeEl) {
        lcdTimeEl.textContent = fmtTime(cur) + ' / ' + (dur > 0 ? fmtTime(dur) : (track ? track.duration : '00:00'));
      }
    }

    function pauseVideo() {
      clearPlayerLoadTimer();
      if (videoEl && !videoEl.paused) {
        try {
          videoEl.pause();
        } catch (err) {
          // Ignore
        }
      }
      if (playerStatusEl && playerStatusEl.getAttribute('data-player-state') === 'loading') {
        setPlayerStatus('idle');
      }
    }

    function ensureVideoSrcAttached() {
      if (!videoEl || !videos.length) return;
      var track = videos[currentVideoIdx];
      if (!track) return;
      if (attachedVideoSrc !== track.src) {
        attachedVideoSrc = track.src;
        videoEl.setAttribute('src', track.src);
      }
    }

    function renderPlaylist() {
      if (!playlistEl) return;
      playlistEl.textContent = '';

      videos.forEach(function (track, idx) {
        var btn = el('button', 'track-btn' + (idx === currentVideoIdx ? ' is-active' : ''));
        btn.type = 'button';
        btn.setAttribute('role', 'listitem');
        btn.setAttribute('data-video-index', String(idx));
        btn.setAttribute('aria-pressed', idx === currentVideoIdx ? 'true' : 'false');
        btn.appendChild(el('strong', '', track.title));
        btn.appendChild(el('span', '', track.duration + ' · ' + track.spec));
        playlistEl.appendChild(btn);
      });
    }

    function selectVideoTrack(index, opts) {
      if (!videos.length) return;
      var options = opts || {};
      currentVideoIdx = clamp(index, 0, videos.length - 1);
      var track = videos[currentVideoIdx];

      pauseVideo();
      setPlayerStatus('idle');

      updateLcdTitle();
      if (lcdSpecEl) lcdSpecEl.textContent = track.spec;
      if (lcdTimeEl) lcdTimeEl.textContent = '00:00 / ' + track.duration;
      if (seekFillEl) seekFillEl.style.transform = 'scaleX(0)';
      if (playerNoteEl) playerNoteEl.textContent = track.note;
      if (playerTranscriptEl) playerTranscriptEl.textContent = track.transcript;

      if (videoEl) {
        videoEl.setAttribute('poster', track.poster);
        if (options.lazyLoad) {
          if (attachedVideoSrc !== track.src) {
            attachedVideoSrc = track.src;
            videoEl.setAttribute('src', track.src);
          } else {
            try {
              videoEl.currentTime = 0;
            } catch (err) {
              // Ignore before metadata
            }
          }
        }
      }

      if (playlistEl) {
        playlistEl.querySelectorAll('[data-video-index]').forEach(function (btn) {
          var active = Number(btn.getAttribute('data-video-index')) === currentVideoIdx;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }
    }

    if (videoEl) {
      videoEl.addEventListener('waiting', function () {
        if (attachedVideoSrc) {
          setPlayerStatus('loading', 'Загружаем видео…');
        }
      });

      videoEl.addEventListener('loadstart', function () {
        // With preload="none", loadstart only signals active network load when playing/retrying
        if (attachedVideoSrc && !videoEl.paused) {
          setPlayerStatus('loading', 'Загружаем видео…');
        }
      });

      videoEl.addEventListener('play', function () {
        ensureVideoSrcAttached();
        if (videoEl.readyState < 3) {
          setPlayerStatus('loading', 'Загружаем видео…');
        }
      });

      videoEl.addEventListener('canplay', function () {
        setPlayerStatus('idle');
        updateSeekBar();
      });

      videoEl.addEventListener('playing', function () {
        setPlayerStatus('idle');
      });

      videoEl.addEventListener('loadedmetadata', updateSeekBar);
      videoEl.addEventListener('timeupdate', updateSeekBar);
      videoEl.addEventListener('ended', updateSeekBar);

      videoEl.addEventListener('error', function () {
        if (!attachedVideoSrc) return;
        setPlayerStatus('error', 'Не удалось загрузить видео-кейс. Нажмите «Повторить».');
      });
    }

    if (seekWrapEl && videoEl) {
      seekWrapEl.addEventListener('click', function (e) {
        if (!Number.isFinite(videoEl.duration) || videoEl.duration <= 0) return;
        var rect = seekWrapEl.getBoundingClientRect();
        if (rect.width <= 0) return;
        var ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        videoEl.currentTime = ratio * videoEl.duration;
        updateSeekBar();
      });
    }

    if (playerRetryBtn && videoEl) {
      playerRetryBtn.addEventListener('click', function () {
        var track = videos[currentVideoIdx];
        if (!track) return;
        setPlayerStatus('loading', 'Повторяем загрузку видео…');
        attachedVideoSrc = track.src;
        videoEl.setAttribute('src', track.src);
        try {
          videoEl.load();
          var playPromise = videoEl.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {
              setPlayerStatus('error', 'Не удалось запустить воспроизведение. Нажмите Play на плеере или «Повторить».');
            });
          }
        } catch (err) {
          setPlayerStatus('error', 'Не удалось перезапустить видео.');
        }
      });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        pauseVideo();
      }
    });

    if (compactMedia && typeof compactMedia.addEventListener === 'function') {
      compactMedia.addEventListener('change', updateLcdTitle);
    }

    // Screen Cases & Lightbox
    var screenNavEl = document.getElementById('screen-cases-nav');
    var screenViewEl = document.getElementById('screen-case-view');
    var screens = (content && content.cases && Array.isArray(content.cases.screens))
      ? content.cases.screens
      : [];
    var currentScreenIdx = 0;

    var lightboxEl = document.getElementById('os-lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxCaption = document.getElementById('lightbox-caption');
    var lightboxCloseBtn = document.getElementById('lightbox-close');
    var lightboxOpener = null;

    function openLightbox(opts) {
      if (!lightboxEl || !lightboxImg) return;
      lightboxOpener = opts.opener || document.activeElement;
      lightboxImg.src = opts.src || '';
      lightboxImg.alt = opts.alt || opts.caption || '';
      if (lightboxCaption) {
        lightboxCaption.textContent = opts.caption || 'Просмотр скриншота';
      }
      lightboxEl.hidden = false;
      if (lightboxCloseBtn) {
        try {
          lightboxCloseBtn.focus({ preventScroll: true });
        } catch (err) {
          lightboxCloseBtn.focus();
        }
      }
    }

    function closeLightbox(opts) {
      if (!lightboxEl || lightboxEl.hidden) return;
      var options = opts || {};
      lightboxEl.hidden = true;
      if (lightboxImg) {
        lightboxImg.removeAttribute('src');
        lightboxImg.alt = '';
      }
      if (options.restoreFocus !== false && lightboxOpener && document.contains(lightboxOpener)) {
        try {
          lightboxOpener.focus({ preventScroll: true });
        } catch (err) {
          lightboxOpener.focus();
        }
      }
      lightboxOpener = null;
    }

    function isLightboxOpen() {
      return Boolean(lightboxEl && !lightboxEl.hidden);
    }

    if (lightboxEl) {
      lightboxEl.addEventListener('click', function (e) {
        if (e.target === lightboxEl || e.target.closest('[data-lightbox-close]')) {
          closeLightbox({ restoreFocus: true });
        }
      });
    }

    function renderScreenNav() {
      if (!screenNavEl) return;
      screenNavEl.textContent = '';
      screens.forEach(function (sc, idx) {
        var btn = el('button', 'tab-btn' + (idx === currentScreenIdx ? ' is-active' : ''), sc.label);
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('data-screen-index', String(idx));
        btn.setAttribute('aria-selected', idx === currentScreenIdx ? 'true' : 'false');
        screenNavEl.appendChild(btn);
      });
    }

    function selectScreenCase(index) {
      if (!screens.length || !screenViewEl) return;
      currentScreenIdx = clamp(index, 0, screens.length - 1);
      var sc = screens[currentScreenIdx];

      if (screenNavEl) {
        screenNavEl.querySelectorAll('[data-screen-index]').forEach(function (btn) {
          var active = Number(btn.getAttribute('data-screen-index')) === currentScreenIdx;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });
      }

      screenViewEl.textContent = '';

      var thumbBtn = el('button', 'screen-thumb');
      thumbBtn.type = 'button';
      thumbBtn.setAttribute('aria-label', 'Открыть скриншот крупно: ' + sc.title);
      thumbBtn.setAttribute('data-lightbox-src', sc.src);
      thumbBtn.setAttribute('data-lightbox-alt', sc.alt || sc.title);
      thumbBtn.setAttribute('data-lightbox-caption', sc.title);

      var img = document.createElement('img');
      img.src = sc.src;
      img.alt = sc.alt || sc.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      thumbBtn.appendChild(img);

      var copyCol = el('div', 'screen-copy');
      copyCol.appendChild(el('span', 'kicker', 'Скрин-кейс ' + pad2(currentScreenIdx + 1) + ' из ' + pad2(screens.length)));
      copyCol.appendChild(el('h3', 'sec-h2', sc.title));
      copyCol.appendChild(el('p', 'screen-takeaway', sc.takeaway));

      var ul = document.createElement('ul');
      (sc.points || []).forEach(function (pt) {
        ul.appendChild(el('li', '', pt));
      });
      copyCol.appendChild(ul);
      copyCol.appendChild(el('span', 'meta-hint', 'Нажми на скриншот, чтобы открыть на весь экран'));

      screenViewEl.appendChild(thumbBtn);
      screenViewEl.appendChild(copyCol);
    }

    // Routines
    var routinesEl = document.getElementById('cases-routines-view');
    function renderRoutines() {
      if (!routinesEl || !content || !content.cases) return;
      routinesEl.textContent = '';
      (content.cases.routines || []).forEach(function (group) {
        var block = el('div', 'col-block');
        block.appendChild(el('h3', 'sec-h2', group.title));
        var stack = el('div', 'cards-stack');
        (group.items || []).forEach(function (item) {
          var card = el('div', 'noir-card');
          card.appendChild(el('strong', '', item.time));
          card.appendChild(el('p', '', item.text));
          stack.appendChild(card);
        });
        block.appendChild(stack);
        routinesEl.appendChild(block);
      });
    }

    // =======================================================================
    // 04 LIMITS — HUMAN CARDS & SECURITY RUNBOOK
    // =======================================================================
    var limitsHumanEl = document.getElementById('limits-human-grid');
    var limitsSecurityEl = document.getElementById('limits-security-view');

    function renderLimits() {
      if (!content || !content.limits) return;

      if (limitsHumanEl) {
        limitsHumanEl.textContent = '';
        (content.limits.humanCards || []).forEach(function (cardData) {
          var card = el('div', 'paper-card');
          card.appendChild(el('strong', '', cardData.title));
          card.appendChild(el('p', '', cardData.desc));
          limitsHumanEl.appendChild(card);
        });
      }

      if (limitsSecurityEl && content.limits.security) {
        limitsSecurityEl.textContent = '';
        var sec = content.limits.security;
        [sec.safeStart, sec.revoke].forEach(function (group) {
          if (!group) return;
          var card = el('div', 'paper-card');
          card.appendChild(el('strong', '', group.title));
          var list = el('ol', 'runbook-list');
          (group.items || []).forEach(function (text) {
            list.appendChild(el('li', '', text));
          });
          card.appendChild(list);
          limitsSecurityEl.appendChild(card);
        });

        if (sec.uninstall && Array.isArray(sec.uninstall.blocks) && sec.uninstall.blocks.length) {
          var details = el('details', 'step-spoiler');
          details.setAttribute('data-secops-uninstall', '1');
          details.style.gridColumn = '1 / -1';
          details.style.minWidth = '0';
          details.style.color = 'var(--ink-1)';

          var summary = document.createElement('summary');
          summary.style.justifyContent = 'space-between';
          summary.style.gap = '12px';
          summary.style.flexWrap = 'wrap';
          summary.style.padding = '10px 0';
          summary.style.rowGap = '6px';
          summary.style.color = 'var(--ink-1)';
          summary.appendChild(
            el('span', '', sec.uninstall.summary || 'Полное удаление с компьютера и автозапуска (macOS / Windows)')
          );
          var toggleHint = el('span', '', 'Показать команды');
          toggleHint.style.fontFamily = 'var(--font-mono)';
          toggleHint.style.fontSize = 'var(--fs-meta)';
          toggleHint.style.color = 'var(--ink-2)';
          toggleHint.style.flexShrink = '0';
          summary.appendChild(toggleHint);
          details.appendChild(summary);

          details.addEventListener('toggle', function () {
            toggleHint.textContent = details.open ? 'Скрыть команды' : 'Показать команды';
          });

          var body = el('div', 'col-block');
          body.style.minWidth = '0';
          body.style.paddingBottom = '14px';

          sec.uninstall.blocks.forEach(function (block) {
            var item = el('div', 'col-block');
            item.style.minWidth = '0';
            item.style.gap = '6px';

            var heading = el('strong', '', block.label);
            heading.style.fontSize = 'var(--fs-label)';
            heading.style.color = 'var(--ink-1)';
            item.appendChild(heading);

            var cmdBox = el('div', 'cmd-box');
            var pre = el('pre', 'cmd-code');
            pre.appendChild(el('code', '', block.cmd));
            var copyBtn = el('button', 'os-btn os-btn--copy', 'Скопировать');
            copyBtn.type = 'button';
            copyBtn.setAttribute('data-copy', block.cmd);
            cmdBox.appendChild(pre);
            cmdBox.appendChild(copyBtn);
            item.appendChild(cmdBox);
            body.appendChild(item);
          });

          if (sec.uninstall.note) {
            var noteEl = el('p', '', sec.uninstall.note);
            noteEl.style.paddingBottom = '0';
            body.appendChild(noteEl);
          }

          details.appendChild(body);
          limitsSecurityEl.appendChild(details);
        }
      }
    }

    // =======================================================================
    // 05 PRACTICE — OS SWITCHER (insight_os:v1:os) & 8-STEP STEPPER (insight_os:v1:practice)
    // =======================================================================
    var practiceFill = document.getElementById('practice-progress-fill');
    var practiceLabel = document.getElementById('practice-progress-label');
    var practiceNavEl = document.getElementById('practice-stepper-nav');
    var practiceCardEl = document.getElementById('practice-step-card');
    var practicePrevBtn = document.getElementById('practice-prev-step');
    var practiceNextBtn = document.getElementById('practice-next-step');
    var practiceObserverEl = document.getElementById('practice-observer-view');

    var practiceSteps = (content && content.practice && Array.isArray(content.practice.steps))
      ? content.practice.steps
      : [];
    var currentOs = storageReadString(STORAGE_KEYS.os, 'mac') === 'win' ? 'win' : 'mac';
    var currentPracticeIdx = 0;

    var practiceDone = practiceSteps.map(function () { return false; });
    (function loadPracticeDone() {
      var saved = storageRead(STORAGE_KEYS.practice, null);
      if (Array.isArray(saved)) {
        practiceSteps.forEach(function (_, i) {
          practiceDone[i] = Boolean(saved[i]);
        });
      }
    })();

    function syncOsButtons() {
      document.querySelectorAll('[data-set-os]').forEach(function (btn) {
        var active = btn.getAttribute('data-set-os') === currentOs;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function updatePracticeProgress() {
      var total = practiceSteps.length;
      var doneCount = practiceDone.reduce(function (acc, val) {
        return acc + (val ? 1 : 0);
      }, 0);
      var ratio = total > 0 ? doneCount / total : 0;
      if (practiceFill) {
        practiceFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
      if (practiceLabel) {
        practiceLabel.textContent = doneCount + ' из ' + total + ' шагов';
      }
    }

    function renderPracticeNav() {
      if (!practiceNavEl) return;
      practiceNavEl.textContent = '';

      practiceSteps.forEach(function (step, idx) {
        var isDone = practiceDone[idx];
        var isActive = idx === currentPracticeIdx;
        var pill = el(
          'button',
          'step-pill' + (isActive ? ' is-active' : '') + (isDone ? ' is-done' : ''),
          isDone ? (step.num + ' ✓') : step.num
        );
        pill.type = 'button';
        pill.setAttribute('role', 'tab');
        pill.setAttribute('data-practice-step', String(idx));
        pill.setAttribute('aria-selected', isActive ? 'true' : 'false');
        pill.setAttribute('aria-label', 'Шаг ' + step.num + ': ' + step.title + (isDone ? ' (выполнен)' : ''));
        practiceNavEl.appendChild(pill);
      });
    }

    function renderPracticeStepCard() {
      if (!practiceCardEl || !practiceSteps.length) return;
      var step = practiceSteps[currentPracticeIdx];
      var cmd = (step.cmd && (step.cmd[currentOs] || step.cmd.mac)) || '';
      var isDone = practiceDone[currentPracticeIdx];

      practiceCardEl.textContent = '';

      var header = document.createElement('div');
      header.appendChild(
        el(
          'span',
          'kicker',
          'Шаг ' + step.num + ' из ' + pad2(practiceSteps.length) + ' · ' + (currentOs === 'mac' ? 'macOS' : 'Windows')
        )
      );
      header.appendChild(el('h3', 'sec-h2', step.title));
      practiceCardEl.appendChild(header);

      practiceCardEl.appendChild(el('p', 'body-text', step.desc));

      // Command + 1-click Copy
      var cmdBox = el('div', 'cmd-box');
      var pre = el('pre', 'cmd-code');
      pre.appendChild(el('code', '', cmd));
      var copyBtn = el('button', 'os-btn os-btn--copy', 'Скопировать');
      copyBtn.type = 'button';
      copyBtn.setAttribute('data-copy', cmd);
      cmdBox.appendChild(pre);
      cmdBox.appendChild(copyBtn);
      practiceCardEl.appendChild(cmdBox);

      // Verification check
      var checkBox = el('div', 'step-check-box');
      checkBox.appendChild(el('strong', '', 'Проверка: '));
      checkBox.appendChild(document.createTextNode(step.check));
      practiceCardEl.appendChild(checkBox);

      // Troubleshooting spoiler
      var details = el('details', 'step-spoiler');
      details.appendChild(el('summary', '', 'Если что-то пошло не так'));
      details.appendChild(el('p', '', step.troubleshoot));
      practiceCardEl.appendChild(details);

      // Step completion checkbox
      var doneLabel = el('label', 'check-label');
      var doneInput = document.createElement('input');
      doneInput.type = 'checkbox';
      doneInput.checked = isDone;
      doneInput.setAttribute('data-practice-done', String(currentPracticeIdx));
      doneLabel.appendChild(doneInput);
      doneLabel.appendChild(el('span', 'check-title', 'Шаг ' + step.num + ' выполнен'));
      practiceCardEl.appendChild(doneLabel);

      doneInput.addEventListener('change', function () {
        practiceDone[currentPracticeIdx] = doneInput.checked;
        storageWrite(STORAGE_KEYS.practice, practiceDone);
        updatePracticeProgress();
        renderPracticeNav();
        announce('Шаг ' + step.num + (doneInput.checked ? ' отмечен выполненным' : ' снят'));
      });

      if (practicePrevBtn) {
        practicePrevBtn.setAttribute('aria-disabled', currentPracticeIdx <= 0 ? 'true' : 'false');
      }
      if (practiceNextBtn) {
        practiceNextBtn.setAttribute('aria-disabled', currentPracticeIdx >= practiceSteps.length - 1 ? 'true' : 'false');
      }
    }

    function selectPracticeStep(index) {
      if (!practiceSteps.length) return;
      currentPracticeIdx = clamp(index, 0, practiceSteps.length - 1);
      renderPracticeNav();
      renderPracticeStepCard();
    }

    function setOs(osKey) {
      if (osKey !== 'mac' && osKey !== 'win') return;
      currentOs = osKey;
      storageWriteString(STORAGE_KEYS.os, currentOs);
      syncOsButtons();
      renderPracticeStepCard();
      announce('Выбрана система ' + (currentOs === 'mac' ? 'macOS' : 'Windows'));
    }

    function renderObserverMode() {
      if (!practiceObserverEl || !content || !content.practice || !content.practice.observer) return;
      var obs = content.practice.observer;
      practiceObserverEl.textContent = '';

      var wrap = el('div', 'col-block');
      wrap.appendChild(el('p', 'body-text', obs.intro));

      var stack = el('div', 'cards-stack');
      (obs.steps || []).forEach(function (stepText, i) {
        var card = el('div', 'noir-card');
        card.appendChild(el('strong', '', 'Шаг ' + pad2(i + 1)));
        card.appendChild(el('p', '', stepText));
        stack.appendChild(card);
      });
      wrap.appendChild(stack);
      practiceObserverEl.appendChild(wrap);
    }

    // =======================================================================
    // 06 LAUNCH — PROMPTS, HONEST TIME CALCULATOR, CHEATSHEET
    // =======================================================================
    var promptsGridEl = document.getElementById('launch-prompts-grid');
    var cheatViewEl = document.getElementById('launch-cheat-view');
    var calcForm = document.getElementById('calc-form');
    var calcBefore = document.getElementById('calc-before');
    var calcAfter = document.getElementById('calc-after');
    var calcFreq = document.getElementById('calc-freq');
    var calcWeeks = document.getElementById('calc-weeks');
    var calcSetup = document.getElementById('calc-setup');
    var calcHoursEl = document.getElementById('calc-result-hours');
    var calcVerdictEl = document.getElementById('calc-result-verdict');
    var calcPaybackEl = document.getElementById('calc-result-payback');

    function renderLaunchPrompts() {
      if (!promptsGridEl || !content || !content.launch) return;
      promptsGridEl.textContent = '';

      (content.launch.prompts || []).forEach(function (item) {
        var card = el('div', 'prompt-card');
        card.appendChild(el('strong', '', item.title));
        card.appendChild(el('div', 'prompt-text', item.text));
        var btn = el('button', 'os-btn os-btn--paper os-btn--copy', 'Скопировать');
        btn.type = 'button';
        btn.setAttribute('data-copy', item.text);
        card.appendChild(btn);
        promptsGridEl.appendChild(card);
      });
    }

    function renderLaunchCheatsheet() {
      if (!cheatViewEl || !content || !content.launch || !content.launch.cheatsheet) return;
      var cheat = content.launch.cheatsheet;
      cheatViewEl.textContent = '';

      // Left column: commands
      var cmdCol = el('div', 'paper-card');
      cmdCol.appendChild(el('strong', '', 'Команды и план Б'));
      (cheat.commands || []).forEach(function (item) {
        var row = el('div', 'col-block');
        row.appendChild(el('strong', '', item.cmd));
        row.appendChild(el('p', '', item.desc));
        if (item.cmd.charAt(0) === '/') {
          var copyBtn = el('button', 'os-btn os-btn--paper os-btn--copy', 'Скопировать ' + item.cmd);
          copyBtn.type = 'button';
          copyBtn.setAttribute('data-copy', item.cmd);
          row.appendChild(copyBtn);
        }
        cmdCol.appendChild(row);
      });

      // Right column: 2-week plan & support
      var planCol = el('div', 'paper-card');
      planCol.appendChild(el('strong', '', 'План на первые 2 недели'));
      var list = el('ol', 'runbook-list');
      (cheat.twoWeeks || []).forEach(function (line) {
        list.appendChild(el('li', '', line.replace(/^\d+\.\s*/, '')));
      });
      planCol.appendChild(list);
      if (cheat.support) {
        planCol.appendChild(el('p', '', cheat.support));
      }

      cheatViewEl.appendChild(cmdCol);
      cheatViewEl.appendChild(planCol);
    }

    function readClampedInput(inputEl, min, max, fallback, writeBack) {
      if (!inputEl) return fallback;
      var parsed = parseFloat(String(inputEl.value).replace(',', '.'));
      var safe = Number.isFinite(parsed) ? clamp(parsed, min, max) : fallback;
      if (writeBack) {
        inputEl.value = String(safe);
      }
      return safe;
    }

    function updateCalculator(normalizeInputs) {
      var tBefore = readClampedInput(calcBefore, 1, 480, 35, normalizeInputs);
      var tAfter = readClampedInput(calcAfter, 0, 480, 7, normalizeInputs);
      var freq = readClampedInput(calcFreq, 1, 50, 4, normalizeInputs);
      var weeks = readClampedInput(calcWeeks, 1, 52, 8, normalizeInputs);
      var setup = readClampedInput(calcSetup, 0, 600, 90, normalizeInputs);

      if (!calcHoursEl || !calcVerdictEl || !calcPaybackEl) return;

      if (tAfter >= tBefore) {
        var lossHours = setup / 60;
        calcHoursEl.textContent = lossHours > 0 ? ('−' + fmtHours(lossHours) + ' ч') : '0,0 ч';
        calcVerdictEl.textContent = 'Эта рутина пока не экономит время — выберите более частую задачу или упростите сценарий.';
        calcPaybackEl.textContent = 'При таких цифрах настройка не окупается.';
        return;
      }

      var weeklySavedMin = (tBefore - tAfter) * freq;
      var deltaHours = (weeklySavedMin * weeks - setup) / 60;
      var paybackWeeks = setup === 0 ? 0 : Math.ceil(setup / weeklySavedMin);

      if (deltaHours < 0) {
        calcHoursEl.textContent = '−' + fmtHours(Math.abs(deltaHours)) + ' ч';
        calcVerdictEl.textContent = 'За выбранный срок настройка ещё не окупится — увеличьте горизонт или выберите более частую рутину.';
        calcPaybackEl.textContent = 'Расчётный срок окупаемости настройки: ' + paybackWeeks + ' ' + pluralWeeks(paybackWeeks) + '.';
      } else if (deltaHours === 0) {
        calcHoursEl.textContent = '0,0 ч';
        calcVerdictEl.textContent = 'За выбранный период настройка выходит ровно в ноль.';
        calcPaybackEl.textContent = paybackWeeks === 0
          ? 'Экономия начинается с первой недели.'
          : 'Окупаемость настройки: примерно за ' + paybackWeeks + ' ' + pluralWeeks(paybackWeeks) + '.';
      } else {
        calcHoursEl.textContent = '+' + fmtHours(deltaHours) + ' ч';
        calcVerdictEl.textContent = 'Чистая экономия за выбранный период после вычета настройки.';
        calcPaybackEl.textContent = paybackWeeks === 0
          ? 'Настройка не требуется — экономия с первой недели.'
          : 'Окупаемость настройки: примерно за ' + paybackWeeks + ' ' + pluralWeeks(paybackWeeks) + '.';
      }
    }

    if (calcForm) {
      calcForm.addEventListener('submit', function (e) {
        e.preventDefault();
        updateCalculator(true);
      });
      calcForm.addEventListener('input', function () {
        updateCalculator(false);
      });
      calcForm.addEventListener('change', function () {
        updateCalculator(true);
      });
    }

    // =======================================================================
    // 07 MEMES — SINGLE <img> POSTER WINDOW
    // =======================================================================
    var memeHeadlineEl = document.getElementById('meme-headline');
    var memeCounterEl = document.getElementById('meme-counter');
    var memeImgEl = document.getElementById('meme-img');
    var memeCaptionEl = document.getElementById('meme-caption');
    var memeTagEl = document.querySelector('#win-memes .meme-tag');
    var memes = (content && Array.isArray(content.memes)) ? content.memes : [];
    var currentMemeIdx = 0;

    function selectMeme(index) {
      if (!memes.length) return;
      var total = memes.length;
      currentMemeIdx = ((index % total) + total) % total;
      var item = memes[currentMemeIdx];

      if (memeHeadlineEl) memeHeadlineEl.textContent = item.headline;
      if (memeCounterEl) memeCounterEl.textContent = pad2(currentMemeIdx + 1) + ' / ' + pad2(total);
      if (memeImgEl) {
        memeImgEl.src = item.src;
        memeImgEl.alt = item.alt || item.headline;
      }
      if (memeCaptionEl) memeCaptionEl.textContent = item.caption;
      if (memeTagEl) memeTagEl.textContent = item.tag || 'БЕЗ КОДА';
    }

    function selectRandomMeme() {
      if (memes.length <= 1) return;
      var next = currentMemeIdx;
      var guard = 0;
      while (next === currentMemeIdx && guard < 10) {
        next = Math.floor(Math.random() * memes.length);
        guard += 1;
      }
      if (next === currentMemeIdx) {
        next = (currentMemeIdx + 1) % memes.length;
      }
      selectMeme(next);
    }

    // =======================================================================
    // DELEGATED WIDGET CLICKS
    // =======================================================================
    document.addEventListener('click', function (e) {
      // Universal [data-copy]
      var copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) {
        copyBtn.blur();
        handleCopyClick(copyBtn);
        return;
      }

      // 02 AGENT: Compare toggle
      var compareBtn = e.target.closest('[data-compare]');
      if (compareBtn) {
        compareBtn.blur();
        renderCompare(compareBtn.getAttribute('data-compare'));
        return;
      }

      // 02 AGENT: Architecture node
      var archBtn = e.target.closest('[data-arch-node]');
      if (archBtn) {
        archBtn.blur();
        selectArchNode(archBtn.getAttribute('data-arch-node'));
        return;
      }

      // 02 AGENT: Simulator presets & actions
      var simPresetBtn = e.target.closest('[data-sim-preset]');
      if (simPresetBtn) {
        simPresetBtn.blur();
        selectSimPreset(Number(simPresetBtn.getAttribute('data-sim-preset')));
        return;
      }

      var simActionBtn = e.target.closest('[data-sim-action]');
      if (simActionBtn) {
        simActionBtn.blur();
        var simAct = simActionBtn.getAttribute('data-sim-action');
        if (simAct === 'run') runSimulator();
        else if (simAct === 'stop') cancelSimulator(true);
        else if (simAct === 'instant') showSimInstant();
        return;
      }

      // 03 CASES: Video track selection
      var trackBtn = e.target.closest('[data-video-index]');
      if (trackBtn) {
        trackBtn.blur();
        selectVideoTrack(Number(trackBtn.getAttribute('data-video-index')), { lazyLoad: true });
        return;
      }

      // 03 CASES: Screen case tabs
      var screenBtn = e.target.closest('[data-screen-index]');
      if (screenBtn) {
        screenBtn.blur();
        selectScreenCase(Number(screenBtn.getAttribute('data-screen-index')));
        return;
      }

      // 03 CASES: Screen thumbnail -> Lightbox
      var thumbBtn = e.target.closest('.screen-thumb[data-lightbox-src]');
      if (thumbBtn) {
        openLightbox({
          src: thumbBtn.getAttribute('data-lightbox-src'),
          alt: thumbBtn.getAttribute('data-lightbox-alt'),
          caption: thumbBtn.getAttribute('data-lightbox-caption'),
          opener: thumbBtn
        });
        return;
      }

      // 05 PRACTICE: OS switcher
      var osBtn = e.target.closest('[data-set-os]');
      if (osBtn) {
        osBtn.blur();
        setOs(osBtn.getAttribute('data-set-os'));
        return;
      }

      // 05 PRACTICE: Stepper pill
      var stepPill = e.target.closest('[data-practice-step]');
      if (stepPill) {
        stepPill.blur();
        selectPracticeStep(Number(stepPill.getAttribute('data-practice-step')));
        return;
      }

      // 05 PRACTICE: Prev / Next step buttons
      var practiceNavBtn = e.target.closest('[data-practice-nav]');
      if (practiceNavBtn) {
        practiceNavBtn.blur();
        var dir = practiceNavBtn.getAttribute('data-practice-nav');
        if (dir === 'prev') selectPracticeStep(currentPracticeIdx - 1);
        else if (dir === 'next') selectPracticeStep(currentPracticeIdx + 1);
        return;
      }

      // 07 MEMES: Prev / Random / Next
      var memeBtn = e.target.closest('[data-meme-action]');
      if (memeBtn) {
        memeBtn.blur();
        var memeAct = memeBtn.getAttribute('data-meme-action');
        if (memeAct === 'prev') selectMeme(currentMemeIdx - 1);
        else if (memeAct === 'next') selectMeme(currentMemeIdx + 1);
        else if (memeAct === 'random') selectRandomMeme();
      }
    });

    // =======================================================================
    // INITIAL HYDRATION (zero eager video download)
    // =======================================================================
    renderPrepChecklist();
    renderCompare('agent');
    selectArchNode('telegram');
    renderAgentLists();
    renderSimPresets();
    selectSimPreset(0);
    renderPlaylist();
    selectVideoTrack(0, { lazyLoad: false });
    renderScreenNav();
    selectScreenCase(0);
    renderRoutines();
    renderLimits();
    syncOsButtons();
    updatePracticeProgress();
    renderPracticeNav();
    renderPracticeStepCard();
    renderObserverMode();
    renderLaunchPrompts();
    renderLaunchCheatsheet();
    updateCalculator(false);
    selectMeme(0);

    return {
      cancelSimulator: function () { cancelSimulator(false); },
      selectSimPreset: selectSimPreset,
      runSimulator: runSimulator,
      showSimInstant: showSimInstant,
      pauseVideo: pauseVideo,
      ensureVideoSrcAttached: ensureVideoSrcAttached,
      selectVideoTrack: selectVideoTrack,
      setPlayerStatus: setPlayerStatus,
      selectScreenCase: selectScreenCase,
      openLightbox: openLightbox,
      closeLightbox: closeLightbox,
      isLightboxOpen: isLightboxOpen,
      selectPracticeStep: selectPracticeStep,
      setOs: setOs,
      selectMeme: selectMeme,
      updateCalculator: updateCalculator,
      announce: announce
    };
  }

  NS.createWidgets = createWidgets;
})(window);
