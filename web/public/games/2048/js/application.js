// Wait till the browser is ready to render the game (avoids glitches)
window.requestAnimationFrame(function () {
  var gm = new GameManager(4, KeyboardInputManager, HTMLActuator, LocalStorageManager);
  if (window.MiloBridge) {
    window.MiloBridge.ready('math_2048');
    window.MiloBridge.onPauseChange(function (paused) {
      gm.miloPaused = Boolean(paused);
    });
    window.MiloBridge.onPowerupTrigger(function (action) {
      if (gm.miloPaused || gm.miloReviving) return;
      if (action === 'instant_powerup') {
        gm.zapSmallTiles(4);
        return;
      }
      if (action === 'undo') {
        if (!gm.prevStates || !gm.prevStates.length) return;
        gm.miloPaused = true;
        window.MiloBridge.requestMath({
          kind: 'powerup',
          requiredCount: 1,
          title: 'Undo Last Move',
          subtitle: 'Solve 1 question to rewind your last 2048 move cleanly!'
        }).then(function (passed) {
          gm.miloPaused = false;
          if (passed) gm.undoMove();
        });
        return;
      }
      if (action === 'zap') {
        gm.miloPaused = true;
        window.MiloBridge.requestMath({
          kind: 'powerup',
          requiredCount: 2,
          title: 'Zap All 2 & 4 Tiles',
          subtitle: 'Solve 2 math questions to zap small blocker tiles off the board!'
        }).then(function (passed) {
          gm.miloPaused = false;
          if (passed) gm.zapSmallTiles(4);
        });
      }
    });
  }
});
