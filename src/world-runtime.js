// Movement and navigation are bound to a chapter, never to a mutable global map.
export function createWorldRuntime({WORLD,TILES,FLOOR,VIEW={width:960,height:600}}){
function tileAt(x, y) { return Math.floor(y / WORLD.tile) * WORLD.cols + Math.floor(x / WORLD.tile); }
function floorAt(col, row) { return col >= 0 && col < WORLD.cols && row >= 0 && row < WORLD.rows && TILES[row * WORLD.cols + col] === 1; }
function canOccupy(x, y, radius = 12) {
  const t = WORLD.tile;
  if (!Number.isFinite(x + y + radius) || radius < 0 || x - radius < 0 || y - radius < 0 || x + radius >= WORLD.width || y + radius >= WORLD.height) return false;
  for (let row = Math.floor((y - radius) / t); row <= Math.floor((y + radius) / t); row++) for (let col = Math.floor((x - radius) / t); col <= Math.floor((x + radius) / t); col++) {
    if (floorAt(col, row)) continue;
    const qx = Math.max(col * t, Math.min(x, (col + 1) * t)), qy = Math.max(row * t, Math.min(y, (row + 1) * t));
    if ((x - qx) ** 2 + (y - qy) ** 2 <= radius ** 2) return false;
  }
  return true;
}
function moveActor(actor, dx, dy, radius = 12) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 8));
  for (let i = 0; i < steps; i++) {
    if (canOccupy(actor.x + dx / steps, actor.y, radius)) actor.x += dx / steps;
    if (canOccupy(actor.x, actor.y + dy / steps, radius)) actor.y += dy / steps;
  }
}
function clearPath(a, b, radius = 3) {
  const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 18));
  for (let i = 0; i <= steps; i++) if (!canOccupy(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps, radius)) return false;
  return true;
}
function createFlow(target) {
  const distances = new Int16Array(TILES.length).fill(-1), queue = new Int32Array(TILES.length);
  const start = tileAt(target.x, target.y); if (!TILES[start]) return distances;
  distances[start] = 0; queue[0] = start; let head = 0, tail = 1;
  while (head < tail) {
    const index = queue[head++], col = index % WORLD.cols, row = Math.floor(index / WORLD.cols);
    for (const [dc, dr] of [[0,-1],[1,0],[0,1],[-1,0]]) {
      const nc = col + dc, nr = row + dr, next = nr * WORLD.cols + nc;
      if (floorAt(nc, nr) && distances[next] < 0) { distances[next] = distances[index] + 1; queue[tail++] = next; }
    }
  }
  return distances;
}
function flowTarget(actor, player, flow) {
  if (Math.hypot(actor.x - player.x, actor.y - player.y) < 220 && clearPath(actor, player, Math.min(actor.radius, 14))) return player;
  const col = Math.floor(actor.x / WORLD.tile), row = Math.floor(actor.y / WORLD.tile);
  let best = flow[row * WORLD.cols + col], target = { x: col * 40 + 20, y: row * 40 + 20 };
  for (const [dc, dr] of [[0,-1],[1,0],[0,1],[-1,0]]) {
    const next = (row + dr) * WORLD.cols + col + dc;
    if (floorAt(col + dc, row + dr) && flow[next] >= 0 && (best < 0 || flow[next] < best)) { best = flow[next]; target = { x: (col + dc) * 40 + 20, y: (row + dr) * 40 + 20 }; }
  }
  return target;
}
function spawnPosition(player, rng, radius = 12, preferred = null) {
  for (let i = 0; i < 48; i++) {
    const angle = preferred != null && i < 24 ? preferred + (rng()-.5)*Math.PI*.65 : rng() * Math.PI * 2 + i * .37, d = 420 + rng() * 200;
    const x = player.x + Math.cos(angle) * d, y = player.y + Math.sin(angle) * d;
    if (canOccupy(x, y, radius)) return { x, y };
  }
  const candidates = FLOOR.filter(p => { const d = Math.hypot(p.x - player.x, p.y - player.y); return d > 300 && d < 1000 && canOccupy(p.x, p.y, radius); });
  return candidates[Math.floor(rng() * candidates.length)] || FLOOR.find(p => canOccupy(p.x, p.y, radius));
}
function cameraTarget(player) {
  return { x: Math.max(0, Math.min(WORLD.width - VIEW.width, player.x - VIEW.width / 2)), y: Math.max(0, Math.min(WORLD.height - VIEW.height, player.y - VIEW.height / 2)) };
}
function followCamera(camera, player, dt, snap = false) {
  const target = cameraTarget(player), blend = snap ? 1 : 1 - Math.exp(-11 * dt);
  camera.x += (target.x - camera.x) * blend; camera.y += (target.y - camera.y) * blend;
  return camera;
}

return {WORLD,TILES,FLOOR,tileAt,floorAt,canOccupy,moveActor,clearPath,createFlow,flowTarget,spawnPosition,cameraTarget,followCamera};
}
