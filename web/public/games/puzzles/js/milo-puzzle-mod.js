(function () {
  var pathname = (window.location && window.location.pathname) || '';
  var fileName = pathname.split('/').pop() || 'puzzle.html';
  var baseSlug = fileName.replace(/\.html$/i, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  var gameSlug = 'puz_' + (baseSlug || 'logic');

  var solvedCount = 0;
  var bonusScore = 0;
  var hintsUsed = 0;
  var reportedWinForCurrentBoard = false;

  function showToast(text, color) {
    var existing = document.getElementById('milo-puzzle-toast');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    var el = document.createElement('div');
    el.id = 'milo-puzzle-toast';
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
      'background:' + (color || '#34d399'),
      'box-shadow:0 10px 25px rgba(0,0,0,0.45)',
      'pointer-events:none',
    ].join(';');
    (document.body || document.documentElement).appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2400);
  }

  function currentScore() {
    return solvedCount * 500 + bonusScore;
  }

  function isVisible(el) {
    if (!el) return false;
    var style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function checkVictoryState() {
    var winEl = document.getElementById('win');
    if (winEl && isVisible(winEl) && !reportedWinForCurrentBoard) {
      reportedWinForCurrentBoard = true;
      solvedCount += 1;
      var total = currentScore();
      if (window.MiloBridge) {
        window.MiloBridge.reportScore(total);
        window.MiloBridge.reportGameOver(total, hintsUsed);
      }
      showToast('🧩 Puzzle Solved! Total Score: ' + total.toLocaleString(), '#4ade80');
    }
  }

  function triggerSolveButton() {
    var solveBtn = document.querySelector('.command.game-solve');
    if (solveBtn && !solveBtn.disabled) {
      reportedWinForCurrentBoard = true; // Avoid granting full solve credit for auto-solve
      solveBtn.click();
      return true;
    }
    return false;
  }

  function triggerNewPuzzle() {
    reportedWinForCurrentBoard = false;
    var newBtn = document.querySelector('#win .command.game-new, .control .command.game-new');
    if (newBtn) newBtn.click();
  }

  if (window.MiloBridge) {
    if (window.MiloBridge.onArenaMessage) {
      window.MiloBridge.onArenaMessage(function (ev) {
        if (ev && ev.type === 'ws_status' && ev.displayName) {
          var badge = document.getElementById('milo-gamer-pill');
          if (!badge) {
            badge = document.createElement('div');
            badge.id = 'milo-gamer-pill';
            badge.style.cssText =
              'position:fixed;bottom:10px;left:10px;z-index:99999;padding:4px 10px;border-radius:999px;background:rgba(15,23,42,0.86);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;font-family:system-ui,sans-serif;font-size:11px;font-weight:800;pointer-events:none;';
            (document.body || document.documentElement).appendChild(badge);
          }
          badge.textContent = '🎮 ' + String(ev.displayName).slice(0, 16);
        }
      });
    }

    window.MiloBridge.onPowerupTrigger(function (action) {
      if (action === 'score_boost') {
        window.MiloBridge.requestMath({
          kind: 'powerup',
          requiredCount: 1,
          title: 'Logic Boost (+200)',
          subtitle: 'Solve 1 math problem to earn +200 Puzzle Score!',
        }).then(function (passed) {
          if (passed) {
            bonusScore += 200;
            window.MiloBridge.reportScore(currentScore());
            showToast('⚡ +200 Puzzle Score! Total: ' + currentScore().toLocaleString(), '#38bdf8');
          }
        });
      } else if (action === 'puzzle_solve') {
        window.MiloBridge.requestMath({
          kind: 'powerup',
          requiredCount: 2,
          title: 'Reveal Puzzle Solution (2 Q)',
          subtitle: 'Solve 2 math questions to reveal this board solution +150 bonus pts!',
        }).then(function (passed) {
          if (passed) {
            hintsUsed += 1;
            bonusScore += 150;
            triggerSolveButton();
            window.MiloBridge.reportScore(currentScore());
            showToast('🧠 Solution Revealed (+150 bonus)!', '#c084fc');
          }
        });
      } else if (action === 'instant_powerup') {
        hintsUsed += 1;
        bonusScore += 300;
        triggerSolveButton();
        window.MiloBridge.reportScore(currentScore());
        showToast('💎 Gem Boost: Solution + 300 pts!', '#fbbf24');
      } else if (action === 'checkpoint_bonus') {
        bonusScore += 200;
        window.MiloBridge.reportScore(currentScore());
        showToast('⚡ Math Checkpoint +200 Score!', '#34d399');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (window.MiloBridge) window.MiloBridge.ready(gameSlug);

    // Reset win flag whenever user clicks New Game or Restart
    document.addEventListener('click', function (e) {
      var target = e.target;
      if (target && target.closest && target.closest('.game-new, .game-restart')) {
        reportedWinForCurrentBoard = false;
      }
      if (target && target.closest && target.closest('.game-solve')) {
        reportedWinForCurrentBoard = true;
      }
    });

    // Inject quick MiloMath Solve / Next button strip cleanly in toolbar if helpful
    var winEl = document.getElementById('win');
    if (winEl) {
      var obs = new MutationObserver(checkVictoryState);
      obs.observe(winEl, { attributes: true, attributeFilter: ['style', 'class'] });
    }
    window.setInterval(checkVictoryState, 450);

    // Keep track of idle thinking points slowly after first move
    var moveBonusBtn = document.querySelector('.keyboard');
    if (moveBonusBtn && window.innerWidth > 900) {
      // Allow crisp keyboard play without shrinking canvas needlessly
      moveBonusBtn.style.marginTop = '8px';
    }
    // Expose helper for debugging
    window.__miloPuzzleNext = triggerNewPuzzle;
  });
})();
