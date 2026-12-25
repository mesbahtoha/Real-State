import * as THREE from 'three';
import { addDaylight, BoxBatch, createStage } from './stage';

export type Zone = 'residential' | 'commercial' | 'luxury' | 'land';
export const ZONES: Zone[] = ['residential', 'commercial', 'luxury', 'land'];

export interface Neighborhood {
  setActive: (zone: Zone | null) => void;
  dispose: () => void;
}

interface Options {
  reducedMotion: boolean;
  onHover: (zone: Zone | null) => void;
  onSelect: (zone: Zone) => void;
  /** Screen position of each zone's label, in CSS pixels, after every drawn frame. */
  onLayout: (positions: Record<Zone, { x: number; y: number }>) => void;
}

const PALE = new THREE.Color('#e3ece8');
const GLOW = new THREE.Color('#f8bd1c');
const FLOOR = 0.46;

const ANCHORS: Record<Zone, THREE.Vector3> = {
  residential: new THREE.Vector3(-5.2, 7, -5.2),
  commercial: new THREE.Vector3(5.2, 8.1, -4.6),
  luxury: new THREE.Vector3(-5.8, 2.9, 5.6),
  land: new THREE.Vector3(4.3, 1.3, 5),
};

/** Repeatable pseudo-random numbers, so the scene is identical on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function createNeighborhood(canvas: HTMLCanvasElement, opts: Options): Neighborhood {
  const stage = createStage(canvas, {
    target: new THREE.Vector3(0, 1.6, 0),
    fit: { width: 27, height: 22 },
    azimuth: Math.PI / 4,
    elevation: 0.58,
    swing: 0.6,
    reducedMotion: opts.reducedMotion,
    ambient: true,
  });
  const { scene } = stage;
  addDaylight(scene, 15);

  // ---- materials: each zone owns its own, so it can be lit or faded as a whole ----
  type Tinted = { mat: THREE.MeshLambertMaterial; base: THREE.Color; zone: Zone | null; window: boolean };
  const tinted: Tinted[] = [];
  const paint = (color: string, zone: Zone | null = null, window = false) => {
    const mat = new THREE.MeshLambertMaterial({ color });
    tinted.push({ mat, base: new THREE.Color(color), zone, window });
    return mat;
  };

  // ---- ground ----
  const flat = (w: number, d: number, x: number, z: number, y: number, color: string) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), new THREE.MeshLambertMaterial({ color }));
    m.position.set(x, y, z);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  const base = new THREE.Mesh(new THREE.BoxGeometry(19, 0.7, 19), new THREE.MeshLambertMaterial({ color: '#b9d6c5' }));
  base.position.y = -0.38;
  base.receiveShadow = true;
  scene.add(base);
  flat(19, 1.7, 0, 1.3, 0, '#8fa5a2');
  flat(1.7, 19, -0.9, 0, 0.004, '#8fa5a2');
  const dashes = new BoxBatch();
  for (let i = -9; i <= 9; i += 1.2) {
    if (Math.abs(i + 0.9) > 1.1) dashes.add(i, 0.035, 1.3, 0.5, 0.01, 0.07);
    if (Math.abs(i - 1.3) > 1.1) dashes.add(-0.9, 0.04, i, 0.07, 0.01, 0.5);
  }
  scene.add(dashes.build(new THREE.MeshLambertMaterial({ color: '#f3f7f5' }), false));

  // The lake bites into the front corner of the block.
  const shore = new THREE.Shape();
  shore.moveTo(9.52, 9.52);
  shore.lineTo(9.52, 3.7);
  shore.bezierCurveTo(8.2, 4.3, 8.4, 6.2, 7, 7);
  shore.bezierCurveTo(5.4, 7.9, 3.4, 7.5, 2.4, 9.52);
  shore.closePath();
  const lake = new THREE.Mesh(new THREE.ShapeGeometry(shore, 24), new THREE.MeshLambertMaterial({ color: '#4fa79b', side: THREE.DoubleSide }));
  lake.rotation.x = Math.PI / 2;
  lake.position.y = 0.02;
  lake.receiveShadow = true;
  scene.add(lake);

  // ---- buildings ----
  const risers: Array<{ group: THREE.Group; delay: number }> = [];
  const hits: THREE.Mesh[] = [];
  const random = seeded(71);

  const place = (zone: Zone, x: number, z: number, delay: number, w: number, h: number, d: number) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);
    risers.push({ group, delay });
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(x, h / 2, z);
    hit.userData.zone = zone;
    scene.add(hit);
    hits.push(hit);
    return group;
  };

  const trim = paint('#ffffff', 'residential');
  const flatWindows = paint('#5d8580', 'residential', true);
  const roofGreen = paint('#5f9e6e', 'residential');
  const tank = paint('#1d2b2b', 'residential');

  // Apartment block: floor slabs, south and east balconies, roof garden, black water tank.
  const flats = (x: number, z: number, floors: number, w: number, d: number, wall: string, delay: number) => {
    const g = place('residential', x, z, delay, w, floors * FLOOR + 0.5, d);
    const walls = new BoxBatch();
    const slabs = new BoxBatch();
    const glass = new BoxBatch();
    for (let f = 0; f < floors; f++) {
      const y = f * FLOOR;
      walls.add(0, y, 0, w, FLOOR, d);
      // Ends just above the wall below, so the roof is one clean surface.
      slabs.add(0, y + FLOOR - 0.05, 0, w + 0.1, 0.06, d + 0.1);
      if (f === 0) continue;
      const bays = Math.round(w / 0.75);
      for (let b = 0; b < bays; b++) {
        const bx = -w / 2 + (w / bays) * (b + 0.5);
        glass.add(bx, y + 0.08, d / 2, 0.36, 0.27, 0.04);
        if ((b + f) % 3 !== 0) {
          slabs.add(bx, y - 0.03, d / 2 + 0.16, 0.6, 0.05, 0.32);
          slabs.add(bx, y + 0.02, d / 2 + 0.3, 0.6, 0.12, 0.03);
        }
      }
      const sides = Math.round(d / 0.85);
      for (let b = 0; b < sides; b++) glass.add(w / 2, y + 0.08, -d / 2 + (d / sides) * (b + 0.5), 0.04, 0.27, 0.36);
    }
    const top = floors * FLOOR;
    slabs.add(0, top, d / 2, w + 0.1, 0.16, 0.05).add(0, top, -d / 2, w + 0.1, 0.16, 0.05);
    slabs.add(w / 2, top, 0, 0.05, 0.16, d + 0.1).add(-w / 2, top, 0, 0.05, 0.16, d + 0.1);
    walls.add(-w * 0.2, top, -d * 0.2, w * 0.32, 0.42, d * 0.34);
    g.add(walls.build(paint(wall, 'residential')), slabs.build(trim), glass.build(flatWindows, false));
    g.add(new BoxBatch().add(w * 0.24, top, d * 0.18, w * 0.34, 0.12, d * 0.36).build(roofGreen));
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 14), tank);
    t.position.set(-w * 0.2, top + 0.6, -d * 0.2);
    t.castShadow = true;
    g.add(t);
  };
  flats(-7.2, -7.1, 9, 2.6, 2.4, '#f2d9a8', 120);
  flats(-3.6, -7.3, 11, 2.3, 2.2, '#dfe9e6', 240);
  flats(-7.4, -3.6, 7, 2.3, 2.5, '#e9b9a4', 360);
  flats(-3.8, -3.4, 8, 2.6, 2.3, '#bfd8cf', 480);

  // Offices: glass towers and a row of shops with awnings on the main road.
  const steel = paint('#dbe7ea', 'commercial');
  const curtain = paint('#3f7f8f', 'commercial', true);
  const office = (x: number, z: number, floors: number, w: number, d: number, delay: number) => {
    const g = place('commercial', x, z, delay, w, floors * FLOOR + 0.4, d);
    const frame = new BoxBatch();
    const glass = new BoxBatch();
    for (let f = 0; f < floors; f++) {
      glass.add(0, f * FLOOR, 0, w - 0.1, FLOOR - 0.07, d - 0.1);
      frame.add(0, (f + 1) * FLOOR - 0.07, 0, w, 0.07, d);
    }
    const h = floors * FLOOR;
    for (let i = 0; i <= 4; i++) {
      frame.add(-w / 2 + (w / 4) * i, 0, d / 2 - 0.03, 0.06, h, 0.07);
      frame.add(w / 2 - 0.03, 0, -d / 2 + (d / 4) * i, 0.07, h, 0.06);
    }
    frame.add(0, h, 0, w * 0.45, 0.32, d * 0.45);
    g.add(frame.build(steel), glass.build(curtain));
  };
  office(2.6, -6.6, 14, 2.5, 2.5, 300);
  office(6.6, -7, 10, 3, 2.3, 420);
  office(7.4, -3.2, 7, 2.1, 2.6, 540);
  const awnings = ['#e2622f', '#f8bd1c', '#6d4e97', '#17695e'].map((c) => paint(c, 'commercial'));
  const shopWall = paint('#f4efe2', 'commercial');
  for (let i = 0; i < 4; i++) {
    const g = place('commercial', 1.35 + i * 1.18, -1.1, 600 + i * 60, 1.1, 1, 1.5);
    g.add(new BoxBatch().add(0, 0, 0, 1.1, 0.9, 1.5).build(shopWall));
    g.add(new BoxBatch().add(0, 0.12, 0.76, 0.8, 0.42, 0.03).build(curtain, false));
    g.add(new BoxBatch().add(0, 0.6, 0.95, 1.06, 0.07, 0.42).build(awnings[i]));
  }

  // Garden houses: two low volumes under tiled roofs, a lawn and a pool.
  const villaWall = paint('#fbf6ea', 'luxury');
  const villaGlass = paint('#5d8580', 'luxury', true);
  const tiles = paint('#b5533a', 'luxury');
  const lawn = paint('#8cc39a', 'luxury');
  const water = paint('#6fc7d1', 'luxury');
  const hedge = paint('#3f8257', 'luxury');
  const roof = (w: number, d: number, x: number, y: number, z: number) => {
    const geo = new THREE.ConeGeometry(Math.SQRT1_2, 0.62, 4);
    geo.rotateY(Math.PI / 4);
    geo.scale(w, 1, d);
    const m = new THREE.Mesh(geo, tiles);
    m.position.set(x, y + 0.31, z);
    m.castShadow = true;
    return m;
  };
  const villa = (x: number, z: number, delay: number, pool: boolean) => {
    const g = place('luxury', x, z, delay, 3.2, 1.8, 3.2);
    g.add(new BoxBatch().add(0, 0.02, 0, 3.3, 0.05, 3.2).build(lawn));
    g.add(new BoxBatch().add(-0.5, 0, -0.6, 1.8, 1.05, 1.5).add(0.75, 0, -0.75, 0.9, 0.6, 1.1).build(villaWall));
    g.add(
      new BoxBatch().add(-0.9, 0.16, 0.16, 0.4, 0.3, 0.03).add(-0.15, 0.16, 0.16, 0.5, 0.3, 0.03).add(-0.9, 0.64, 0.16, 0.4, 0.26, 0.03)
        .add(-0.15, 0.64, 0.16, 0.5, 0.26, 0.03).add(0.41, 0.66, -0.6, 0.03, 0.24, 0.6).add(1.21, 0.14, -0.75, 0.03, 0.28, 0.6).build(villaGlass, false)
    );
    g.add(roof(2.15, 1.85, -0.5, 1.05, -0.6), roof(1.2, 1.4, 0.8, 0.6, -0.75));
    if (pool) g.add(new BoxBatch().add(0.45, 0.06, 0.95, 1.7, 0.04, 0.75).build(water, false));
    g.add(new BoxBatch().add(0, 0.05, 1.58, 3.3, 0.24, 0.1).add(-1.62, 0.05, 0, 0.1, 0.24, 3.2).add(0, 0.05, -1.58, 3.3, 0.24, 0.1).build(hedge));
  };
  villa(-7.4, 4.4, 500, true);
  villa(-3.7, 4.4, 580, false);
  villa(-7.4, 7.8, 660, false);
  villa(-3.7, 7.8, 740, true);

  // Open plots: brick boundary, corner posts and the surveyor's marker.
  const soil = paint('#d9c79a', 'land');
  const brick = paint('#c0694a', 'land');
  const marker = paint('#fdfdfb', 'land', true);
  const plot = (x: number, z: number, w: number, d: number, delay: number) => {
    const g = place('land', x, z, delay, w, 0.5, d);
    g.add(new BoxBatch().add(0, 0.02, 0, w, 0.05, d).build(soil));
    const wall = new BoxBatch().add(0, 0, -d / 2, w, 0.26, 0.08).add(-w / 2, 0, 0, 0.08, 0.26, d).add(w / 2, 0, 0, 0.08, 0.26, d);
    wall.add(-w * 0.33, 0, d / 2, w * 0.34, 0.26, 0.08).add(w * 0.33, 0, d / 2, w * 0.34, 0.26, 0.08);
    g.add(wall.build(brick));
    g.add(new BoxBatch().add(0, 0, 0, 0.05, 0.8, 0.05).add(0, 0.5, 0.03, 0.72, 0.36, 0.05).build(marker));
  };
  plot(2, 3.9, 2.9, 2.6, 620);
  plot(5.3, 3.9, 2.9, 2.6, 700);
  plot(1.6, 6.5, 2.1, 1.9, 780);

  // ---- street trees: krishnachura (flame), jarul (purple), shonalu (yellow) and plain green ----
  const crowns = ['#d9472b', '#8a66b8', '#f0b91d', '#3f8f5e', '#4c9d6b'];
  const spots: Array<[number, number, number]> = [
    [-9, 0, 0], [-6.6, 0, 3], [-4.6, 0, 1], [-2.4, 0, 4], [0.7, 0.1, 3], [3.4, 0.1, 0], [5.9, 0.1, 4], [8.6, 0.1, 1],
    [-9, 2.5, 4], [-6.4, 2.5, 2], [-2.3, 2.6, 0], [0.5, 2.5, 1], [3.7, 2.5, 3], [7.4, 2.5, 0], [-2.1, -8.8, 3], [0.4, -8.8, 1],
    [-2.1, -5.5, 4], [0.5, -4.2, 2], [4.6, -4.2, 3], [4.6, -8.8, 4], [-9, -1.6, 1], [-2.1, 6.1, 1], [0.1, 5.2, 3], [0.1, 8.6, 0], [3.6, 6.6, 1], [8.9, -5.4, 4],
  ];
  const trunk = new BoxBatch();
  const treeGroup = new THREE.Group();
  crowns.forEach((color, c) => {
    const mine = spots.filter((s) => s[2] === c);
    const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 1), paint(color), mine.length * 3);
    const m = new THREE.Matrix4();
    let i = 0;
    for (const [x, z] of mine) {
      const size = 0.75 + random() * 0.4;
      trunk.add(x, 0, z, 0.08, 0.6 * size + 0.1, 0.08);
      for (const [dx, dy, dz, s] of [[0, 0.95, 0, 1], [0.28, 0.78, 0.12, 0.72], [-0.24, 0.8, -0.14, 0.7]]) {
        m.makeScale(s * size, s * size * 0.82, s * size).setPosition(x + dx * size, dy * size, z + dz * size);
        mesh.setMatrixAt(i++, m);
      }
    }
    mesh.castShadow = true;
    treeGroup.add(mesh);
  });
  treeGroup.add(trunk.build(paint('#7a6350')));
  scene.add(treeGroup);
  risers.push({ group: treeGroup, delay: 700 });

  // ---- ambient life: one country boat, one cycle rickshaw ----
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#6b4630', side: THREE.DoubleSide }));
  hull.scale.set(1.5, 0.45, 0.5);
  hull.position.y = 0.24;
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 12, 1, true, 0, Math.PI), new THREE.MeshLambertMaterial({ color: '#e0b65c', side: THREE.DoubleSide }));
  canopy.rotation.set(0, 0, Math.PI / 2);
  canopy.position.y = 0.24;
  boat.add(hull, canopy);
  scene.add(boat);

  const rickshaw = new THREE.Group();
  const part = (w: number, h: number, d: number, x: number, y: number, color: string) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
    m.position.set(x, y, 0);
    rickshaw.add(m);
  };
  part(0.34, 0.16, 0.32, -0.16, 0.24, '#c93a1e');
  part(0.2, 0.26, 0.34, -0.26, 0.42, '#17695e');
  part(0.34, 0.05, 0.05, 0.14, 0.24, '#f8bd1c');
  part(0.1, 0.3, 0.12, 0.12, 0.38, '#12302e');
  for (const [x, z] of [[-0.16, 0.18], [-0.16, -0.18], [0.32, 0]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 14), new THREE.MeshLambertMaterial({ color: '#1d2b2b' }));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.15, z);
    rickshaw.add(wheel);
  }
  scene.add(rickshaw);

  // ---- behaviour ----
  let active: Zone | null = null;
  let started = 0;
  let settled = false;
  const goal = new THREE.Color();
  const positions = {} as Record<Zone, { x: number; y: number }>;
  const RISE = 900;

  stage.onFrame((now) => {
    if (!started) started = now;
    const elapsed = opts.reducedMotion ? Infinity : now - started;

    if (!settled) {
      let done = true;
      for (const { group, delay } of risers) {
        const t = Math.min(1, Math.max(0, (elapsed - delay) / RISE));
        group.scale.y = Math.max(0.001, 1 - Math.pow(1 - t, 4));
        if (t < 1) done = false;
      }
      if (done) {
        settled = true;
        // Nothing that casts a shadow moves again, so the shadow map can be kept.
        stage.renderer.shadowMap.autoUpdate = false;
        stage.renderer.shadowMap.needsUpdate = true;
      }
    }

    let fading = false;
    for (const t of tinted) {
      if (active && t.zone !== active) goal.copy(t.base).lerp(PALE, t.zone ? 0.72 : 0.45);
      else goal.copy(active && t.window ? GLOW : t.base);
      if (opts.reducedMotion) t.mat.color.copy(goal);
      else t.mat.color.lerp(goal, 0.16);
      if (Math.abs(t.mat.color.r - goal.r) + Math.abs(t.mat.color.g - goal.g) + Math.abs(t.mat.color.b - goal.b) > 0.01) fading = true;
    }

    const s = opts.reducedMotion ? 0 : now / 1000;
    boat.position.set(7.4 + Math.sin(s * 0.16) * 0.9, 0.02 + Math.sin(s * 1.4) * 0.015, 8.1 - Math.sin(s * 0.16) * 0.5);
    boat.rotation.y = 0.5 + Math.sin(s * 0.16 + 1.4) * 0.12;
    rickshaw.position.set(-9.2 + ((s * 0.55 + 6) % 18.4), 0.03, 1.72);
    return !settled || fading;
  });
  stage.onLayout(() => {
    for (const z of ZONES) positions[z] = stage.project(ANCHORS[z]);
    opts.onLayout(positions);
  });

  // ---- pointer picking ----
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const zoneAt = (e: PointerEvent | MouseEvent): Zone | null => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, stage.camera);
    return (ray.intersectObjects(hits, false)[0]?.object.userData.zone as Zone) ?? null;
  };
  let hovered: Zone | null = null;
  const hover = (zone: Zone | null) => {
    if (zone === hovered) return;
    hovered = zone;
    canvas.style.cursor = zone ? 'pointer' : 'grab';
    opts.onHover(zone);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && !stage.isDragging()) hover(zoneAt(e));
  };
  const onLeave = () => hover(null);
  const onClick = (e: MouseEvent) => {
    if (stage.isDragging()) return;
    const zone = zoneAt(e);
    if (zone) opts.onSelect(zone);
  };
  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);

  return {
    setActive: (zone) => {
      active = zone;
      stage.invalidate();
    },
    dispose: () => {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      stage.dispose();
    },
  };
}
