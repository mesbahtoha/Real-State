import * as THREE from 'three';
import { addDaylight, BoxBatch, createStage } from './stage';

export interface BuildingInfo {
  floors: number;
  /** 0 is the ground floor. Null when the listing is the whole building. */
  floor: number | null;
  /** Clockwise from north, in radians. */
  facing: number | null;
}

const FLOOR = 0.5;


export function createBuilding(
  canvas: HTMLCanvasElement,
  info: BuildingInfo,
  opts: { reducedMotion: boolean; onLayout: (points: Array<{ x: number; y: number }>) => void }
) {
  // floorNumber 0 is the ground floor, so floor N needs N + 1 levels to exist.
  const levels = info.floor === null ? info.floors : Math.max(info.floors, info.floor + 1);
  const height = levels * FLOOR;
  const ring = Math.max(3.4, height * 0.3);
  const stage = createStage(canvas, {
    target: new THREE.Vector3(0, height * 0.42, 0),
    fit: { width: ring * 2.5, height: height + ring * 1.15 },
    // Start from the side the home faces, turned a little so two walls are visible.
    azimuth: info.facing === null ? Math.PI / 5 : Math.PI - info.facing + 0.6,
    elevation: 0.42,
    swing: Math.PI * 2,
    reducedMotion: opts.reducedMotion,
  });
  const { scene } = stage;
  addDaylight(scene, Math.max(height, ring) * 1.4);

  const lambert = (color: string) => new THREE.MeshLambertMaterial({ color });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(ring, ring, 0.12, 64), lambert('#cfe3da'));
  disc.position.y = -0.06;
  disc.receiveShadow = true;
  scene.add(disc);

  const W = 2.6;
  const walls = new BoxBatch();
  const slabs = new BoxBatch();
  const glass = new BoxBatch();
  const lit = new BoxBatch();
  for (let f = 0; f < levels; f++) {
    const y = f * FLOOR;
    const mine = f === info.floor;
    (mine ? lit : walls).add(0, y, 0, mine ? W + 0.12 : W, FLOOR, mine ? W + 0.12 : W);
    slabs.add(0, y + FLOOR - 0.04, 0, W + 0.16, 0.05, W + 0.16);
    for (const o of [-0.85, 0, 0.85]) {
      const face = W / 2 + (mine ? 0.06 : 0);
      glass.add(o, y + 0.1, face, 0.46, 0.27, 0.03).add(o, y + 0.1, -face, 0.46, 0.27, 0.03);
      glass.add(face, y + 0.1, o, 0.03, 0.27, 0.46).add(-face, y + 0.1, o, 0.03, 0.27, 0.46);
    }
  }
  slabs.add(-0.5, height, -0.5, 0.9, 0.36, 0.9);
  scene.add(walls.build(lambert('#f4f8f6')), slabs.build(lambert('#a9c6bd')), glass.build(lambert('#4f7d77'), false));
  if (info.floor !== null) scene.add(lit.build(lambert('#f8bd1c')));

  if (info.facing !== null) {
    // Lies on the ground, pointing the way the home looks out. North is -z, east is +x.
    const arrow = new THREE.Shape();
    arrow.moveTo(0, ring * 0.92);
    arrow.lineTo(0.42, ring * 0.92 - 0.62);
    arrow.lineTo(0.14, ring * 0.92 - 0.62);
    arrow.lineTo(0.14, W / 2 + 0.15);
    arrow.lineTo(-0.14, W / 2 + 0.15);
    arrow.lineTo(-0.14, ring * 0.92 - 0.62);
    arrow.lineTo(-0.42, ring * 0.92 - 0.62);
    arrow.closePath();
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(arrow), new THREE.MeshBasicMaterial({ color: '#be3519', side: THREE.DoubleSide }));
    mesh.rotation.x = -Math.PI / 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = -info.facing;
    pivot.position.y = 0.03;
    pivot.add(mesh);
    scene.add(pivot);
  }

  const marks = [
    new THREE.Vector3(0, 0, -ring - 0.45),
    new THREE.Vector3(ring + 0.45, 0, 0),
    new THREE.Vector3(0, 0, ring + 0.45),
    new THREE.Vector3(-ring - 0.45, 0, 0),
  ];
  stage.onLayout(() => opts.onLayout(marks.map(stage.project)));
  stage.onFrame(() => false);
  canvas.style.cursor = 'grab';
  return stage;
}
