import {allTerritories} from './contenus.mjs';

const ink = '#ff7518';
const blue = '#98a9cc';
const pale = '#d6e0f6';
const mint = '#a4e1d3';
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const lerp = (a, b, t) => a + (b - a) * t;
const fade = (low, high, value) => {
  const x = clamp((value - low) / (high - low));
  return x * x * (3 - 2 * x);
};

function landscape(graph) {
  const active = graph.route[1];
  const ordered = allTerritories.map(item => item.id).filter(id => id !== active);
  const lanes = [0, -57, 57, -118, 118, -182, 182, -248, 248];
  const layer = Object.fromEntries([active, ...ordered].map((id, i) => [id, lanes[i]]));
  const result = {};
  for (const n of graph.nodes) {
    const parent = result[n.parent];
    if (n.kind === 'brief') result[n.id] = {x: -400, y: 0};
    if (n.kind === 'territory') result[n.id] = {x: -255, y: layer[n.id]};
    if (n.kind === 'work') result[n.id] = {x: -83, y: parent.y};
    if (n.kind === 'assessment') result[n.id] = {x: -83, y: parent.y - 27};
    if (n.kind === 'concept') {
      const siblings = graph.nodes.filter(item => item.parent === n.parent && item.kind === 'concept');
      const chosen = siblings.find(item => graph.route.includes(item.id));
      const others = siblings.filter(item => item !== chosen);
      const offsets = [-54, 54, -91, 91, -126];
      result[n.id] = {x: n.counter ? 175 : 84, y: parent.y + (chosen === n ? 0 : offsets[others.indexOf(n)] ?? 100)};
    }
    if (n.kind === 'argument') result[n.id] = {x: 251, y: parent.y};
    if (n.kind === 'reco') result[n.id] = {x: 400, y: parent.y};
  }
  return result;
}

function atmosphere(graph, positions) {
  let seed = 28329;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const lines = [];
  function expand(root, angle, depth, width) {
    if (depth > 4) return;
    const spread = depth === 0 ? 6 : depth === 1 ? 4 : depth === 2 ? 3 : 2;
    for (let i = 0; i < spread; i++) {
      const d = angle + (i / (spread - 1) - .5) * width + (random() - .5) * .32;
      const length = (150 - depth * 20) * (.55 + random() * .85);
      let end = {x: root.x + Math.cos(d) * length, y: root.y + Math.sin(d) * length};
      if (Math.abs(end.y) < 48 && end.x > -445 && end.x < 455) end = {...end, y: (d < 0 ? -1 : 1) * (65 + random() * 40)};
      lines.push({root, end, depth, dot: random() > .31});
      if (random() > .12 + depth * .10) expand(end, d, depth + 1, 1.1 + random() * .52);
    }
  }
  graph.nodes.filter(n => n.kind === 'territory').forEach((n, i) => {
    const p = positions[n.id];
    const y = Math.sign(p.y || -1);
    expand(p, y * (.34 + i % 3 * .19), 0, 1.6);
  });
  [
    [{x: -394, y: 0}, Math.PI], [{x: -165, y: -225}, -1.5], [{x: 85, y: 240}, 1.2],
    [{x: 260, y: -180}, -.75], [{x: 400, y: 0}, .04], [{x: 260, y: 190}, .73]
  ].forEach(([p, a]) => expand(p, a, 0, 1.85));
  return lines;
}

