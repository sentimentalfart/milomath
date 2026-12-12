(function () {
  var canvas = document.getElementById('cvs');
  var ctx = canvas.getContext('2d');
  var WORLD_RADIUS = 1900;
  var BOT_COUNT = 14;
  var FOOD_TARGET = 420;
  var BOT_NAMES = [
    'CobraMath',
    'NeonFang',
    'Pythagoras',
    'Viper',
    'Sigma',
    'Vector',
    'Mamba',
    'Helix',
    'Prism',
    'Orbit',
    'Volt',
    'Racer',
    'Comet',
    'Echo',
  ];
  var PALETTES = [
    ['#22d3ee', '#0284c7'],
    ['#34d399', '#059669'],
    ['#a855f7', '#6d28d9'],
    ['#f43f5e', '#be123c'],
    ['#f59e0b', '#b45309'],
    ['#3b82f6', '#1d4ed8'],
    ['#ec4899', '#9d174d'],
  ];

  var startOverlay = document.getElementById('startOverlay');
  var deathOverlay = document.getElementById('deathOverlay');
  var nickInput = document.getElementById('nickInput');
  var playBtn = document.getElementById('playBtn');
  var retryBtn = document.getElementById('retryBtn');
  var finalStatsEl = document.getElementById('finalStats');
  var lbListEl = document.getElementById('lbList');
  var hudLenEl = document.getElementById('hudLen');
  var hudPeakEl = document.getElementById('hudPeak');
  var hudShieldEl = document.getElementById('hudShield');
  var hudModeEl = document.getElementById('hudMode');
  var netStatusPill = document.getElementById('netStatusPill');
  var modeBotsBtn = document.getElementById('modeBotsBtn');
  var modeOnlineBtn = document.getElementById('modeOnlineBtn');
  var includeBotsWrap = document.getElementById('includeBotsWrap');
  var includeBotsChk = document.getElementById('includeBotsChk');
  var boostBtn = document.getElementById('boostBtn');
  var toastEl = document.getElementById('toast');

  var audioCtx = null;
  function playPop(f1, f2, dur) {
    try {
      var Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      if (!audioCtx) audioCtx = new Ctor();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f1, audioCtx.currentTime);
      o.frequency.exponentialRampToValueAtTime(f2, audioCtx.currentTime + dur);
      g.gain.setValueAtTime(0.06, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2300);
  }

  function resize() {
    canvas.width = window.innerWidth || 900;
    canvas.height = window.innerHeight || 540;
  }
  window.addEventListener('resize', resize);
  resize();

  var snakes = [];
  var foods = [];
  var human = null;
  var started = false;
  var miloPaused = false;
  var miloMathOpen = false;
  var gameOver = false;
  var peakScore = 25;
  var revives = 0;

  var camX = 0;
  var camY = 0;
  var pointerX = 0;
  var pointerY = 0;
  var boosting = false;
  var boostTrailTick = 0;

  var playMode = 'bots'; // 'bots' | 'online'
  var includeBotsOnline = true;
  var wsConnected = false;
  var selfOnlineUserId = null;
  var remoteSnakes = {}; // userId -> { userId, nick, score, radius, angle, colors, shielded, pts }

  function setPlayMode(next) {
    playMode = next === 'online' ? 'online' : 'bots';
    if (modeBotsBtn) modeBotsBtn.classList.toggle('active', playMode === 'bots');
    if (modeOnlineBtn) modeOnlineBtn.classList.toggle('active', playMode === 'online');
    if (includeBotsWrap) includeBotsWrap.classList.toggle('hidden', playMode !== 'online');
  }
  if (modeBotsBtn) modeBotsBtn.addEventListener('click', function () { setPlayMode('bots'); });
  if (modeOnlineBtn) modeOnlineBtn.addEventListener('click', function () {
    if (!wsConnected) showToast('Connect online in MiloMath first—or play Solo vs Bots!');
    setPlayMode('online');
  });
  if (includeBotsChk) {
    includeBotsChk.addEventListener('change', function () {
      includeBotsOnline = Boolean(includeBotsChk.checked);
    });
  }

  function activeBotTargetCount() {
    if (playMode !== 'online') return BOT_COUNT;
    if (!includeBotsOnline) return 0;
    return Math.max(0, 10 - Object.keys(remoteSnakes).length);
  }

  function sampleSnakePts(pts) {
    if (!pts || !pts.length) return [];
    var out = [];
    var step = Math.max(1, Math.ceil(pts.length / 36));
    for (var i = 0; i < pts.length && out.length < 38; i += step) {
      out.push({ x: Math.round(pts[i].x), y: Math.round(pts[i].y) });
    }
    return out;
  }

  function syncMySlitherState() {
    if (playMode !== 'online' || !wsConnected || !human || !window.MiloBridge || !window.MiloBridge.sendArenaState) {
      return;
    }
    window.MiloBridge.sendArenaState(
      'slither_io',
      {
        pts: sampleSnakePts(human.pts),
        radius: human.radius,
        angle: human.angle,
        colors: human.colors,
        shielded: Date.now() < human.shieldUntil,
      },
      Math.floor(human.score),
      includeBotsOnline
    );
  }

  function randPos(maxR) {
    var a = Math.random() * Math.PI * 2;
    var r = Math.sqrt(Math.random()) * maxR;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  }

  function spawnFood(x, y, val, color) {
    var p = x !== undefined ? { x: x, y: y } : randPos(WORLD_RADIUS - 60);
    foods.push({
      x: p.x,
      y: p.y,
      val: val || (Math.random() < 0.14 ? 3 : 1),
      r: val && val > 2 ? 7 : 4.5,
      color:
        color ||
        ['#22d3ee', '#34d399', '#facc15', '#f472b6', '#a78bfa', '#fb923c'][
          Math.floor(Math.random() * 6)
        ],
      phase: Math.random() * Math.PI * 2,
    });
  }

  function createSnake(name, isBot, startScore, withShield) {
    var p = randPos(WORLD_RADIUS - 420);
    var pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    var segCount = Math.max(12, Math.floor((startScore || 25) * 0.65));
    var ang = Math.random() * Math.PI * 2;
    var pts = [];
    for (var i = 0; i < segCount; i++) {
      pts.push({ x: p.x - Math.cos(ang) * i * 6, y: p.y - Math.sin(ang) * i * 6 });
    }
    return {
      isBot: isBot,
      name: name,
      colors: isBot ? pal : ['#38bdf8', '#2563eb'],
      pts: pts,
      angle: ang,
      targetAngle: ang,
      score: startScore || 25,
      speed: 3.1,
      radius: Math.min(20, 9 + Math.sqrt(startScore || 25) * 0.45),
      shieldUntil: withShield ? Date.now() + 4000 : Date.now() + 2000,
      aiTurnAt: 0,
      boost: false,
    };
  }

  function initArena(keepName) {
    var name = keepName && human ? human.name : (nickInput.value || '').trim().slice(0, 14) || 'MiloViper';
    if (playMode === 'online' && !wsConnected) {
      playMode = 'bots';
      showToast('Server offline — switched to Solo vs Bots!');
    }
    includeBotsOnline = includeBotsChk ? Boolean(includeBotsChk.checked) : true;
    snakes = [];
    foods = [];
    remoteSnakes = {};
    for (var f = 0; f < FOOD_TARGET; f++) spawnFood();
    human = createSnake(name, false, 25, true);
    snakes.push(human);
    var botTarget = activeBotTargetCount();
    for (var b = 0; b < botTarget; b++) {
      snakes.push(createSnake(BOT_NAMES[b % BOT_NAMES.length], true, 25 + Math.floor(Math.random() * 65), false));
    }
    camX = human.pts[0].x;
    camY = human.pts[0].y;
    peakScore = 25;
    revives = 0;
    gameOver = false;
    miloPaused = false;
    miloMathOpen = false;
    deathOverlay.classList.add('hidden');
    if (playMode === 'online' && window.MiloBridge && window.MiloBridge.joinArena) {
      window.MiloBridge.joinArena('slither_io', {
        nick: name,
        hue: 195,
        includeBots: includeBotsOnline,
        state: {
          pts: sampleSnakePts(human.pts),
          radius: human.radius,
          angle: human.angle,
          colors: human.colors,
          shielded: true,
        },
      });
    } else if (window.MiloBridge && window.MiloBridge.leaveArena) {
      window.MiloBridge.leaveArena('slither_io');
    }
    if (hudModeEl) {
      hudModeEl.textContent = playMode === 'online' ? (includeBotsOnline ? 'Online + Bots' : 'Online PvP') : 'Solo Bots';
    }
    if (window.MiloBridge) window.MiloBridge.reportScore(peakScore);
    showToast(playMode === 'online' ? 'Live Online Slither! Hold Space to Boost!' : 'Steer with mouse/touch • Hold Space or Click to Boost!');
  }

  function normAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function updateBot(sn, now) {
    var head = sn.pts[0];
    var distCenter = Math.hypot(head.x, head.y);
    if (distCenter > WORLD_RADIUS - 220) {
      sn.targetAngle = Math.atan2(-head.y, -head.x);
      sn.boost = false;
      return;
    }

    if (now > sn.aiTurnAt) {
      sn.aiTurnAt = now + 140 + Math.random() * 180;
      sn.boost = false;

      // Avoid other snake bodies closely
      for (var i = 0; i < snakes.length; i++) {
        var other = snakes[i];
        if (other === sn) continue;
        for (var j = 0; j < other.pts.length; j += 3) {
          var d = Math.hypot(other.pts[j].x - head.x, other.pts[j].y - head.y);
          if (d < 130) {
            sn.targetAngle = Math.atan2(head.y - other.pts[j].y, head.x - other.pts[j].x);
            return;
          }
        }
      }

      // Seek rich orb nearby
      var best = null;
      var bestD = 320;
      for (var k = 0; k < foods.length; k += 2) {
        var fd = foods[k];
        var df = Math.hypot(fd.x - head.x, fd.y - head.y) - fd.val * 20;
        if (df < bestD) {
          bestD = df;
          best = fd;
        }
      }
      if (best) {
        sn.targetAngle = Math.atan2(best.y - head.y, best.x - head.x);
      } else {
        sn.targetAngle += (Math.random() - 0.5) * 0.9;
      }
    }
  }

  function killSnake(sn) {
    for (var i = 0; i < sn.pts.length; i += 2) {
      spawnFood(
        sn.pts[i].x + (Math.random() - 0.5) * 14,
        sn.pts[i].y + (Math.random() - 0.5) * 14,
        4,
        sn.colors[0]
      );
    }
    var idx = snakes.indexOf(sn);
    if (idx !== -1) snakes.splice(idx, 1);

    if (sn === human) {
      playPop(200, 70, 0.3);
      human = null;
      if (window.MiloBridge && !miloMathOpen) {
        miloPaused = true;
        miloMathOpen = true;
        var restoreLen = Math.max(25, Math.round(peakScore * 0.65));
        window.MiloBridge.requestMath({
          kind: 'revive',
          requiredCount: 3,
          title: 'Snake Crashed! 3-Question Slither Reboot',
          subtitle:
            'Solve 3 math questions to respawn keeping ' +
            restoreLen +
            ' length & a 4s shield!',
        }).then(function (passed) {
          miloMathOpen = false;
          if (passed) {
            miloPaused = false;
            revives += 1;
            human = createSnake(sn.name, false, restoreLen, true);
            snakes.unshift(human);
            camX = human.pts[0].x;
            camY = human.pts[0].y;
            showToast('SLITHER REBOOTED! +4s SHIELD');
          } else {
            miloPaused = false;
            gameOver = true;
            window.MiloBridge.reportGameOver(peakScore, revives);
            finalStatsEl.textContent = 'Peak Length: ' + peakScore + ' • Reboots: ' + revives;
            deathOverlay.classList.remove('hidden');
          }
        });
      } else {
        gameOver = true;
        deathOverlay.classList.remove('hidden');
      }
    }
  }

  function step() {
    var now = Date.now();
    for (var i = snakes.length - 1; i >= 0; i--) {
      var sn = snakes[i];
      if (!sn) continue;
      if (sn.isBot) {
        updateBot(sn, now);
      } else {
        sn.targetAngle = Math.atan2(pointerY, pointerX);
        sn.boost = boosting && sn.score > 28;
      }

      var diff = normAngle(sn.targetAngle - sn.angle);
      sn.angle += Math.max(-0.14, Math.min(0.14, diff * 0.24));

      var spd = sn.boost ? 5.6 : 3.2;
      if (sn.boost) {
        sn.score = Math.max(20, sn.score - 0.14);
        boostTrailTick += 1;
        if (boostTrailTick % 6 === 0) {
          var tail = sn.pts[sn.pts.length - 1];
          spawnFood(tail.x, tail.y, 1, sn.colors[0]);
        }
      }

      var head = sn.pts[0];
      var nx = head.x + Math.cos(sn.angle) * spd;
      var ny = head.y + Math.sin(sn.angle) * spd;

      if (Math.hypot(nx, ny) >= WORLD_RADIUS - sn.radius) {
        if (now < sn.shieldUntil) {
          sn.angle = Math.atan2(-ny, -nx);
        } else {
          killSnake(sn);
          continue;
        }
      }

      sn.pts.unshift({ x: nx, y: ny });
      var desiredLen = Math.min(180, Math.max(12, Math.floor(sn.score * 0.65)));
      while (sn.pts.length > desiredLen) sn.pts.pop();
      sn.radius = Math.min(21, 9 + Math.sqrt(sn.score) * 0.42);

      // Eat orbs
      for (var fi = foods.length - 1; fi >= 0; fi--) {
        var fd = foods[fi];
        var d = Math.hypot(fd.x - nx, fd.y - ny);
        if (d < sn.radius + fd.r + 8) {
          sn.score += fd.val;
          if (!sn.isBot && Math.random() < 0.3) playPop(520, 780, 0.05);
          foods.splice(fi, 1);
        }
      }
    }

    // Head vs other snake body collisions
    for (var a = snakes.length - 1; a >= 0; a--) {
      var sa = snakes[a];
      if (!sa || now < sa.shieldUntil) continue;
      var ha = sa.pts[0];
      var hit = false;
      for (var b = 0; b < snakes.length && !hit; b++) {
        var sb = snakes[b];
        if (!sb || sb === sa) continue;
        for (var k = 0; k < sb.pts.length; k += 2) {
          var seg = sb.pts[k];
          if (Math.hypot(ha.x - seg.x, ha.y - seg.y) < sa.radius * 0.72 + sb.radius * 0.72) {
            killSnake(sa);
            hit = true;
            break;
          }
        }
      }
    }

    // Human head vs remote live snake body collisions (Online mode)
    if (playMode === 'online' && human && now >= human.shieldUntil) {
      var myHd = human.pts[0];
      var hitRemote = false;
      for (var rk in remoteSnakes) {
        if (hitRemote) break;
        var rs = remoteSnakes[rk];
        if (!rs || !rs.pts || !rs.pts.length) continue;
        for (var rpIdx = 0; rpIdx < rs.pts.length; rpIdx++) {
          var rseg = rs.pts[rpIdx];
          if (Math.hypot(myHd.x - rseg.x, myHd.y - rseg.y) < human.radius * 0.72 + (rs.radius || 12) * 0.72) {
            if (window.MiloBridge && window.MiloBridge.sendArenaEvent) {
              window.MiloBridge.sendArenaEvent('slither_io', {
                kind: 'eliminated_by',
                targetUserId: rs.userId,
                label: String(Math.floor(human.score)),
              });
            }
            killSnake(human);
            hitRemote = true;
            break;
          }
        }
      }
    }

    while (foods.length < FOOD_TARGET) spawnFood();
    var botTarget = activeBotTargetCount();
    var botCnt = snakes.filter(function (s) { return s.isBot; }).length;
    while (botCnt < botTarget) {
      snakes.push(createSnake(BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)], true, 30, false));
      botCnt += 1;
    }
    while (botCnt > botTarget) {
      var idxBot = snakes.findIndex(function (s) { return s.isBot; });
      if (idxBot === -1) break;
      snakes.splice(idxBot, 1);
      botCnt -= 1;
    }

    if (human) {
      var cur = Math.floor(human.score);
      if (cur > peakScore) peakScore = cur;
      if (window.MiloBridge) window.MiloBridge.reportScore(peakScore);
      syncMySlitherState();
    }
  }

  var frameTick = 0;
  function draw() {
    frameTick += 1;
    var w = canvas.width;
    var h = canvas.height;
    if (human) {
      camX += (human.pts[0].x - camX) * 0.16;
      camY += (human.pts[0].y - camY) * 0.16;
    }

    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2 - camX, h / 2 - camY);

    // Hex / Grid backdrop
    var gridSize = 64;
    var startX = Math.floor((camX - w / 2) / gridSize) * gridSize;
    var endX = camX + w / 2 + gridSize;
    var startY = Math.floor((camY - h / 2) / gridSize) * gridSize;
    var endY = camY + h / 2 + gridSize;
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var gx = startX; gx <= endX; gx += gridSize) {
      ctx.moveTo(gx, startY);
      ctx.lineTo(gx, endY);
    }
    for (var gy = startY; gy <= endY; gy += gridSize) {
      ctx.moveTo(startX, gy);
      ctx.lineTo(endX, gy);
    }
    ctx.stroke();

    // Arena ring boundary
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, WORLD_RADIUS, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing food orbs
    var hw = w / 2 + 60;
    var hh = h / 2 + 60;
    for (var fi = 0; fi < foods.length; fi++) {
      var fd = foods[fi];
      if (Math.abs(fd.x - camX) > hw || Math.abs(fd.y - camY) > hh) continue;
      var pulse = 1 + Math.sin(frameTick * 0.08 + fd.phase) * 0.18;
      ctx.fillStyle = fd.color;
      ctx.beginPath();
      ctx.arc(fd.x, fd.y, fd.r * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Snakes (tail -> head)
    var now = Date.now();
    for (var si = 0; si < snakes.length; si++) {
      var sn = snakes[si];
      for (var p = sn.pts.length - 1; p >= 0; p--) {
        var pt = sn.pts[p];
        if (Math.abs(pt.x - camX) > hw + 30 || Math.abs(pt.y - camY) > hh + 30) continue;
        ctx.fillStyle = p % 4 === 0 ? sn.colors[1] : sn.colors[0];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, sn.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      var hd = sn.pts[0];
      if (now < sn.shieldUntil) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(hd.x, hd.y, sn.radius + 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Eyes
      for (var side = -1; side <= 1; side += 2) {
        var ex = hd.x + Math.cos(sn.angle + side * 0.6) * (sn.radius * 0.55);
        var ey = hd.y + Math.sin(sn.angle + side * 0.6) * (sn.radius * 0.55);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex, ey, sn.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.arc(ex + Math.cos(sn.angle) * 2, ey + Math.sin(sn.angle) * 2, sn.radius * 0.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sn.name, hd.x, hd.y - sn.radius - 8);
    }

    // Remote live player snakes (Online mode)
    if (playMode === 'online') {
      for (var rdk in remoteSnakes) {
        var rsn = remoteSnakes[rdk];
        if (!rsn || !rsn.pts || !rsn.pts.length) continue;
        var rcols = Array.isArray(rsn.colors) && rsn.colors.length >= 2 ? rsn.colors : ['#a855f7', '#ec4899'];
        var rrad = rsn.radius || 12;
        for (var rp = rsn.pts.length - 1; rp >= 0; rp--) {
          var rpt = rsn.pts[rp];
          if (Math.abs(rpt.x - camX) > hw + 40 || Math.abs(rpt.y - camY) > hh + 40) continue;
          ctx.fillStyle = rp % 2 === 0 ? rcols[1] : rcols[0];
          ctx.beginPath();
          ctx.arc(rpt.x, rpt.y, rrad, 0, Math.PI * 2);
          ctx.fill();
        }
        var rhd = rsn.pts[0];
        if (rsn.shielded) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(rhd.x, rhd.y, rrad + 7, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🌐 ' + (rsn.nick || 'Player'), rhd.x, rhd.y - rrad - 8);
      }
    }

    ctx.restore();

    if (frameTick % 10 === 0) {
      hudLenEl.textContent = String(human ? Math.floor(human.score) : 0);
      hudPeakEl.textContent = String(peakScore);
      var sSec = human ? Math.max(0, Math.ceil((human.shieldUntil - now) / 1000)) : 0;
      hudShieldEl.textContent = sSec > 0 ? sSec + 's' : 'OFF';
    }
    if (frameTick % 24 === 0) {
      var combined = [];
      for (var sIdx = 0; sIdx < snakes.length; sIdx++) {
        combined.push({ name: snakes[sIdx].name, score: snakes[sIdx].score, isMe: snakes[sIdx] === human });
      }
      if (playMode === 'online') {
        for (var rlk in remoteSnakes) {
          var rls = remoteSnakes[rlk];
          if (!rls) continue;
          combined.push({ name: '🌐 ' + (rls.nick || 'Player'), score: rls.score || 25, isMe: false });
        }
      }
      var sorted = combined.sort(function (a, b) { return b.score - a.score; });
      var out = '';
      for (var r = 0; r < Math.min(8, sorted.length); r++) {
        var isMe = sorted[r].isMe;
        out +=
          '<div class="lb-row' +
          (isMe ? ' me' : '') +
          '"><span>' +
          (r + 1) +
          '. ' +
          sorted[r].name.replace(/[<>&"]/g, '') +
          '</span><span>' +
          Math.floor(sorted[r].score) +
          '</span></div>';
      }
      lbListEl.innerHTML = out;
    }
  }

  function loop() {
    requestAnimationFrame(loop);
    if (!started) return;
    if (!miloPaused && !gameOver) step();
    draw();
  }
  requestAnimationFrame(loop);

  canvas.addEventListener('pointermove', function (e) {
    var rect = canvas.getBoundingClientRect();
    pointerX = e.clientX - rect.left - canvas.width / 2;
    pointerY = e.clientY - rect.top - canvas.height / 2;
  });
  canvas.addEventListener('pointerdown', function (e) {
    var rect = canvas.getBoundingClientRect();
    pointerX = e.clientX - rect.left - canvas.width / 2;
    pointerY = e.clientY - rect.top - canvas.height / 2;
    boosting = true;
  });
  window.addEventListener('pointerup', function () {
    boosting = false;
  });
  window.addEventListener('keydown', function (e) {
    if (e.code === 'Space' || e.key === ' ') {
      if (started && !miloMathOpen) e.preventDefault();
      boosting = true;
    }
  });
  window.addEventListener('keyup', function (e) {
    if (e.code === 'Space' || e.key === ' ') boosting = false;
  });
  boostBtn.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    e.stopPropagation();
    boosting = true;
  });
  boostBtn.addEventListener('pointerup', function () { boosting = false; });
  boostBtn.addEventListener('pointercancel', function () { boosting = false; });

  function begin() {
    started = true;
    startOverlay.classList.add('hidden');
    initArena(false);
  }
  playBtn.addEventListener('click', begin);
  nickInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') begin();
  });
  retryBtn.addEventListener('click', function () {
    initArena(true);
  });

  if (window.MiloBridge) {
    window.MiloBridge.ready('slither_io');
    window.MiloBridge.onPauseChange(function (p) {
      miloPaused = Boolean(p);
    });
    if (window.MiloBridge.onArenaMessage) {
      window.MiloBridge.onArenaMessage(function (ev) {
        if (!ev) return;
        if (ev.type === 'ws_status') {
          wsConnected = ev.status === 'connected';
          selfOnlineUserId = ev.selfUserId || selfOnlineUserId;
          if (ev.displayName) {
            var nextSnakeTag = String(ev.displayName).slice(0, 14);
            if (nickInput) nickInput.value = nextSnakeTag;
            if (human) human.name = nextSnakeTag;
          }
          if (netStatusPill) {
            netStatusPill.textContent = wsConnected
              ? '🟢 Online Multiplayer Ready (or play Solo vs Bots)'
              : '🟡 Solo Bots Ready (Connect online for Live PvP)';
            netStatusPill.classList.toggle('online', wsConnected);
          }
        } else if (ev.type === 'arena:joined') {
          selfOnlineUserId = ev.selfUserId || selfOnlineUserId;
        } else if (ev.type === 'arena:snapshot' && Array.isArray(ev.players)) {
          var nextSnakes = {};
          for (var i = 0; i < ev.players.length; i++) {
            var p = ev.players[i];
            if (!p || p.userId === selfOnlineUserId) continue;
            var st = p.state || {};
            var srcPts = Array.isArray(st.pts) ? st.pts : [];
            if (!srcPts.length) continue;
            nextSnakes[p.userId] = {
              userId: p.userId,
              nick: p.nick || p.displayName || 'Player',
              score: Number(p.score) || Number(st.score) || 25,
              radius: Number(st.radius) || 12,
              angle: Number(st.angle) || 0,
              colors: Array.isArray(st.colors) ? st.colors : ['#a855f7', '#ec4899'],
              shielded: Boolean(st.shielded),
              pts: srcPts,
            };
          }
          remoteSnakes = nextSnakes;
        } else if (ev.type === 'arena:event' && ev.kind === 'eliminated_by' && human) {
          var bonusPts = Math.max(15, Math.min(80, Math.round((Number(ev.label) || 25) * 0.4)));
          human.score += bonusPts;
          playPop(520, 920, 0.22);
          showToast('KO! ' + (ev.fromName || 'Rival') + ' crashed into you (+' + bonusPts + ')!');
        }
      });
    }
    window.MiloBridge.onPowerupTrigger(function (action) {
      if (!started || miloPaused || miloMathOpen || gameOver || !human) return;
      function grantGrowth(amt) {
        human.score += amt;
        human.shieldUntil = Date.now() + 4500;
        playPop(440, 880, 0.2);
        showToast('+' + amt + ' SNAKE LENGTH + 4.5s SHIELD!');
      }
      if (action === 'instant_powerup') {
        grantGrowth(100);
        return;
      }
      if (action === 'checkpoint_bonus') {
        grantGrowth(50);
        return;
      }
      if (action === 'grow') {
        miloPaused = true;
        miloMathOpen = true;
        window.MiloBridge.requestMath({
          kind: 'powerup',
          requiredCount: 1,
          title: 'Snake Growth Surge (+80 Length)',
          subtitle: 'Solve 1 math question to grow +80 length & activate a 4.5s shield!'
        }).then(function (passed) {
          miloMathOpen = false;
          miloPaused = false;
          if (passed && human) grantGrowth(80);
        });
      }
    });
  }
})();
