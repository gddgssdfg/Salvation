import {createWorldRuntime} from './world-runtime.js';
// World-space geometry is shared by movement, pathfinding, drawing and both maps.
// The organ silhouettes are stylized game spaces, not anatomical models.
export const VIEW = { width: 960, height: 600 };
export const WORLD = { width: 3200, height: 2800, tile: 40, cols: 80, rows: 70 };
export const TIMING = { elites: [65, 145, 215], boss: 270, end: 390 };
export const SPAWN = { x: 1000, y: 1900 };
const leftLung = [[1320,620],[1150,520],[960,610],[790,820],[600,1170],[450,1570],[400,1980],[450,2260],[620,2400],[900,2450],[1200,2370],[1390,2180],[1460,1880],[1400,1600],[1350,1300],[1370,980]];
const rightLung = [[1880,620],[2050,520],[2280,640],[2470,910],[2670,1300],[2790,1720],[2820,2160],[2720,2370],[2490,2450],[2190,2430],[1930,2320],[1770,2100],[1750,1850],[1840,1670],[1880,1380],[1820,1050]];
const passages = [ [[1600,260],[1600,1180],105], [[1600,1060],[1220,1430],125], [[1600,1060],[2040,1430],125] ];
export const LANDMARKS = [
  { id: 'entrance', kind: 'entrance', name: '回息台', x: 1000, y: 1900, radius: 75 },
  { id: 'spring-west', kind: 'spring', name: '玉露泉', x: 690, y: 1530, radius: 65 },
  { id: 'trial-west', kind: 'trial', name: '清息秘境', x: 1120, y: 920, radius: 145, ward:{name:'清息',hint:'缩小肺魇震荡圈',radius:88} },
  { id: 'spring-east', kind: 'spring', name: '回元泉', x: 2320, y: 1240, radius: 65 },
  { id: 'trial-east', kind: 'trial', name: '守脉秘境', x: 2380, y: 2110, radius: 145, ward:{name:'守脉',hint:'延长肺魇震荡预警',warning:1.65} },
  { id: 'altar', kind: 'altar', name: '肺门祭坛', x: 1600, y: 1060, radius: 80 }
];
export const BRANCHES = [
  [[1600,280],[1600,1060],[1230,1420],[970,1730],[810,2150]],
  [[1230,1420],[1040,1150],[1060,790]], [[970,1730],[620,1850]], [[970,1730],[1220,2150]],
  [[1600,1060],[2000,1420],[2250,1760],[2420,2200]],
  [[2000,1420],[2190,1120],[2130,810]], [[2250,1760],[2620,1870]], [[2250,1760],[2010,2150]]
];
function inPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i], [xj, yj] = points[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function segmentDistance(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}
export const TILES = new Uint8Array(WORLD.cols * WORLD.rows);
export const FLOOR = [];
for (let row = 0; row < WORLD.rows; row++) for (let col = 0; col < WORLD.cols; col++) {
  const x = col * WORLD.tile + 20, y = row * WORLD.tile + 20;
  if (inPolygon(x, y, leftLung) || inPolygon(x, y, rightLung) || passages.some(([a, b, r]) => segmentDistance(x, y, a, b) <= r)) {
    const index = row * WORLD.cols + col; TILES[index] = 1; FLOOR.push({ x, y, index });
  }
}
export const {tileAt,floorAt,canOccupy,moveActor,clearPath,createFlow,flowTarget,spawnPosition,cameraTarget,followCamera}=createWorldRuntime({WORLD,TILES,FLOOR,VIEW});
export function regionName(player) {
  if (player.x > 1460 && player.x < 1740) return player.y < 900 ? '气管 · 通天径' : '肺门 · 两仪关';
  return player.x < 1600 ? (player.y < 1400 ? '左肺 · 清息上境' : '左肺 · 回息下境') : (player.y < 1500 ? '右肺 · 清明上境' : '右肺 · 守脉下境');
}
