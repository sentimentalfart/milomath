(function () {
  var factories = {};
  var cache = {};

  function resolveId(raw) {
    var clean = String(raw || '').replace(/^\.\//, '');
    if (clean.indexOf('config') !== -1) return 'config';
    if (clean === 'sat') return 'sat';
    if (clean === 'uuid') return 'uuid';
    if (clean.indexOf('entityUtils') !== -1) return 'lib/entityUtils';
    if (clean.indexOf('util') !== -1) return 'lib/util';
    if (clean.indexOf('game-logic') !== -1) return 'game-logic';
    if (clean.indexOf('massFood') !== -1) return 'map/massFood';
    if (clean.indexOf('food') !== -1) return 'map/food';
    if (clean.indexOf('virus') !== -1) return 'map/virus';
    if (clean.indexOf('player') !== -1) return 'map/player';
    if (clean.indexOf('map') !== -1) return 'map/map';
    if (clean.indexOf('render') !== -1) return 'render';
    return clean;
  }

  function browserRequire(id) {
    var resolved = resolveId(id);
    if (cache[resolved]) return cache[resolved].exports;
    if (!factories[resolved]) {
      throw new Error('Missing Agar.io module: ' + resolved + ' (from ' + id + ')');
    }
    var mod = { exports: {} };
    cache[resolved] = mod;
    factories[resolved](mod.exports, browserRequire, mod);
    return mod.exports;
  }

  window.__miloDefine = function (id, fn) {
    factories[id] = fn;
  };
  window.__miloRequire = browserRequire;

  var uuidCounter = 0;
  window.__miloDefine('uuid', function (_exports, _require, module) {
    module.exports = {
      v4: function () {
        uuidCounter += 1;
        return 'id_' + uuidCounter + '_' + Math.floor(Math.random() * 1e6);
      },
    };
  });

  window.__miloDefine('config', function (_exports, _require, module) {
    module.exports = {
      foodMass: 1.5,
      fireFood: 16,
      limitSplit: 16,
      defaultPlayerMass: 18,
      virus: {
        fill: '#33ff33',
        stroke: '#19D119',
        strokeWidth: 12,
        defaultMass: { from: 100, to: 150 },
        splitMass: 180,
        uniformDisposition: false,
      },
      gameWidth: 3600,
      gameHeight: 3600,
      gameMass: 14000,
      maxFood: 450,
      maxVirus: 14,
      slowBase: 4.5,
      foodUniformDisposition: false,
      massLossRate: 0.4,
      minMassLoss: 55,
    };
  });

  window.__miloDefine('sat', function (_exports, _require, module) {
    function Vector(x, y) {
      this.x = x || 0;
      this.y = y || 0;
    }
    Vector.prototype.len = function () {
      return Math.hypot(this.x, this.y);
    };
    Vector.prototype.normalize = function () {
      var d = this.len();
      if (d > 0) {
        this.x /= d;
        this.y /= d;
      } else {
        this.x = 1;
        this.y = 0;
      }
      return this;
    };
    Vector.prototype.scale = function (sx, sy) {
      this.x *= sx;
      this.y *= sy !== undefined ? sy : sx;
      return this;
    };

    function Circle(pos, r) {
      this.pos = pos;
      this.r = r;
    }

    function Response() {
      this.aInB = false;
      this.bInA = false;
      this.overlap = 0;
    }

    function testCircleCircle(a, b, response) {
      var dx = b.pos.x - a.pos.x;
      var dy = b.pos.y - a.pos.y;
      var dist = Math.hypot(dx, dy);
      var totalR = a.r + b.r;
      if (dist > totalR) return false;
      if (response) {
        response.overlap = totalR - dist;
        // Authentic Agar.io absorb rule: cell must be ~12% wider in radius and overlap deep enough
        response.bInA = a.r > b.r * 1.1 && dist <= Math.max(a.r * 0.72, a.r - b.r * 0.25);
        response.aInB = b.r > a.r * 1.1 && dist <= Math.max(b.r * 0.72, b.r - a.r * 0.25);
      }
      return true;
    }

    function pointInCircle(p, c) {
      var dx = p.x - c.pos.x;
      var dy = p.y - c.pos.y;
      return dx * dx + dy * dy <= c.r * c.r;
    }

    module.exports = {
      Vector: Vector,
      Circle: Circle,
      Response: Response,
      testCircleCircle: testCircleCircle,
      pointInCircle: pointInCircle,
    };
  });
})();
