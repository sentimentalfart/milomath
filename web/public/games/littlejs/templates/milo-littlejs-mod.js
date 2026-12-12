(function () {
  var pathname = (window.location && window.location.pathname) || '';
  var fileName = pathname.split('/').pop() || 'game.html';
  var baseSlug = fileName.replace(/\.html$/i, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  var isShort = pathname.indexOf('/shorts/') !== -1;
  var gameSlug = (isShort ? 'ljs3d_' : 'ljs_') + (baseSlug || 'arcade');

  var bonusScore = 0;
  var highestRawScore = 0;
  var revivesUsed = 0;
  var lastReportedTotal = 0;
  var activePlayTicks = 0;
  var gameOverReportedForRun = false;
  var hooksInstalled = false;

  function safeSetPaused(flag) {
    try {
      if (typeof window.setPaused === 'function') {
        window.setPaused(Boolean(flag));
      }
    } catch {}
    try {
      if (typeof paused !== 'undefined') {
        paused = Boolean(flag);
      }
    } catch {}
  }

  function showToast(text, color) {
    var existing = document.getElementById('milo-ljs-toast');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    var el = document.createElement('div');
    el.id = 'milo-ljs-toast';
    el.textContent = text;
    el.style.cssText = [
      'position:fixed',
      'top:14px',
      'left:50%',
      'transform:translateX(-50%)',
      'z-index:999999',
      'padding:8px 16px',
      'border-radius:999px',
      'font-family:system-ui,-apple-system,sans-serif',
      'font-size:13px',
      'font-weight:800',
      'color:#020617',
      'background:' + (color || '#38bdf8'),
      'box-shadow:0 10px 25px rgba(0,0,0,0.45)',
      'pointer-events:none',
      'letter-spacing:0.02em',
    ].join(';');
    (document.body || document.documentElement).appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2400);
  }

  function parseFirstNumber(text) {
    if (typeof text === 'number' && Number.isFinite(text)) return Math.floor(text);
    if (typeof text !== 'string') return 0;
    var match = text.replace(/,/g, '').match(/\b(\d{1,7})\b/);
    return match ? parseInt(match[1], 10) : 0;
  }

  function currentTotalScore(explicitRaw) {
    if (typeof explicitRaw === 'number' && Number.isFinite(explicitRaw) && explicitRaw > highestRawScore) {
      highestRawScore = Math.floor(explicitRaw);
    }
    var playPts = activePlayTicks * 12;
    return Math.max(0, Math.max(highestRawScore, playPts) + bonusScore);
  }

  function reportLive(explicitRaw) {
    var total = currentTotalScore(explicitRaw);
    if (total > lastReportedTotal) {
      lastReportedTotal = total;
      if (window.MiloBridge) {
        window.MiloBridge.reportScore(total);
      }
    }
    return total;
  }

  function scanStorageForScore() {
    try {
      for (var i = 0; i < window.localStorage.length; i++) {
        var key = window.localStorage.key(i);
        if (!key) continue;
        var val = window.localStorage.getItem(key);
        if (!val || val.charAt(0) !== '{') continue;
        var obj = JSON.parse(val);
        var candidate = obj.bestScore || obj.highScore || obj.score || 0;
        if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate > 0 && candidate < 1000000) {
          reportLive(candidate);
        }
      }
    } catch {}
  }

  function addBonusAndNotify(delta, msg, color) {
    bonusScore += Math.max(0, Math.floor(delta || 0));
    var total = reportLive();
    showToast(msg + ' (Score: ' + total.toLocaleString() + ')', color || '#4ade80');
  }

  function triggerDoubleScoreChallenge() {
    if (!window.MiloBridge) return;
    safeSetPaused(true);
    window.MiloBridge.requestMath({
      kind: 'revive',
      requiredCount: 3,
      title: 'Math 2x Score Multiplier',
      subtitle: 'Solve 3 math questions cleanly to double your run score!',
    }).then(function (passed) {
      if (passed) {
        revivesUsed += 1;
        var boost = Math.max(300, lastReportedTotal || 300);
        bonusScore += boost;
        var doubled = reportLive();
        window.MiloBridge.reportGameOver(doubled, revivesUsed);
        showToast('2x Multiplier Unlocked! Score: ' + doubled.toLocaleString(), '#facc15');
      }
      safeSetPaused(false);
    });
  }

  function handleDialogShown(opts, wonHint) {
    var scoreCandidate = 0;
    if (opts && typeof opts.score === 'number' && !opts.lowerIsBetter) {
      scoreCandidate = Math.max(0, Math.floor(opts.score));
    } else if (opts && typeof opts.score === 'number' && opts.lowerIsBetter && opts.score > 0) {
      scoreCandidate = Math.max(250, Math.floor(2000 / Math.max(1, opts.score)));
    }
    if (opts && opts.won && scoreCandidate < 250) {
      scoreCandidate = Math.max(scoreCandidate, 300);
    }
    if (wonHint && scoreCandidate < 250) {
      scoreCandidate = Math.max(scoreCandidate, 300);
    }
    if (!scoreCandidate && opts && typeof opts.message === 'string') {
      scoreCandidate = parseFirstNumber(opts.message);
    }
    var finalTotal = Math.max(50, reportLive(scoreCandidate));
    if (!gameOverReportedForRun && window.MiloBridge) {
      gameOverReportedForRun = true;
      window.MiloBridge.reportScore(finalTotal);
      window.MiloBridge.reportGameOver(finalTotal, revivesUsed);
    }
  }

  window.__miloInstallHooks = function () {
    if (hooksInstalled) return;
    hooksInstalled = true;

    if (typeof window.submitBestScore === 'function') {
      var origSubmitBest = window.submitBestScore;
      window.submitBestScore = function (n, opts) {
        if (typeof n === 'number' && Number.isFinite(n)) {
          if (opts && opts.lowerIsBetter && n > 0) {
            reportLive(Math.max(200, Math.floor(2000 / Math.max(1, n))));
          } else {
            reportLive(n);
          }
        }
        return origSubmitBest.apply(this, arguments);
      };
    }

    if (typeof window.setBestScore === 'function') {
      var origSetBest = window.setBestScore;
      window.setBestScore = function (n) {
        if (typeof n === 'number' && Number.isFinite(n) && n > 0 && n < 1000000) {
          reportLive(n);
        }
        return origSetBest.apply(this, arguments);
      };
    }

    if (typeof window.showGameOverDialog === 'function') {
      var origGameOverDialog = window.showGameOverDialog;
      window.showGameOverDialog = function (opts) {
        handleDialogShown(opts, Boolean(opts && opts.won));
        return origGameOverDialog.apply(this, arguments);
      };
    }

    if (typeof window.showAlertDialog === 'function') {
      var origAlert = window.showAlertDialog;
      window.showAlertDialog = function (opts) {
        var titleStr = (opts && opts.title ? String(opts.title) : '').toLowerCase();
        if (/over|win|victory|complete|finish|score|best/.test(titleStr)) {
          handleDialogShown(opts, /win|victory|complete/.test(titleStr));
        }
        return origAlert.apply(this, arguments);
      };
    }

    if (typeof window.createMenu === 'function') {
      var origCreateMenu = window.createMenu;
      window.createMenu = function (cfg) {
        var menu = origCreateMenu.apply(this, arguments);
        if (!menu || !cfg) return menu;
        var idStr = String(cfg.id || '').toLowerCase();
        var titleStr = String(cfg.title || '').toLowerCase();
        var isResultMenu = /gameover|game_over|over|win|victory|result|complete|end/.test(idStr + ' ' + titleStr);
        var isPlayAgainReset = /title|game|play/.test(idStr);

        if (isResultMenu && typeof menu.show === 'function') {
          var origShow = menu.show;
          menu.show = function () {
            var res = origShow.apply(this, arguments);
            try {
              var containerText = menu.el ? menu.el.textContent || '' : '';
              var parsed = parseFirstNumber(containerText);
              handleDialogShown(
                { score: parsed, won: /win|victory|complete/.test(idStr + ' ' + titleStr) },
                /win|victory/.test(titleStr)
              );
              if (menu.el && !menu.el.querySelector('.milo-2x-btn')) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'milo-2x-btn';
                btn.textContent = '⚡ Math 2x Score Challenge (3 Q)';
                btn.style.cssText =
                  'display:block;width:100%;margin:10px auto 0;padding:8px 12px;border:1px solid #a855f7;border-radius:10px;background:rgba(147,51,234,0.28);color:#f3e8ff;font-weight:800;font-size:12px;cursor:pointer;';
                btn.onclick = function () {
                  triggerDoubleScoreChallenge();
                };
                menu.el.appendChild(btn);
              }
            } catch {}
            return res;
          };
        }

        if (isPlayAgainReset && typeof menu.hide === 'function') {
          var origHide = menu.hide;
          menu.hide = function () {
            gameOverReportedForRun = false;
            return origHide.apply(this, arguments);
          };
        }

        return menu;
      };
    }
  };

  if (window.MiloBridge) {
    window.MiloBridge.onPauseChange(function (flag) {
      safeSetPaused(flag);
    });

    if (window.MiloBridge.onArenaMessage) {
      window.MiloBridge.onArenaMessage(function (ev) {
        if (ev && ev.type === 'ws_status' && ev.displayName) {
          var badge = document.getElementById('milo-gamer-pill');
          if (!badge) {
            badge = document.createElement('div');
            badge.id = 'milo-gamer-pill';
            badge.style.cssText =
              'position:fixed;bottom:10px;left:10px;z-index:99999;padding:4px 10px;border-radius:999px;background:rgba(15,23,42,0.82);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;font-family:system-ui,sans-serif;font-size:11px;font-weight:800;pointer-events:none;';
            (document.body || document.documentElement).appendChild(badge);
          }
          badge.textContent = '🎮 ' + String(ev.displayName).slice(0, 16);
        }
      });
    }

    window.MiloBridge.onPowerupTrigger(function (action) {
      if (action === 'score_boost') {
        safeSetPaused(true);
        window.MiloBridge.requestMath({
          kind: 'powerup',
          requiredCount: 1,
          title: 'Math Score Surge (+250)',
          subtitle: 'Solve 1 question to add +250 points & boost XP!',
        }).then(function (passed) {
          if (passed) addBonusAndNotify(250, '⚡ Math Score Surge +250!', '#38bdf8');
          safeSetPaused(false);
        });
      } else if (action === 'mega_boost') {
        safeSetPaused(true);
        window.MiloBridge.requestMath({
          kind: 'powerup',
          requiredCount: 2,
          title: 'Math Mega Surge (+600)',
          subtitle: 'Solve 2 math questions to unlock a +600 point surge!',
        }).then(function (passed) {
          if (passed) addBonusAndNotify(600, '🚀 Math Mega Surge +600!', '#c084fc');
          safeSetPaused(false);
        });
      } else if (action === 'double_challenge') {
        triggerDoubleScoreChallenge();
      } else if (action === 'instant_powerup') {
        addBonusAndNotify(450, '💎 Gem Turbo +450!', '#fbbf24');
      } else if (action === 'checkpoint_bonus') {
        addBonusAndNotify(250, '⚡ Math Checkpoint +250!', '#34d399');
      }
    });
  }

  // Active play timer awards steady points even in open/sandbox/3D/board games
  window.setInterval(function () {
    var isPausedNow = false;
    try {
      if (typeof paused !== 'undefined' && paused) isPausedNow = true;
      if (typeof window.isMenuVisible === 'function' && window.isMenuVisible()) isPausedNow = true;
    } catch {}
    if (!isPausedNow && document.visibilityState !== 'hidden') {
      activePlayTicks += 1;
      reportLive();
    }
    scanStorageForScore();
  }, 4000);

  document.addEventListener('DOMContentLoaded', function () {
    if (typeof window.__miloInstallHooks === 'function') window.__miloInstallHooks();
    if (window.MiloBridge) window.MiloBridge.ready(gameSlug);
  });
})();
