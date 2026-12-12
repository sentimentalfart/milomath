(function () {
  var TARGET_ORIGIN = window.location.origin;
  var pendingRequests = {};
  var powerupHandlers = [];
  var pauseHandlers = [];
  var arenaHandlers = [];
  var lastGamerTag = '';
  var reqCounter = 0;
  var lastScoreSentAt = 0;
  var lastScoreSent = -1;
  var lastArenaStateAt = 0;

  function post(payload) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, TARGET_ORIGIN);
      }
    } catch {
      // Ignore postMessage failures when opened standalone
    }
  }

  window.addEventListener('message', function (event) {
    if (event.origin !== TARGET_ORIGIN) return;
    if (window.parent && event.source !== window.parent) return;
    var data = event.data || {};
    if (data.type === 'MILO_MATH_RESULT' && data.requestId) {
      var resolve = pendingRequests[data.requestId];
      if (resolve) {
        delete pendingRequests[data.requestId];
        resolve(Boolean(data.passed));
      }
    } else if (data.type === 'MILO_TRIGGER_POWERUP') {
      for (var i = 0; i < powerupHandlers.length; i++) {
        try {
          powerupHandlers[i](data.action, data);
        } catch {
          // ignore handler errors
        }
      }
    } else if (data.type === 'MILO_PAUSE') {
      for (var j = 0; j < pauseHandlers.length; j++) {
        try {
          pauseHandlers[j](Boolean(data.paused));
        } catch {
          // ignore handler errors
        }
      }
    } else if (data.type === 'MILO_ARENA_MSG' && data.event) {
      if (data.event.type === 'ws_status' && data.event.displayName) {
        lastGamerTag = String(data.event.displayName).slice(0, 16);
      }
      for (var k = 0; k < arenaHandlers.length; k++) {
        try {
          arenaHandlers[k](data.event);
        } catch {
          // ignore handler errors
        }
      }
    }
  });

  window.MiloBridge = {
    ready: function (gameId) {
      post({ type: 'MILO_READY', gameId: String(gameId || '') });
    },
    reportScore: function (score, meta) {
      var clean = Math.max(0, Math.floor(Number(score) || 0));
      var now = Date.now();
      if (clean === lastScoreSent && now - lastScoreSentAt < 1000) return;
      if (now - lastScoreSentAt < 180 && clean < lastScoreSent + 50) return;
      lastScoreSent = clean;
      lastScoreSentAt = now;
      post({ type: 'MILO_SCORE', score: clean, meta: meta || null });
    },
    requestMath: function (opts) {
      var o = opts || {};
      reqCounter += 1;
      var requestId = 'milo_req_' + Date.now() + '_' + reqCounter;
      return new Promise(function (resolve) {
        pendingRequests[requestId] = resolve;
        post({
          type: 'MILO_MATH_CHALLENGE',
          requestId: requestId,
          kind: o.kind || 'revive',
          requiredCount: Math.max(1, Math.min(5, Number(o.requiredCount) || 3)),
          title: String(o.title || 'Solve Math to Continue'),
          subtitle: String(
            o.subtitle || 'Answer correctly to unlock your in-game boost!'
          ),
          payload: o.payload || null,
        });
      });
    },
    reportGameOver: function (score, revivesCompleted) {
      post({
        type: 'MILO_GAME_OVER',
        score: Math.max(0, Math.floor(Number(score) || 0)),
        revivesCompleted: Math.max(0, Math.floor(Number(revivesCompleted) || 0)),
      });
    },
    onPowerupTrigger: function (fn) {
      if (typeof fn === 'function') powerupHandlers.push(fn);
    },
    onPauseChange: function (fn) {
      if (typeof fn === 'function') pauseHandlers.push(fn);
    },
    joinArena: function (gameId, opts) {
      var o = opts || {};
      post({
        type: 'MILO_ARENA_JOIN',
        gameId: String(gameId || ''),
        nick: String(o.nick || '').slice(0, 14),
        hue: Number(o.hue) || 195,
        includeBots: o.includeBots !== false,
        state: o.state || {},
      });
    },
    leaveArena: function (gameId) {
      post({ type: 'MILO_ARENA_LEAVE', gameId: String(gameId || '') });
    },
    sendArenaState: function (gameId, state, score, includeBots) {
      var now = Date.now();
      if (now - lastArenaStateAt < 95) return;
      lastArenaStateAt = now;
      post({
        type: 'MILO_ARENA_STATE',
        gameId: String(gameId || ''),
        state: state || {},
        score: Math.max(0, Math.floor(Number(score) || 0)),
        includeBots: includeBots !== false,
      });
    },
    sendArenaEvent: function (gameId, event) {
      post({
        type: 'MILO_ARENA_EVENT',
        gameId: String(gameId || ''),
        event: event || {},
      });
    },
    onArenaMessage: function (fn) {
      if (typeof fn === 'function') arenaHandlers.push(fn);
    },
    getGamerTag: function () {
      return lastGamerTag;
    },
  };
})();
