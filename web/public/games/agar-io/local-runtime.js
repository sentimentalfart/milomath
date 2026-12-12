(function () {
  var config = window.__miloRequire('config');
  var util = window.__miloRequire('lib/util');
  var SAT = window.__miloRequire('sat');
  var MapMod = window.__miloRequire('map/map');
  var PlayerMod = window.__miloRequire('map/player');
  var gameLogic = window.__miloRequire('game-logic');
  var render = window.__miloRequire('render');

  var BOT_NAMES = [
    'Nova',
    'Vector',
    'Blaze',
    'Pixel',
    'Orbit',
    'Zephyr',
    'Comet',
    'Prism',
    'Apex',
    'MiloBot',
    'Vortex',
    'Pulse',
    'Titan',
    'Spark',
    'Krypton',
    'Echo',
  ];

  var BOT_COUNT = 16;
  var INIT_MASS_LOG = util.mathLog(config.defaultPlayerMass, config.slowBase);

  var canvas = document.getElementById('cvs');
  var graph = canvas.getContext('2d');
  var startOverlay = document.getElementById('startOverlay');
  var nickInput = document.getElementById('nickInput');
  var playBtn = document.getElementById('playBtn');
  var deathOverlay = document.getElementById('deathOverlay');
  var retryBtn = document.getElementById('retryBtn');
  var finalStatsEl = document.getElementById('finalStats');
  var lbListEl = document.getElementById('lbList');
  var hudMassEl = document.getElementById('hudMass');
  var hudCellsEl = document.getElementById('hudCells');
  var hudBestEl = document.getElementById('hudBest');
  var hudShieldEl = document.getElementById('hudShield');
  var hudModeEl = document.getElementById('hudMode');
  var netStatusPill = document.getElementById('netStatusPill');
  var modeBotsBtn = document.getElementById('modeBotsBtn');
  var modeOnlineBtn = document.getElementById('modeOnlineBtn');
  var includeBotsWrap = document.getElementById('includeBotsWrap');
  var includeBotsChk = document.getElementById('includeBotsChk');
  var themeBtn = document.getElementById('themeBtn');
  var sfxBtn = document.getElementById('sfxBtn');
  var minimapCvs = document.getElementById('minimapCvs');
  var mmCtx = minimapCvs ? minimapCvs.getContext('2d') : null;
  var toastEl = document.getElementById('toast');

  var splitBtn = document.getElementById('splitBtn');
  var feedBtn = document.getElementById('feedBtn');

  var world = null;
  var humanPlayer = null;
  var humanId = 'player_human';
  var chosenHue = Math.round(Math.random() * 360);
  var chosenName = 'Player';
  var isDarkTheme = false;
  var showMassOnCells = true;
  var sfxEnabled = true;
  var audioCtx = null;
  var lastEatPop = 0;

  function playTone(f1, f2, dur, type, vol) {
    if (!sfxEnabled) return;
    try {
      var Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      if (!audioCtx) audioCtx = new Ctor();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f1, audioCtx.currentTime);
      o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), audioCtx.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.06, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  var started = false;
  var miloPaused = false;
  var miloMathOpen = false;
  var gameOver = false;
  var peakMass = config.defaultPlayerMass;
  var miloRevives = 0;

  var playMode = 'bots'; // 'bots' | 'online'
  var includeBotsOnline = true;
  var wsConnected = false;
  var selfOnlineUserId = null;
  var remotePlayers = {}; // userId -> { userId, nick, hue, score, cells, shielded, updatedAt }
  var remoteCooldownAt = {}; // userId -> timestamp to avoid double absorb events

  function setPlayMode(next) {
    playMode = next === 'online' ? 'online' : 'bots';
    if (modeBotsBtn) modeBotsBtn.classList.toggle('active', playMode === 'bots');
    if (modeOnlineBtn) modeOnlineBtn.classList.toggle('active', playMode === 'online');
    if (includeBotsWrap) includeBotsWrap.classList.toggle('hidden', playMode !== 'online');
  }
  if (modeBotsBtn) modeBotsBtn.addEventListener('click', function () { setPlayMode('bots'); });
  if (modeOnlineBtn) modeOnlineBtn.addEventListener('click', function () {
    if (!wsConnected) {
      showToast('Connect online in MiloMath first—or play Solo vs Bots!');
    }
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
    var remoteCount = Object.keys(remotePlayers).length;
    return Math.max(0, 12 - remoteCount);
  }

  function syncMyArenaState() {
    if (playMode !== 'online' || !wsConnected || !window.MiloBridge || !window.MiloBridge.sendArenaState) {
      return;
    }
    if (!humanPlayer || !humanPlayer.cells || !humanPlayer.cells.length) return;
    var payloadCells = [];
    for (var i = 0; i < Math.min(16, humanPlayer.cells.length); i++) {
      var cl = humanPlayer.cells[i];
      payloadCells.push({
        x: Math.round(cl.x),
        y: Math.round(cl.y),
        mass: Math.round(cl.mass),
        radius: Math.round(cl.radius * 10) / 10,
      });
    }
    window.MiloBridge.sendArenaState(
      'agar_io',
      {
        hue: chosenHue,
        shielded: Boolean(humanPlayer.miloShieldUntil && Date.now() < humanPlayer.miloShieldUntil),
        cells: payloadCells,
      },
      Math.round(humanPlayer.massTotal),
      includeBotsOnline
    );
  }

  var camX = config.gameWidth / 2;
  var camY = config.gameHeight / 2;
  var camZoom = 1;
  var pointerOffsetX = 0;
  var pointerOffsetY = 0;
  var lastDecayTime = Date.now();
  var lastTickTime = performance.now();

  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2400);
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth || 960;
    canvas.height = window.innerHeight || 600;
    if (humanPlayer) {
      humanPlayer.screenWidth = canvas.width / Math.max(0.3, camZoom);
      humanPlayer.screenHeight = canvas.height / Math.max(0.3, camZoom);
    }
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function safeSpawnPosition(radius) {
    var points = [];
    if (world && world.players && world.players.data) {
      for (var i = 0; i < world.players.data.length; i++) {
        var p = world.players.data[i];
        if (p.cells && p.cells.length) {
          points.push({ x: p.x, y: p.y, radius: p.cells[0].radius + 80 });
        }
      }
    }
    return util.uniformPosition(points, radius + 30);
  }

  function spawnBot(index) {
    var bot = new PlayerMod.Player('bot_' + index + '_' + Math.floor(Math.random() * 9999));
    bot.isBot = true;
    bot.name = BOT_NAMES[index % BOT_NAMES.length];
    bot.hue = Math.round(((index * 47 + Math.random() * 25) % 360));
    var startMass =
      index < 3
        ? util.randomInRange(45, 95)
        : util.randomInRange(config.defaultPlayerMass, 42);
    var pos = safeSpawnPosition(util.massToRadius(startMass));
    bot.init(pos, startMass);
    bot.screenWidth = 1400;
    bot.screenHeight = 900;
    bot.aiDecisionAt = 0;
    bot.aiSplitCooldown = 0;
    world.players.pushNew(bot);
    return bot;
  }

  function spawnHuman(startMass, withShield) {
    var p = new PlayerMod.Player(humanId);
    p.isBot = false;
    p.name = chosenName || 'Player';
    p.hue = chosenHue;
    var mass = Math.max(config.defaultPlayerMass, startMass || config.defaultPlayerMass);
    var pos = safeSpawnPosition(util.massToRadius(mass));
    p.init(pos, mass);
    p.screenWidth = canvas.width;
    p.screenHeight = canvas.height;
    p.miloShieldUntil = withShield ? Date.now() + 4500 : Date.now() + 2500;
    world.players.pushNew(p);
    humanPlayer = p;
    camX = p.x;
    camY = p.y;
    return p;
  }

  function initArena(keepName) {
    if (!keepName && nickInput) {
      chosenName = (nickInput.value || '').trim().slice(0, 14) || 'MiloCell';
    }
    if (playMode === 'online' && !wsConnected) {
      playMode = 'bots';
      showToast('Server offline — switched to Solo vs Bots!');
    }
    includeBotsOnline = includeBotsChk ? Boolean(includeBotsChk.checked) : true;
    world = new MapMod.Map(config);
    world.food.addNew(config.maxFood);
    world.viruses.addNew(config.maxVirus);
    remotePlayers = {};
    var botTarget = activeBotTargetCount();
    for (var i = 0; i < botTarget; i++) {
      spawnBot(i);
    }
    peakMass = config.defaultPlayerMass;
    miloRevives = 0;
    gameOver = false;
    miloPaused = false;
    miloMathOpen = false;
    spawnHuman(config.defaultPlayerMass, true);
    if (playMode === 'online' && window.MiloBridge && window.MiloBridge.joinArena) {
      window.MiloBridge.joinArena('agar_io', {
        nick: chosenName,
        hue: chosenHue,
        includeBots: includeBotsOnline,
        state: {
          hue: chosenHue,
          shielded: true,
          cells: [{ x: Math.round(humanPlayer.x), y: Math.round(humanPlayer.y), mass: Math.round(humanPlayer.massTotal), radius: Math.round(humanPlayer.cells[0].radius) }],
        },
      });
    } else if (window.MiloBridge && window.MiloBridge.leaveArena) {
      window.MiloBridge.leaveArena('agar_io');
    }
    if (hudModeEl) {
      hudModeEl.textContent = playMode === 'online' ? (includeBotsOnline ? 'Online + Bots' : 'Online PvP') : 'Solo Bots';
    }
    if (window.MiloBridge) window.MiloBridge.reportScore(peakMass);
    if (deathOverlay) deathOverlay.classList.add('hidden');
    showToast(
      playMode === 'online'
        ? 'Live Online Arena active! Space = Split, W = Eject'
        : 'Eat food & smaller cells! Press Space to Split, W to Eject!'
    );
  }

  function updateBotAI(bot, now) {
    if (!bot.cells.length) return;
    if (now < bot.aiDecisionAt && bot.target) return;
    bot.aiDecisionAt = now + 110 + Math.random() * 140;

    var myBig = bot.cells[0];
    var bestPrey = null;
    var bestPreyDist = 520;
    var threat = null;
    var threatDist = 360;

    for (var i = 0; i < world.players.data.length; i++) {
      var other = world.players.data[i];
      if (other.id === bot.id || !other.cells.length) continue;
      if (other.miloShieldUntil && now < other.miloShieldUntil) continue;
      for (var c = 0; c < other.cells.length; c++) {
        var oc = other.cells[c];
        var d = Math.hypot(oc.x - bot.x, oc.y - bot.y);
        if (oc.mass > myBig.mass * 1.18 && d < threatDist) {
          threat = oc;
          threatDist = d;
        } else if (myBig.mass > oc.mass * 1.28 && d < bestPreyDist) {
          bestPrey = oc;
          bestPreyDist = d;
        }
      }
    }

    // Avoid corners/walls gently
    var margin = 160;
    if (bot.x < margin || bot.x > config.gameWidth - margin || bot.y < margin || bot.y > config.gameHeight - margin) {
      bot.target = { x: config.gameWidth / 2 - bot.x, y: config.gameHeight / 2 - bot.y };
      return;
    }

    if (threat) {
      bot.target = { x: (bot.x - threat.x) * 2.5, y: (bot.y - threat.y) * 2.5 };
      return;
    }

    if (bestPrey) {
      bot.target = { x: bestPrey.x - bot.x, y: bestPrey.y - bot.y };
      if (
        myBig.mass > 72 &&
        bot.cells.length < 3 &&
        bestPreyDist < myBig.radius * 3.4 &&
        bestPreyDist > myBig.radius * 1.4 &&
        myBig.mass > bestPrey.mass * 2.6 &&
        now > (bot.aiSplitCooldown || 0)
      ) {
        bot.aiSplitCooldown = now + 6000;
        bot.userSplit(config.limitSplit, config.defaultPlayerMass);
      }
      return;
    }

    // Seek nearest food pellet
    var bestFood = null;
    var bestFoodD = Infinity;
    var foods = world.food.data;
    var step = Math.max(1, Math.floor(foods.length / 45));
    for (var f = 0; f < foods.length; f += step) {
      var fd = foods[f];
      var df = Math.hypot(fd.x - bot.x, fd.y - bot.y);
      if (df < bestFoodD) {
        bestFood = fd;
        bestFoodD = df;
      }
    }
    if (bestFood) {
      bot.target = { x: bestFood.x - bot.x, y: bestFood.y - bot.y };
    }
  }

  function pointInCircle(px, py, circle) {
    var dx = px - circle.pos.x;
    var dy = py - circle.pos.y;
    return dx * dx + dy * dy <= circle.r * circle.r;
  }

  function tickPlayerEntity(player) {
    player.move(config.slowBase, config.gameWidth, config.gameHeight, INIT_MASS_LOG);

    var cellsToSplit = [];
    for (var cellIndex = 0; cellIndex < player.cells.length; cellIndex++) {
      var currentCell = player.cells[cellIndex];
      var cellCircle = currentCell.toCircle();

      var eatenFood = [];
      for (var fi = 0; fi < world.food.data.length; fi++) {
        if (pointInCircle(world.food.data[fi].x, world.food.data[fi].y, cellCircle)) {
          eatenFood.push(fi);
        }
      }

      var eatenMass = [];
      var massGained = 0;
      for (var mi = 0; mi < world.massFood.data.length; mi++) {
        var m = world.massFood.data[mi];
        if (m.id === player.id && m.speed > 0 && cellIndex === m.num) continue;
        if (currentCell.mass > m.mass * 1.1 && pointInCircle(m.x, m.y, cellCircle)) {
          eatenMass.push(mi);
          massGained += m.mass;
        }
      }

      var eatenViruses = [];
      for (var vi = 0; vi < world.viruses.data.length; vi++) {
        var v = world.viruses.data[vi];
        if (v.mass < currentCell.mass && pointInCircle(v.x, v.y, cellCircle)) {
          eatenViruses.push(vi);
        }
      }

      if (eatenViruses.length > 0) {
        cellsToSplit.push(cellIndex);
        for (var ev = eatenViruses.length - 1; ev >= 0; ev--) {
          world.viruses.delete(eatenViruses[ev]);
        }
      }

      world.food.delete(eatenFood);
      world.massFood.remove(eatenMass);
      massGained += eatenFood.length * config.foodMass;
      if (massGained > 0) {
        player.changeCellMass(cellIndex, massGained);
      }
    }

    if (cellsToSplit.length > 0) {
      player.virusSplit(cellsToSplit, config.limitSplit, config.defaultPlayerMass);
    }
  }

  function stepMassVirusFeeds() {
    var massToRemove = [];
    var newViruses = [];
    for (var mi = 0; mi < world.massFood.data.length; mi++) {
      var m = world.massFood.data[mi];
      if (!m || m.speed <= 0) continue;
      for (var vi = 0; vi < world.viruses.data.length; vi++) {
        var v = world.viruses.data[vi];
        var d = Math.hypot(m.x - v.x, m.y - v.y);
        if (d < v.radius + m.radius) {
          massToRemove.push(mi);
          v.mass += m.mass;
          v.radius = util.massToRadius(v.mass);
          if (v.mass >= config.virus.splitMass) {
            v.mass = util.randomInRange(config.virus.defaultMass.from, config.virus.defaultMass.to);
            v.radius = util.massToRadius(v.mass);
            var nvPos = {
              x: Math.max(80, Math.min(config.gameWidth - 80, v.x + m.direction.x * 220)),
              y: Math.max(80, Math.min(config.gameHeight - 80, v.y + m.direction.y * 220)),
            };
            var massNew = util.randomInRange(config.virus.defaultMass.from, config.virus.defaultMass.to);
            newViruses.push({
              id: 'v_' + Date.now() + '_' + Math.random(),
              x: nvPos.x,
              y: nvPos.y,
              mass: massNew,
              radius: util.massToRadius(massNew),
              fill: config.virus.fill,
              stroke: config.virus.stroke,
              strokeWidth: config.virus.strokeWidth,
            });
          }
          break;
        }
      }
    }
    if (massToRemove.length) world.massFood.remove(massToRemove);
    for (var nv = 0; nv < newViruses.length; nv++) {
      world.viruses.pushNew(newViruses[nv]);
    }
  }

  function handlePlayerDeathModal() {
    if (miloMathOpen || gameOver) return;
    if (window.MiloBridge) {
      miloPaused = true;
      miloMathOpen = true;
      window.MiloBridge.requestMath({
        kind: 'revive',
        requiredCount: 3,
        title: 'Cell Absorbed! 3-Question Cell Reboot',
        subtitle:
          'Solve 3 math questions to respawn with 65% of your peak mass (' +
          Math.max(35, Math.round(peakMass * 0.65)) +
          ') & 4.5s spawn shield!',
      }).then(function (passed) {
        miloMathOpen = false;
        if (passed) {
          miloPaused = false;
          miloRevives += 1;
          var respawnMass = Math.max(35, Math.round(peakMass * 0.65));
          spawnHuman(respawnMass, true);
          showToast('CELL REBOOTED! ' + respawnMass + ' Mass + 4.5s Shield!');
        } else {
          miloPaused = false;
          gameOver = true;
          window.MiloBridge.reportGameOver(peakMass, miloRevives);
          if (finalStatsEl) {
            finalStatsEl.textContent =
              'Peak Mass: ' + peakMass.toLocaleString() + ' • Reboots: ' + miloRevives;
          }
          if (deathOverlay) deathOverlay.classList.remove('hidden');
        }
      });
    } else {
      gameOver = true;
      if (deathOverlay) deathOverlay.classList.remove('hidden');
    }
  }

  function stepSimulation() {
    var now = Date.now();
    for (var i = 0; i < world.players.data.length; i++) {
      var pl = world.players.data[i];
      if (pl.isBot) updateBotAI(pl, now);
      else if (humanPlayer) {
        pl.target = { x: pointerOffsetX / camZoom, y: pointerOffsetY / camZoom };
      }
      tickPlayerEntity(pl);
    }

    world.massFood.move(config.gameWidth, config.gameHeight);
    stepMassVirusFeeds();

    // Cell-vs-cell collisions (deferred dead-player cleanup so indices never shift mid-loop)
    var deadPlayerIds = {};
    world.players.handleCollisions(function (gotEaten, eater) {
      var pVictim = world.players.data[gotEaten.playerIndex];
      var pEater = world.players.data[eater.playerIndex];
      if (!pVictim || !pEater || pVictim.id === pEater.id) return;
      if ((pVictim.miloShieldUntil && now < pVictim.miloShieldUntil) || (pEater.miloShieldUntil && now < pEater.miloShieldUntil)) {
        return;
      }
      var cVictim = pVictim.cells[gotEaten.cellIndex];
      var cEater = pEater.cells[eater.cellIndex];
      if (!cVictim || !cEater || cVictim._eaten || cEater._eaten) return;
      cVictim._eaten = true;
      pEater.changeCellMass(eater.cellIndex, cVictim.mass);
      if (pEater.id === humanId) {
        playTone(440, 820, 0.14, 'triangle', 0.09);
        showToast('ATE ' + (pVictim.name || 'Cell') + ' (+' + Math.round(cVictim.mass) + ')');
      } else if (pVictim.id === humanId) {
        playTone(190, 65, 0.24, 'sawtooth', 0.1);
      }
      var empty = pVictim.removeCell(gotEaten.cellIndex);
      if (empty) {
        deadPlayerIds[pVictim.id] = pVictim;
      }
    });

    var humanDiedNow = false;
    for (var id in deadPlayerIds) {
      var deadP = deadPlayerIds[id];
      world.players.removePlayerByID(deadP.id);
      if (deadP.id === humanId) {
        humanDiedNow = true;
        humanPlayer = null;
      }
    }

    // Keep bot count populated + balance food & viruses (adapts to Online+Bots vs Solo Bots)
    var botTarget = activeBotTargetCount();
    var botIndices = [];
    for (var b = 0; b < world.players.data.length; b++) {
      if (world.players.data[b].isBot) botIndices.push(world.players.data[b].id);
    }
    while (botIndices.length < botTarget) {
      var nb = spawnBot(Math.floor(Math.random() * BOT_NAMES.length) + botIndices.length);
      botIndices.push(nb.id);
    }
    while (botIndices.length > botTarget) {
      var remId = botIndices.pop();
      world.players.removePlayerByID(remId);
    }

    // Remote real player PvP cell collisions (Online mode)
    if (playMode === 'online' && humanPlayer && humanPlayer.cells.length > 0) {
      var humanProtected = Boolean(humanPlayer.miloShieldUntil && now < humanPlayer.miloShieldUntil);
      if (!humanProtected) {
        for (var ruid in remotePlayers) {
          var rp = remotePlayers[ruid];
          if (!rp || rp.shielded || !rp.cells || !rp.cells.length) continue;
          if (remoteCooldownAt[ruid] && now < remoteCooldownAt[ruid]) continue;
          for (var hc = 0; hc < humanPlayer.cells.length; hc++) {
            var myCell = humanPlayer.cells[hc];
            for (var rc = rp.cells.length - 1; rc >= 0; rc--) {
              var remoteCell = rp.cells[rc];
              var dist = Math.hypot(myCell.x - remoteCell.x, myCell.y - remoteCell.y);
              if (myCell.mass > remoteCell.mass * 1.15 && dist < myCell.radius - remoteCell.radius * 0.35) {
                remoteCooldownAt[ruid] = now + 900;
                humanPlayer.changeCellMass(hc, remoteCell.mass);
                rp.cells.splice(rc, 1);
                playTone(460, 880, 0.16, 'triangle', 0.1);
                showToast('ABSORBED ' + (rp.nick || 'Player') + ' (+' + Math.round(remoteCell.mass) + ')!');
                if (window.MiloBridge && window.MiloBridge.sendArenaEvent) {
                  window.MiloBridge.sendArenaEvent('agar_io', {
                    kind: 'ate_cell',
                    targetUserId: rp.userId,
                    cellIndex: rc,
                    massGained: Math.round(remoteCell.mass),
                  });
                }
                break;
              }
            }
          }
        }
      }
      syncMyArenaState();
    }

    if (now - lastDecayTime > 1000) {
      lastDecayTime = now;
      world.players.shrinkCells(config.massLossRate * 0.25, config.defaultPlayerMass, config.minMassLoss);
    }

    if (world.food.data.length < config.maxFood) {
      world.food.addNew(Math.min(18, config.maxFood - world.food.data.length));
    }
    if (world.viruses.data.length < config.maxVirus) {
      world.viruses.addNew(1);
    }

    if (humanPlayer && humanPlayer.cells.length > 0) {
      var curMass = Math.round(humanPlayer.massTotal);
      if (curMass > peakMass) {
        if (curMass - peakMass >= 1.5 && Date.now() - lastEatPop > 110) {
          lastEatPop = Date.now();
          playTone(540, 760, 0.045, 'sine', 0.035);
        }
        peakMass = curMass;
      }
      if (window.MiloBridge) window.MiloBridge.reportScore(peakMass);
    } else if (humanDiedNow) {
      handlePlayerDeathModal();
    }
  }

  function renderArena() {
    var w = canvas.width;
    var h = canvas.height;
    var screen = { width: w, height: h };

    if (humanPlayer && humanPlayer.cells.length > 0) {
      camX += (humanPlayer.x - camX) * 0.14;
      camY += (humanPlayer.y - camY) * 0.14;
      var totalRadius = 0;
      for (var c = 0; c < humanPlayer.cells.length; c++) {
        totalRadius += humanPlayer.cells[c].radius;
      }
      var targetZoom = Math.max(0.38, Math.min(1.08, Math.pow(36 / Math.max(24, totalRadius), 0.34)));
      camZoom += (targetZoom - camZoom) * 0.08;
    }

    graph.fillStyle = isDarkTheme ? '#0f172a' : '#f2fbff';
    graph.fillRect(0, 0, w, h);

    // Classic grid
    render.drawGrid(
      { lineColor: isDarkTheme ? '#64748b' : '#000000' },
      { x: camX * camZoom, y: camY * camZoom },
      screen,
      graph
    );

    graph.save();
    graph.translate(w / 2, h / 2);
    graph.scale(camZoom, camZoom);
    graph.translate(-w / 2, -h / 2);

    var camPlayer = { x: camX, y: camY };
    var halfW = (w / 2) / camZoom + 180;
    var halfH = (h / 2) / camZoom + 180;

    function toScreen(entity) {
      return {
        x: entity.x - camPlayer.x + w / 2,
        y: entity.y - camPlayer.y + h / 2,
      };
    }

    // Foods
    for (var fi = 0; fi < world.food.data.length; fi++) {
      var fd = world.food.data[fi];
      if (Math.abs(fd.x - camX) > halfW || Math.abs(fd.y - camY) > halfH) continue;
      render.drawFood(toScreen(fd), fd, graph);
    }

    // Ejected mass
    for (var mi = 0; mi < world.massFood.data.length; mi++) {
      var mf = world.massFood.data[mi];
      if (Math.abs(mf.x - camX) > halfW || Math.abs(mf.y - camY) > halfH) continue;
      render.drawFireFood(toScreen(mf), mf, { border: 3 }, graph);
    }

    // Borders
    render.drawBorder(
      {
        left: w / 2 - camX,
        right: w / 2 + config.gameWidth - camX,
        top: h / 2 - camY,
        bottom: h / 2 + config.gameHeight - camY,
      },
      graph
    );

    // Cells sorted smallest -> largest so bigger cells cleanly engulf smaller ones
    var topPlayerId = null;
    var topPlayerMass = -1;
    for (var ti = 0; ti < world.players.data.length; ti++) {
      if (world.players.data[ti].massTotal > topPlayerMass) {
        topPlayerMass = world.players.data[ti].massTotal;
        topPlayerId = world.players.data[ti].id;
      }
    }
    if (playMode === 'online') {
      for (var rkey in remotePlayers) {
        var rpl = remotePlayers[rkey];
        if (!rpl || !rpl.cells) continue;
        var rTotal = 0;
        for (var rci = 0; rci < rpl.cells.length; rci++) rTotal += rpl.cells[rci].mass || 0;
        if (rTotal > topPlayerMass) {
          topPlayerMass = rTotal;
          topPlayerId = 'remote_' + rpl.userId;
        }
      }
    }
    var crownTarget = null;
    var cellsToDraw = [];
    for (var pi = 0; pi < world.players.data.length; pi++) {
      var u = world.players.data[pi];
      var fill = 'hsl(' + u.hue + ', 100%, 50%)';
      var border = 'hsl(' + u.hue + ', 100%, 40%)';
      for (var ci = 0; ci < u.cells.length; ci++) {
        var cell = u.cells[ci];
        if (Math.abs(cell.x - camX) > halfW + cell.radius || Math.abs(cell.y - camY) > halfH + cell.radius) {
          continue;
        }
        var scObj = {
          color: fill,
          borderColor: border,
          mass: cell.mass,
          name: u.name || 'Cell',
          radius: cell.radius,
          x: cell.x - camX + w / 2,
          y: cell.y - camY + h / 2,
          shielded: Boolean(u.miloShieldUntil && Date.now() < u.miloShieldUntil),
          isLeader: u.id === topPlayerId,
        };
        if (scObj.isLeader && (!crownTarget || scObj.mass > crownTarget.mass)) {
          crownTarget = scObj;
        }
        cellsToDraw.push(scObj);
      }
    }
    if (playMode === 'online') {
      for (var rdk in remotePlayers) {
        var rd = remotePlayers[rdk];
        if (!rd || !rd.cells || !rd.cells.length) continue;
        var rhue = rd.hue || 195;
        var rfill = 'hsl(' + rhue + ', 100%, 50%)';
        var rborder = '#38bdf8';
        for (var rdi = 0; rdi < rd.cells.length; rdi++) {
          var rcObj = rd.cells[rdi];
          rcObj.x += (rcObj.tx - rcObj.x) * 0.35;
          rcObj.y += (rcObj.ty - rcObj.y) * 0.35;
          if (Math.abs(rcObj.x - camX) > halfW + rcObj.radius || Math.abs(rcObj.y - camY) > halfH + rcObj.radius) {
            continue;
          }
          var rSc = {
            color: rfill,
            borderColor: rborder,
            mass: rcObj.mass,
            name: '🌐 ' + (rd.nick || 'Player'),
            radius: rcObj.radius,
            x: rcObj.x - camX + w / 2,
            y: rcObj.y - camY + h / 2,
            shielded: Boolean(rd.shielded),
            isLeader: 'remote_' + rd.userId === topPlayerId,
          };
          if (rSc.isLeader && (!crownTarget || rSc.mass > crownTarget.mass)) {
            crownTarget = rSc;
          }
          cellsToDraw.push(rSc);
        }
      }
    }
    cellsToDraw.sort(function (a, b) {
      return a.mass - b.mass;
    });

    render.drawCells(
      cellsToDraw,
      {
        textColor: '#ffffff',
        textBorder: '#000000',
        textBorderSize: 4,
      },
      showMassOnCells ? 1 : 0,
      {
        left: w / 2 - camX,
        right: w / 2 + config.gameWidth - camX,
        top: h / 2 - camY,
        bottom: h / 2 + config.gameHeight - camY,
      },
      graph
    );

    if (crownTarget) {
      graph.save();
      var cx = crownTarget.x;
      var cy = crownTarget.y - crownTarget.radius - 10;
      graph.fillStyle = '#facc15';
      graph.strokeStyle = '#92400e';
      graph.lineWidth = 2;
      graph.beginPath();
      graph.moveTo(cx - 12, cy + 4);
      graph.lineTo(cx - 14, cy - 8);
      graph.lineTo(cx - 6, cy - 2);
      graph.lineTo(cx, cy - 11);
      graph.lineTo(cx + 6, cy - 2);
      graph.lineTo(cx + 14, cy - 8);
      graph.lineTo(cx + 12, cy + 4);
      graph.closePath();
      graph.fill();
      graph.stroke();
      graph.restore();
    }

    // Draw shield rings for protected cells
    for (var s = 0; s < cellsToDraw.length; s++) {
      var sc = cellsToDraw[s];
      if (!sc.shielded) continue;
      graph.save();
      graph.strokeStyle = '#38bdf8';
      graph.lineWidth = 4;
      graph.setLineDash([8, 6]);
      graph.beginPath();
      graph.arc(sc.x, sc.y, sc.radius + 7, 0, Math.PI * 2);
      graph.stroke();
      graph.restore();
    }

    // Viruses drawn cleanly on top of smaller cells (just like real Agar.io!)
    for (var vi = 0; vi < world.viruses.data.length; vi++) {
      var vr = world.viruses.data[vi];
      if (Math.abs(vr.x - camX) > halfW + vr.radius || Math.abs(vr.y - camY) > halfH + vr.radius) continue;
      render.drawVirus(toScreen(vr), vr, graph);
    }

    graph.restore();

    // Update HUD & Top 10 Leaderboard every few frames
    updateHudAndLeaderboard(topPlayerId);
  }

  var hudTick = 0;
  function updateHudAndLeaderboard(topPlayerId) {
    hudTick += 1;
    if (hudTick % 6 !== 0) return;
    if (mmCtx && world && hudTick % 12 === 0) {
      var mw = 104;
      mmCtx.clearRect(0, 0, mw, mw);
      for (var v = 0; v < world.viruses.data.length; v++) {
        var vr = world.viruses.data[v];
        mmCtx.fillStyle = '#22c55e';
        mmCtx.fillRect((vr.x / config.gameWidth) * mw - 1, (vr.y / config.gameHeight) * mw - 1, 2, 2);
      }
      for (var mp = 0; mp < world.players.data.length; mp++) {
        var plm = world.players.data[mp];
        var isMeMm = plm.id === humanId;
        var isKing = plm.id === topPlayerId;
        mmCtx.fillStyle = isMeMm ? '#38bdf8' : isKing ? '#facc15' : 'rgba(203, 213, 225, 0.7)';
        mmCtx.beginPath();
        mmCtx.arc((plm.x / config.gameWidth) * mw, (plm.y / config.gameHeight) * mw, isMeMm ? 3.5 : isKing ? 3 : 2, 0, Math.PI * 2);
        mmCtx.fill();
      }
      if (playMode === 'online') {
        for (var mrk in remotePlayers) {
          var mr = remotePlayers[mrk];
          if (!mr || !mr.cells || !mr.cells.length) continue;
          mmCtx.fillStyle = '#34d399';
          mmCtx.beginPath();
          mmCtx.arc((mr.cells[0].x / config.gameWidth) * mw, (mr.cells[0].y / config.gameHeight) * mw, 3.5, 0, Math.PI * 2);
          mmCtx.fill();
        }
      }
    }
    if (humanPlayer) {
      var mass = Math.round(humanPlayer.massTotal);
      if (hudMassEl) hudMassEl.textContent = String(mass);
      if (hudCellsEl) hudCellsEl.textContent = String(humanPlayer.cells.length);
      var shieldSec = Math.max(0, Math.ceil(((humanPlayer.miloShieldUntil || 0) - Date.now()) / 1000));
      if (hudShieldEl) hudShieldEl.textContent = shieldSec > 0 ? shieldSec + 's' : 'OFF';
    } else {
      if (hudMassEl) hudMassEl.textContent = '0';
      if (hudCellsEl) hudCellsEl.textContent = '0';
      if (hudShieldEl) hudShieldEl.textContent = 'OFF';
    }
    if (hudBestEl) hudBestEl.textContent = String(peakMass);

    if (lbListEl && world && hudTick % 18 === 0) {
      var combined = [];
      for (var li = 0; li < world.players.data.length; li++) {
        var lp = world.players.data[li];
        combined.push({ id: lp.id, name: lp.name || 'Cell', massTotal: lp.massTotal, isMe: lp.id === humanId });
      }
      if (playMode === 'online') {
        for (var lrk in remotePlayers) {
          var lr = remotePlayers[lrk];
          if (!lr || !lr.cells) continue;
          var lrMass = 0;
          for (var lci = 0; lci < lr.cells.length; lci++) lrMass += lr.cells[lci].mass || 0;
          combined.push({
            id: 'remote_' + lr.userId,
            name: '🌐 ' + (lr.nick || 'Player'),
            massTotal: lrMass || lr.score || 18,
            isMe: false,
          });
        }
      }
      var sorted = combined.sort(function (a, b) {
        return b.massTotal - a.massTotal;
      });
      var html = '';
      var maxRows = Math.min(8, sorted.length);
      for (var i = 0; i < maxRows; i++) {
        var entry = sorted[i];
        var isMe = entry.isMe;
        html +=
          '<div class="lb-row' +
          (isMe ? ' me' : '') +
          '"><span>' +
          (i + 1) +
          '. ' +
          (entry.name || 'Cell').replace(/[<>&"]/g, '') +
          '</span><span>' +
          Math.round(entry.massTotal) +
          '</span></div>';
      }
      lbListEl.innerHTML = html;
    }
  }

  function frameLoop(now) {
    requestAnimationFrame(frameLoop);
    if (!started || !world) return;
    var dt = now - lastTickTime;
    if (dt >= 15) {
      lastTickTime = now;
      if (!miloPaused && !gameOver) {
        stepSimulation();
      }
      renderArena();
    }
  }
  requestAnimationFrame(frameLoop);

  // Input handlers
  canvas.addEventListener('pointermove', function (e) {
    var rect = canvas.getBoundingClientRect();
    pointerOffsetX = e.clientX - rect.left - canvas.width / 2;
    pointerOffsetY = e.clientY - rect.top - canvas.height / 2;
  });

  canvas.addEventListener('pointerdown', function (e) {
    var rect = canvas.getBoundingClientRect();
    pointerOffsetX = e.clientX - rect.left - canvas.width / 2;
    pointerOffsetY = e.clientY - rect.top - canvas.height / 2;
  });

  function triggerSplit() {
    if (!humanPlayer || miloPaused || gameOver) return;
    var beforeLen = humanPlayer.cells.length;
    humanPlayer.userSplit(config.limitSplit, config.defaultPlayerMass);
    if (humanPlayer.cells.length > beforeLen) playTone(320, 640, 0.1, 'triangle', 0.07);
  }

  function triggerEject() {
    if (!humanPlayer || miloPaused || gameOver) return;
    var fired = false;
    var minCellMass = config.defaultPlayerMass + config.fireFood;
    for (var i = 0; i < humanPlayer.cells.length; i++) {
      if (humanPlayer.cells[i].mass >= minCellMass) {
        humanPlayer.changeCellMass(i, -config.fireFood);
        world.massFood.addNew(humanPlayer, i, config.fireFood);
        fired = true;
      }
    }
    if (fired) playTone(260, 420, 0.06, 'sine', 0.05);
  }

  window.addEventListener('keydown', function (e) {
    if (!started || miloMathOpen) return;
    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      triggerSplit();
    } else if (e.key === 'w' || e.key === 'W') {
      triggerEject();
    } else if (e.key === 't' || e.key === 'T') {
      isDarkTheme = !isDarkTheme;
    } else if (e.key === 'm' || e.key === 'M') {
      showMassOnCells = !showMassOnCells;
    }
  });

  if (splitBtn) {
    splitBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      triggerSplit();
    });
  }
  if (feedBtn) {
    feedBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      triggerEject();
    });
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      isDarkTheme = !isDarkTheme;
    });
  }
  if (sfxBtn) {
    sfxBtn.addEventListener('click', function () {
      sfxEnabled = !sfxEnabled;
      sfxBtn.textContent = sfxEnabled ? 'SFX: ON' : 'SFX: OFF';
    });
  }

  // Skin swatches
  var swatches = document.querySelectorAll('.swatch');
  for (var sw = 0; sw < swatches.length; sw++) {
    swatches[sw].addEventListener('click', function () {
      for (var k = 0; k < swatches.length; k++) swatches[k].classList.remove('active');
      this.classList.add('active');
      chosenHue = Number(this.getAttribute('data-hue')) || 195;
    });
  }

  function startArena() {
    started = true;
    if (startOverlay) startOverlay.classList.add('hidden');
    initArena(false);
  }

  if (playBtn) playBtn.addEventListener('click', startArena);
  if (nickInput) {
    nickInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') startArena();
    });
  }
  if (retryBtn) {
    retryBtn.addEventListener('click', function () {
      initArena(true);
    });
  }

  function applyRecombine() {
    if (!humanPlayer || !humanPlayer.cells.length) return;
    if (humanPlayer.cells.length === 1) {
      humanPlayer.changeCellMass(0, 30);
      showToast('+30 BONUS MASS!');
      return;
    }
    var sumMass = 0;
    var wx = 0;
    var wy = 0;
    for (var i = 0; i < humanPlayer.cells.length; i++) {
      var cl = humanPlayer.cells[i];
      sumMass += cl.mass;
      wx += cl.x * cl.mass;
      wy += cl.y * cl.mass;
    }
    humanPlayer.cells.length = 1;
    humanPlayer.cells[0].x = wx / sumMass;
    humanPlayer.cells[0].y = wy / sumMass;
    humanPlayer.cells[0].setMass(sumMass + 15);
    humanPlayer.massTotal = sumMass + 15;
    showToast('RECOMBINED +15 MASS!');
  }

  function applyMassSurge(amount, shieldMs) {
    if (!humanPlayer || !humanPlayer.cells.length) return;
    var share = amount / humanPlayer.cells.length;
    for (var i = 0; i < humanPlayer.cells.length; i++) {
      humanPlayer.changeCellMass(i, share);
    }
    if (shieldMs) {
      humanPlayer.miloShieldUntil = Date.now() + shieldMs;
    }
    showToast('+' + amount + ' MASS SURGE!');
  }

  if (window.MiloBridge) {
    window.MiloBridge.ready('agar_io');
    window.MiloBridge.onPauseChange(function (paused) {
      miloPaused = Boolean(paused);
    });
    if (window.MiloBridge.onArenaMessage) {
      window.MiloBridge.onArenaMessage(function (ev) {
        if (!ev) return;
        if (ev.type === 'ws_status') {
          wsConnected = ev.status === 'connected';
          selfOnlineUserId = ev.selfUserId || selfOnlineUserId;
          if (ev.displayName) {
            var nextTag = String(ev.displayName).slice(0, 14);
            chosenName = nextTag;
            if (nickInput) nickInput.value = nextTag;
            if (humanPlayer) humanPlayer.name = nextTag;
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
          var nextMap = {};
          for (var i = 0; i < ev.players.length; i++) {
            var p = ev.players[i];
            if (!p || p.userId === selfOnlineUserId) continue;
            var prev = remotePlayers[p.userId];
            var st = p.state || {};
            var srcCells = Array.isArray(st.cells) ? st.cells : [];
            var mappedCells = [];
            for (var c = 0; c < srcCells.length; c++) {
              var sc = srcCells[c];
              var oldCell = prev && prev.cells && prev.cells[c];
              mappedCells.push({
                x: oldCell ? oldCell.x : Number(sc.x) || 0,
                y: oldCell ? oldCell.y : Number(sc.y) || 0,
                tx: Number(sc.x) || 0,
                ty: Number(sc.y) || 0,
                mass: Number(sc.mass) || 18,
                radius: Number(sc.radius) || 20,
              });
            }
            nextMap[p.userId] = {
              userId: p.userId,
              nick: p.nick || p.displayName || 'Player',
              hue: Number(st.hue) || Number(p.hue) || 195,
              score: Number(p.score) || 18,
              shielded: Boolean(st.shielded),
              cells: mappedCells,
            };
          }
          remotePlayers = nextMap;
        } else if (ev.type === 'arena:event' && ev.kind === 'ate_cell' && humanPlayer && !gameOver) {
          var nowMs = Date.now();
          if (humanPlayer.miloShieldUntil && nowMs < humanPlayer.miloShieldUntil) return;
          var targetIdx = Math.min(humanPlayer.cells.length - 1, Math.max(0, Number(ev.cellIndex) || 0));
          if (humanPlayer.cells.length > 0) {
            playTone(190, 65, 0.24, 'sawtooth', 0.1);
            showToast((ev.fromName || 'A rival') + ' absorbed your cell!');
            var becameEmpty = humanPlayer.removeCell(targetIdx);
            if (becameEmpty) {
              world.players.removePlayerByID(humanId);
              humanPlayer = null;
              handlePlayerDeathModal();
            }
          }
        }
      });
    }
    window.MiloBridge.onPowerupTrigger(function (action) {
      if (!started || miloPaused || miloMathOpen || gameOver || !humanPlayer) return;
      if (action === 'instant_powerup') {
        applyMassSurge(65, 4000);
        return;
      }
      if (action === 'checkpoint_bonus') {
        applyMassSurge(35, 3000);
        return;
      }
      if (action === 'recombine') {
        miloPaused = true;
        miloMathOpen = true;
        window.MiloBridge.requestMath({
          kind: 'powerup',
          requiredCount: 1,
          title: 'Instant Cell Recombine',
          subtitle: 'Solve 1 question to merge all your split cells into 1 giant cell (+15 mass)!',
        }).then(function (passed) {
          miloMathOpen = false;
          miloPaused = false;
          if (passed) applyRecombine();
        });
        return;
      }
      if (action === 'mass_surge') {
        miloPaused = true;
        miloMathOpen = true;
        window.MiloBridge.requestMath({
          kind: 'powerup',
          requiredCount: 1,
          title: 'Mass Surge +50',
          subtitle: 'Solve 1 question to inject +50 instant mass & 3s shield!',
        }).then(function (passed) {
          miloMathOpen = false;
          miloPaused = false;
          if (passed) applyMassSurge(50, 3000);
        });
      }
    });
  }
})();
