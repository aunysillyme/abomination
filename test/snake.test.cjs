const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const engine = html.slice(html.indexOf('var SN=null;'), html.indexOf('document.addEventListener("keydown"', html.indexOf('function turn(x,y)')));

function game() {
  const noop = () => {};
  const ctx = { clearRect: noop, beginPath: noop, arc: noop, fill: noop, stroke: noop, fillText: noop, fillRect: noop };
  const canvas = { width: 340, height: 340, getContext: () => ctx };
  const sandbox = {
    $: id => id === 'snakeCv' ? canvas : {},
    scores: [],
    setInterval(step) { sandbox.step = step; return 1; },
    clearInterval() { sandbox.stopped = true; },
    submitScore(game, score) { sandbox.scores.push([game, score]); },
  };
  vm.runInNewContext(engine + '\nstartSnake(); turn(1,0);', sandbox);
  return sandbox;
}

test('eating the last free square completes the board and submits once', () => {
  const g = game();
  const cells = [];
  for (let y=0; y<17; y++) {
    for (let x=0; x<17; x++) cells.push({x: y%2 ? x : 16-x, y});
  }
  g.SN.f = cells.shift();
  g.SN.g = cells;
  g.SN.s = 287;
  // A non-terminating search for another food cell must fail the test promptly.
  vm.runInNewContext('step(); step();', g, { timeout: 200 });
  assert.equal(g.stopped, true);
  assert.equal(g.SN.dead, true);
  assert.deepEqual(g.scores, [['snake', 288]]);
});

test('moving into the vacating tail is legal', () => {
  const g = game();
  g.SN.g = [{x:1,y:1},{x:1,y:2},{x:2,y:2},{x:2,y:1}];
  g.SN.f = {x:4,y:4};
  g.step();
  assert.equal(g.SN.dead, false);
  assert.equal(g.SN.g[0].x, 2);
  assert.equal(g.SN.g.length, 4);
});

test('a collision with a non-tail segment still ends play', () => {
  const g = game();
  g.SN.g = [{x:1,y:1},{x:1,y:2},{x:2,y:2},{x:2,y:1},{x:3,y:1}];
  g.SN.f = {x:4,y:4};
  g.step();
  assert.equal(g.SN.dead, true);
});

test('eating before the last square grows the snake and places food on a free cell', () => {
  const g = game();
  g.SN.f = {x:9,y:8};
  g.step();
  assert.equal(g.SN.s, 1);
  assert.equal(g.SN.g.length, 2);
  assert.equal(g.SN.g.some(q => q.x === g.SN.f.x && q.y === g.SN.f.y), false);
});
