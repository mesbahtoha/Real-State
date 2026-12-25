import * as THREE from 'three';

export interface StageOptions {
  /** Point the camera looks at. */
  target: THREE.Vector3;
  /** World units that must stay visible across and down, whatever the canvas shape. */
  fit: { width: number; height: number };
  azimuth: number;
  elevation: number;
  /** How far the visitor may turn the view from its starting angle, in radians. */
  swing: number;
  reducedMotion: boolean;
  /** Keep drawing while visible (for ambient movement). Otherwise frames are drawn only on change. */
  ambient?: boolean;
}

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  renderer: THREE.WebGLRenderer;
  /** Called before every drawn frame. Return true to request another frame. Call it once the scene is complete. */
  onFrame: (fn: (time: number, delta: number) => boolean) => void;
  onLayout: (fn: () => void) => void;
  invalidate: () => void;
  project: (point: THREE.Vector3) => { x: number; y: number };
  isDragging: () => boolean;
  dispose: () => void;
}

const FRAME_MS = 1000 / 40;
/** This many frames in a row slower than SLOW_MS means the device cannot keep up. */
const SLOW_MS = 80;
const SLOW_FRAMES = 10;

/** Shared renderer, camera, drag-to-turn and frame scheduling. Throws when WebGL is unavailable. */
export function createStage(canvas: HTMLCanvasElement, opts: StageOptions): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);

  let azimuth = opts.azimuth;
  let wanted = opts.azimuth;
  let width = 1;
  let height = 1;
  let visible = true;
  let compiled = false;
  let disposed = false;
  let raf = 0;
  let last = 0;
  let ambient = Boolean(opts.ambient) && !opts.reducedMotion;
  let continuous = false;
  let slow = 0;
  let frame: (time: number, delta: number) => boolean = () => false;
  let layout: () => void = () => {};

  const placeCamera = () => {
    const r = 60;
    camera.position.set(
      opts.target.x + r * Math.cos(opts.elevation) * Math.sin(azimuth),
      opts.target.y + r * Math.sin(opts.elevation),
      opts.target.z + r * Math.cos(opts.elevation) * Math.cos(azimuth)
    );
    camera.lookAt(opts.target);
    camera.updateMatrixWorld();
  };

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    width = Math.max(1, parent.clientWidth);
    height = Math.max(1, parent.clientHeight);
    renderer.setSize(width, height, false);
    const scale = Math.max(opts.fit.width / width, opts.fit.height / height);
    camera.left = (-width * scale) / 2;
    camera.right = (width * scale) / 2;
    camera.top = (height * scale) / 2;
    camera.bottom = (-height * scale) / 2;
    camera.updateProjectionMatrix();
    invalidate();
  };

  function tick(now: number) {
    raf = 0;
    if (!visible) return;
    const delta = now - last;
    if (delta < FRAME_MS) {
      schedule();
      return;
    }
    last = now;
    // On slow devices, give up ambient movement and extra sharpness rather than drain them.
    slow = continuous && delta > SLOW_MS ? slow + 1 : 0;
    if (ambient && slow >= SLOW_FRAMES) {
      ambient = false;
      renderer.setPixelRatio(1);
    }
    const turning = Math.abs(wanted - azimuth) > 0.0005;
    azimuth = turning && !opts.reducedMotion ? azimuth + (wanted - azimuth) * 0.14 : wanted;
    placeCamera();
    const more = frame(now, Math.min(delta, 100));
    renderer.render(scene, camera);
    layout();
    continuous = more || turning || ambient;
    if (continuous) schedule();
  }
  function schedule() {
    if (!raf && visible && compiled) raf = requestAnimationFrame(tick);
  }
  function invalidate() {
    schedule();
  }

  // Drag sideways to turn. Vertical drags still scroll the page on touch screens.
  canvas.style.touchAction = 'pan-y';
  let drag: { id: number; x: number; from: number; moved: boolean } | null = null;
  const down = (e: PointerEvent) => {
    drag = { id: e.pointerId, x: e.clientX, from: wanted, moved: false };
  };
  const move = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      canvas.setPointerCapture(e.pointerId);
    }
    const next = drag.from - dx * 0.006;
    wanted = Math.min(opts.azimuth + opts.swing, Math.max(opts.azimuth - opts.swing, next));
    invalidate();
  };
  const up = () => {
    // Cleared after the click event so a drag is not mistaken for a click.
    setTimeout(() => (drag = null), 0);
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  const resizer = new ResizeObserver(resize);
  if (canvas.parentElement) resizer.observe(canvas.parentElement);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) invalidate();
  });
  seen.observe(canvas);
  resize();

  const v = new THREE.Vector3();
  return {
    scene,
    camera,
    renderer,
    onFrame: (fn) => {
      frame = fn;
      // Shaders are prepared in the background, so the page stays responsive before the first frame.
      void renderer.compileAsync(scene, camera).then(() => {
        if (disposed) return;
        compiled = true;
        schedule();
      });
    },
    onLayout: (fn) => (layout = fn),
    invalidate,
    project: (point) => {
      v.copy(point).project(camera);
      return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height };
    },
    isDragging: () => Boolean(drag?.moved),
    dispose: () => {
      cancelAnimationFrame(raf);
      disposed = true;
      visible = false;
      resizer.disconnect();
      seen.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        mats.forEach((m) => m.dispose());
        if (o instanceof THREE.InstancedMesh) o.dispose();
      });
      renderer.dispose();
    },
  };
}

export function addDaylight(scene: THREE.Scene, reach: number) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9d3c9', 1.9));
  const sun = new THREE.DirectionalLight('#fff3d6', 2.3);
  sun.position.set(-reach * 0.55, reach * 1.5, reach * 0.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  const c = sun.shadow.camera;
  c.left = c.bottom = -reach;
  c.right = c.top = reach;
  c.near = 0.1;
  c.far = reach * 5;
  scene.add(sun);
}

type Box = { x: number; y: number; z: number; w: number; h: number; d: number };

/** Collects boxes that share a material and turns them into one instanced draw call. */
export class BoxBatch {
  private boxes: Box[] = [];
  /** x and z are the centre; y is the underside. */
  add(x: number, y: number, z: number, w: number, h: number, d: number) {
    this.boxes.push({ x, y, z, w, h, d });
    return this;
  }
  build(material: THREE.Material, shadows = true): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, this.boxes.length);
    const m = new THREE.Matrix4();
    this.boxes.forEach((b, i) => {
      m.makeScale(b.w, b.h, b.d).setPosition(b.x, b.y + b.h / 2, b.z);
      mesh.setMatrixAt(i, m);
    });
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    return mesh;
  }
}