export function mountMap(canvas, graph, callbacks, animate = true) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    callbacks.finish?.();
    return {skip() {}, destroy() {}};
  }
  const positions = landscape(graph);
  const background = atmosphere(graph, positions);
  const finishTarget = positions[graph.route.at(-1)] ?? {x: 400, y: 0};
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 6600;
  let progress = animate && !media.matches ? 0 : 1;
  let frame = 0;
  let startTime;
  let done = false;
  let size = {width: 1, height: 1, ratio: 1};

  function resize() {
    const {width, height} = canvas.getBoundingClientRect();
    const ratio = Math.min(1.75, devicePixelRatio || 1);
    const pixelsWide = Math.max(1, Math.round(width * ratio));
    const pixelsTall = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== pixelsWide || canvas.height !== pixelsTall) {
      canvas.width = pixelsWide;
      canvas.height = pixelsTall;
    }
    size = {width, height, ratio};
    draw(progress);
  }

  function draw(p) {
    const {width, height, ratio} = size;
    const fullScale = Math.min(width / (width > 650 ? 1350 : 965), height / 680);
    const camera = fade(.07, .58, p);
    const field = fade(.42, 1, p);
    const scale = lerp(3.9, lerp(fullScale * 1.39, fullScale, field), camera);
    const x = lerp(finishTarget.x, lerp(-35, 18, field), camera);
    const y = lerp(finishTarget.y, 0, camera);
    const toScreen = pos => ({x: (pos.x - x) * scale + width / 2, y: (pos.y - y) * scale + height / 2});
    const route = new Set(graph.route);
    const measure = width > 650;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = '#b1c2ed';
    ctx.globalAlpha = .12;
    ctx.lineWidth = .55;
    ctx.beginPath();
    const origin = toScreen({x: 0, y: 0});
    const grid = Math.max(26, 54 * scale);
    for (let lx = origin.x % grid; lx < width; lx += grid) {
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, height);
    }
    for (let ly = origin.y % grid; ly < height; ly += grid) {
      ctx.moveTo(0, ly);
      ctx.lineTo(width, ly);
    }
    ctx.stroke();

    if (field > 0) {
      ctx.lineWidth = .65;
      ctx.strokeStyle = blue;
      ctx.fillStyle = pale;
      for (const line of background) {
        const vis = fade(line.depth * .09, .76 + line.depth * .055, field);
        if (!vis) continue;
        const a = toScreen(line.root);
        const b = toScreen(line.end);
        if (Math.max(a.x, b.x) < 0 || Math.min(a.x, b.x) > width || Math.max(a.y, b.y) < 0 || Math.min(a.y, b.y) > height) continue;
        ctx.globalAlpha = vis * (.28 - line.depth * .031);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(lerp(a.x, b.x, .62), b.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        if (line.dot) {
          ctx.globalAlpha = vis * (.43 - line.depth * .057);
          ctx.fillRect(b.x - .7, b.y - .7, line.depth < 2 ? 2 : 1.3, line.depth < 2 ? 2 : 1.3);
        }
      }
    }

    const order = [...graph.nodes].sort((a, b) => Number(route.has(a.id)) - Number(route.has(b.id)));
    for (const n of order) {
      const to = toScreen(positions[n.id]);
      const onRoute = route.has(n.id);
      const alpha = n.counter ? 1 : n.status === 'explored' ? onRoute ? 1 : fade(.17, .51, p) : n.status === 'formulated' ? fade(.25, .65, p) * .82 : fade(.53, .93, p) * .47;
      if (!alpha) continue;
      const color = n.counter ? mint : n.status === 'explored' ? ink : blue;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = onRoute ? 2 : n.counter ? 1.45 : 1;
      if (n.parent) {
        const from = toScreen(positions[n.parent]);
        const x1 = lerp(from.x, to.x, .45);
        const x2 = lerp(from.x, to.x, .67);
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(x1, from.y);
        ctx.lineTo(x2, to.y);
        ctx.lineTo(to.x, to.y);
        if (n.status === 'unseen' || n.counter) ctx.setLineDash([3, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const radius = onRoute ? 3.8 : n.counter || n.status === 'explored' ? 3.05 : 2.45;
      ctx.fillRect(to.x - radius, to.y - radius, 2 * radius, 2 * radius);
      if (onRoute) {
        ctx.globalAlpha *= .48;
        ctx.strokeRect(to.x - 7, to.y - 7, 14, 14);
      }

      const isPrimary = onRoute && (n.kind !== 'concept' || measure);
      const isSecondary = measure && (n.kind === 'territory' || n.kind === 'assessment' || n.counter || (n.tag && n.tag !== 'Concept' && n.status === 'explored'));
      const showLabel = isPrimary || isSecondary;
      if (!showLabel || p < .33 && n.id !== graph.route.at(-1)) continue;
      
      const fontSize = measure ? (isPrimary ? 11 : 10) : 9;
      ctx.font = '500 ' + fontSize + 'px "IBM Plex Mono", monospace';
      const text = n.kind === 'concept' && onRoute ? 'Concept retenu' : isSecondary && !n.counter && n.tag ? n.tag : n.label;
      const tw = ctx.measureText(text).width;
      const nx = Math.max(4, Math.min(to.x - tw / 2, width - tw - 4));
      const ny = to.y + (n.kind === 'territory' || !measure && n.kind === 'argument' ? -13 : 20);
      ctx.globalAlpha = alpha * .92;
      ctx.fillStyle = '#151d42';
      ctx.fillRect(nx - 3, ny - fontSize + 1, tw + 6, fontSize + 4);
      ctx.fillStyle = onRoute ? '#ff9b60' : n.counter ? mint : pale;
      ctx.fillText(text, nx, ny);
    }
    ctx.globalAlpha = 1;
  }

  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(frame);
    progress = 1;
    draw(progress);
    callbacks.progress?.(1);
    callbacks.finish?.();
  }

  function tick(now) {
    startTime ??= now;
    progress = clamp((now - startTime) / duration);
    draw(progress);
    callbacks.progress?.(progress);
    if (progress === 1) finish();
    else frame = requestAnimationFrame(tick);
  }

  const observer = new ResizeObserver(resize);
  const reduce = event => {
    if (event.matches) finish();
  };
  observer.observe(canvas);
  media.addEventListener('change', reduce);
  resize();
  if (progress === 1) finish();
  else frame = requestAnimationFrame(tick);
  return {skip: finish, destroy() {
    cancelAnimationFrame(frame);
    observer.disconnect();
    media.removeEventListener('change', reduce);
  }};
}
