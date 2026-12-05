import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCw } from 'lucide-react';
import { HERO_HAND_STYLES } from '../data/hennaData';

const _dummy = new THREE.Object3D();
const _camDir = new THREE.Vector3();
const _frontNormal = new THREE.Vector3();
const _spherical = new THREE.Spherical();

const SIDE_DWELL_MS = 2 * 60 * 1000; // 2 min on front + 2 min on back = 1 full 360° rotation every 4 minutes
const DESIGN_CHANGE_MS = 8 * 60 * 1000; // Switch henna design category every 8 minutes

function createRoundedArchShape(
  width: number,
  height: number,
  radius: number,
): THREE.Shape {
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  // Subtle bridal arch curve along the top
  shape.lineTo(x + width, y + height - r * 1.45);
  shape.quadraticCurveTo(x + width, y + height, x + width - r * 1.45, y + height);
  shape.lineTo(x + r * 1.45, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r * 1.45);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function normalizeShapeUVs(
  geometry: THREE.BufferGeometry,
  width: number,
  height: number,
) {
  const pos = geometry.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uvs[i * 2] = (px + width / 2) / width;
    uvs[i * 2 + 1] = (py + height / 2) / height;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

function createGlowParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      1,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, 'rgba(255, 246, 218, 1)');
    grad.addColorStop(0.34, 'rgba(200, 155, 60, 0.8)');
    grad.addColorStop(0.7, 'rgba(200, 155, 60, 0.2)');
    grad.addColorStop(1, 'rgba(200, 155, 60, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const ThreeMandalaHero: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeStyleId, setActiveStyleId] = useState<string>(
    HERO_HAND_STYLES[0].id,
  );
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  const activeStyle =
    HERO_HAND_STYLES.find((s) => s.id === activeStyleId) ?? HERO_HAND_STYLES[0];

  // Mutable refs for smooth Three.js state sync without tearing down WebGL context
  const targetFlipAngleRef = useRef<number | null>(null);
  const currentPlaqueAngleRef = useRef<number>(0);
  const activeSideRef = useRef<'front' | 'back'>('front');
  const isDraggingRef = useRef<boolean>(false);
  const activeStyleIdRef = useRef<string>(activeStyleId);
  const applyStyleTexturesRef = useRef<((styleId: string) => void) | null>(null);
  const lastFlipAtRef = useRef<number>(Date.now());
  const lastStyleChangeAtRef = useRef<number>(Date.now());

  useEffect(() => {
    activeStyleIdRef.current = activeStyleId;
    applyStyleTexturesRef.current?.(activeStyleId);
  }, [activeStyleId]);

  const handleFlipToSide = (side: 'front' | 'back') => {
    lastFlipAtRef.current = Date.now();
    activeSideRef.current = side;
    setActiveSide(side);
    const baseTurns = Math.round(currentPlaqueAngleRef.current / (Math.PI * 2));
    targetFlipAngleRef.current =
      side === 'front'
        ? baseTurns * Math.PI * 2
        : baseTurns * Math.PI * 2 + Math.PI;
  };

  const handleSelectStyle = (styleId: string) => {
    lastStyleChangeAtRef.current = Date.now();
    setActiveStyleId(styleId);
  };

  // Timed showcase schedule:
  // - Pause 2 min on Front Palms -> smooth 180° turn -> pause 2 min on Back Hands -> smooth 180° turn (1 full rotation every 4 min)
  // - Change henna design style automatically every 8 minutes
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (isDraggingRef.current) return;
      const now = Date.now();

      if (now - lastFlipAtRef.current >= SIDE_DWELL_MS) {
        lastFlipAtRef.current = now;
        const nextSide: 'front' | 'back' =
          activeSideRef.current === 'front' ? 'back' : 'front';
        activeSideRef.current = nextSide;
        setActiveSide(nextSide);

        // Always rotate forward to the next matching half-turn
        const currentHalfTurns = Math.floor(
          currentPlaqueAngleRef.current / Math.PI,
        );
        const wantEven = nextSide === 'front';
        let nextHalfTurns = currentHalfTurns + 1;
        if ((nextHalfTurns % 2 === 0) !== wantEven) {
          nextHalfTurns += 1;
        }
        targetFlipAngleRef.current = nextHalfTurns * Math.PI;
      }

      if (now - lastStyleChangeAtRef.current >= DESIGN_CHANGE_MS) {
        lastStyleChangeAtRef.current = now;
        setActiveStyleId((prevId) => {
          const idx = HERO_HAND_STYLES.findIndex((s) => s.id === prevId);
          const nextIdx = (idx + 1) % HERO_HAND_STYLES.length;
          return HERO_HAND_STYLES[nextIdx].id;
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 0.08, 6.7);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Symmetric front & back studio lighting rig so BOTH Front Palms and Back Hands shine evenly
    const hemiLight = new THREE.HemisphereLight(0xfff9ee, 0x4b1e18, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 1.6);
    keyLight.position.set(3.5, 4.5, 6);
    scene.add(keyLight);

    const backKeyLight = new THREE.DirectionalLight(0xfff4df, 1.5);
    backKeyLight.position.set(-3.5, 4.5, -6);
    scene.add(backKeyLight);

    const rimLight = new THREE.DirectionalLight(0xc89b3c, 1.15);
    rimLight.position.set(-4.5, 0.5, 3);
    scene.add(rimLight);

    // Track resources for clean unmount disposal
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [envTarget.texture];

    // Brushed antique gold beveled sculptural frame
    const antiqueGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xc89b3c,
      metalness: 0.92,
      roughness: 0.2,
      anisotropy: 0.72,
      clearcoat: 0.35,
    });
    const deepMahoganyMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c1d16,
      metalness: 0.14,
      roughness: 0.3,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    materials.push(antiqueGoldMat, deepMahoganyMat);

    // Deployment-safe CanvasTexture loader (sends same-origin credentials, zero CORS blanking, true 3:4 object-cover framing)
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const textureCache = new Map<string, THREE.CanvasTexture>();
    let disposed = false;

    const paintImageToCanvas = (
      canvas: HTMLCanvasElement,
      source: CanvasImageSource,
      srcW: number,
      srcH: number,
    ) => {
      const ctx = canvas.getContext('2d');
      if (!ctx || srcW <= 0 || srcH <= 0) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const srcAspect = srcW / srcH;
      const dstAspect = cw / ch;

      let sx = 0;
      let sy = 0;
      let sw = srcW;
      let sh = srcH;
      if (srcAspect > dstAspect) {
        sw = srcH * dstAspect;
        sx = (srcW - sw) / 2;
      } else {
        sh = srcW / dstAspect;
        sy = (srcH - sh) / 2;
      }
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(source, sx, sy, sw, sh, 0, 0, cw, ch);
    };

    const loadPhotoTexture = (url: string): THREE.CanvasTexture => {
      const existing = textureCache.get(url);
      if (existing) return existing;

      // Offscreen 3:4 portrait canvas pre-filled with warm champagne silk while bytes decode
      const canvas = document.createElement('canvas');
      canvas.width = 768;
      canvas.height = 1024;
      const initCtx = canvas.getContext('2d');
      if (initCtx) {
        const grad = initCtx.createLinearGradient(0, 0, 0, canvas.height);
        grad.addColorStop(0, '#F6ECE0');
        grad.addColorStop(1, '#E9DAC6');
        initCtx.fillStyle = grad;
        initCtx.fillRect(0, 0, canvas.width, canvas.height);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      textureCache.set(url, tex);
      textures.push(tex);

      const loadViaImageElement = (imgSrc: string, revokeAfter?: string) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (!disposed) {
            paintImageToCanvas(
              canvas,
              img,
              img.naturalWidth || img.width,
              img.naturalHeight || img.height,
            );
            tex.needsUpdate = true;
          }
          if (revokeAfter) URL.revokeObjectURL(revokeAfter);
        };
        img.onerror = () => {
          if (revokeAfter) URL.revokeObjectURL(revokeAfter);
        };
        img.src = imgSrc;
      };

      // Fetch with same-origin credentials first so authenticated Cloud Run / Shared App deployments never fail CORS
      fetch(url, { credentials: 'same-origin' })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.blob();
        })
        .then((blob) => {
          if (disposed) return;
          if (typeof createImageBitmap === 'function') {
            return createImageBitmap(blob).then((bitmap) => {
              if (!disposed) {
                paintImageToCanvas(canvas, bitmap, bitmap.width, bitmap.height);
                tex.needsUpdate = true;
              }
              bitmap.close();
            });
          }
          const objUrl = URL.createObjectURL(blob);
          loadViaImageElement(objUrl, objUrl);
        })
        .catch(() => {
          if (!disposed) {
            loadViaImageElement(url);
          }
        });

      return tex;
    };

    HERO_HAND_STYLES.forEach((style) => {
      loadPhotoTexture(style.frontImage);
      loadPhotoTexture(style.backImage);
    });

    // === 3D DUAL-SIDED REAL HANDS ARCH SHOWCASE ===
    const showcaseRoot = new THREE.Group();
    scene.add(showcaseRoot);

    const plaqueGroup = new THREE.Group();
    showcaseRoot.add(plaqueGroup);

    const cardW = 2.66;
    const cardH = 3.52;
    const cornerR = 0.42;

    // 1. Sculpted Antique Gold Beveled Body (ExtrudeGeometry)
    const outerShape = createRoundedArchShape(cardW + 0.14, cardH + 0.14, cornerR + 0.05);
    const frameGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 4,
      curveSegments: 24,
    });
    frameGeo.translate(0, 0, -0.055);
    geometries.push(frameGeo);
    const frameMesh = new THREE.Mesh(frameGeo, antiqueGoldMat);
    plaqueGroup.add(frameMesh);

    // 2. Inner Deep Mahogany Hairline Inlay Rim (front & back)
    const innerTrimShape = createRoundedArchShape(cardW + 0.04, cardH + 0.04, cornerR + 0.02);
    const trimGeo = new THREE.ShapeGeometry(innerTrimShape, 24);
    geometries.push(trimGeo);
    const frontTrim = new THREE.Mesh(trimGeo, deepMahoganyMat);
    frontTrim.position.z = 0.088;
    plaqueGroup.add(frontTrim);

    const backTrim = new THREE.Mesh(trimGeo, deepMahoganyMat);
    backTrim.position.z = -0.088;
    backTrim.rotation.y = Math.PI;
    plaqueGroup.add(backTrim);

    // 3. Front Face: Real Pair of Front Hands (Open Palms)
    const photoShape = createRoundedArchShape(cardW, cardH, cornerR);
    const photoGeo = new THREE.ShapeGeometry(photoShape, 24);
    normalizeShapeUVs(photoGeo, cardW, cardH);
    geometries.push(photoGeo);

    const initialStyle =
      HERO_HAND_STYLES.find((s) => s.id === activeStyleIdRef.current) ??
      HERO_HAND_STYLES[0];

    const frontPhotoMat = new THREE.MeshStandardMaterial({
      map: loadPhotoTexture(initialStyle.frontImage),
      roughness: 0.48,
      metalness: 0.0,
      envMapIntensity: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const backPhotoMat = new THREE.MeshStandardMaterial({
      map: loadPhotoTexture(initialStyle.backImage),
      roughness: 0.48,
      metalness: 0.0,
      envMapIntensity: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    materials.push(frontPhotoMat, backPhotoMat);

    const frontPhotoMesh = new THREE.Mesh(photoGeo, frontPhotoMat);
    frontPhotoMesh.position.z = 0.094;
    plaqueGroup.add(frontPhotoMesh);

    const backPhotoMesh = new THREE.Mesh(photoGeo, backPhotoMat);
    backPhotoMesh.position.z = -0.094;
    backPhotoMesh.rotation.y = Math.PI;
    plaqueGroup.add(backPhotoMesh);

    // 4. Sculpted Gold Crown Finials at top & bottom center of the 3D arch
    const jewelGeo = new THREE.OctahedronGeometry(0.085, 0);
    geometries.push(jewelGeo);
    const topFinial = new THREE.Mesh(jewelGeo, antiqueGoldMat);
    topFinial.position.set(0, cardH / 2 + 0.16, 0);
    topFinial.scale.set(0.85, 1.35, 0.7);
    plaqueGroup.add(topFinial);

    const bottomFinial = new THREE.Mesh(jewelGeo, antiqueGoldMat);
    bottomFinial.position.set(0, -(cardH / 2 + 0.16), 0);
    bottomFinial.scale.set(0.75, 1.15, 0.65);
    plaqueGroup.add(bottomFinial);

    // 5. Floating Glossy Mahogany Henna Droplets orbiting gently in 3D space
    const dropProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.001, -0.08),
      new THREE.Vector2(0.052, -0.045),
      new THREE.Vector2(0.056, 0.0),
      new THREE.Vector2(0.032, 0.065),
      new THREE.Vector2(0.01, 0.12),
      new THREE.Vector2(0.001, 0.15),
    ];
    const dropletGeo = new THREE.LatheGeometry(dropProfile, 14);
    geometries.push(dropletGeo);

    const dropletCount = 10;
    const dropletsMesh = new THREE.InstancedMesh(
      dropletGeo,
      deepMahoganyMat,
      dropletCount,
    );
    dropletsMesh.frustumCulled = false;
    showcaseRoot.add(dropletsMesh);

    const dropletParams = Array.from({ length: dropletCount }, (_, i) => ({
      radius: 2.05 + (i % 3) * 0.25,
      angle: (i / dropletCount) * Math.PI * 2,
      speed: 0.16 + (i % 3) * 0.035,
      yBase: ((i % 5) - 2) * 0.52,
      bobSpeed: 1.0 + (i % 4) * 0.22,
      scale: 0.72 + (i % 3) * 0.18,
    }));

    // 6. Delicate Golden Light Dust Particles around the floating hands
    const dustCount = 90;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = 1.85 + Math.random() * 1.4;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 3.8;
      dustPositions[i * 3] = Math.cos(theta) * r;
      dustPositions[i * 3 + 1] = y;
      dustPositions[i * 3 + 2] = Math.sin(theta) * r * 0.72;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    geometries.push(dustGeo);

    const glowTex = createGlowParticleTexture();
    textures.push(glowTex);

    const dustMat = new THREE.PointsMaterial({
      size: 0.12,
      map: glowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      color: 0xd9ad4e,
    });
    materials.push(dustMat);
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    showcaseRoot.add(dustPoints);

    // Expose instant texture swap handler for category switching
    applyStyleTexturesRef.current = (styleId: string) => {
      const style =
        HERO_HAND_STYLES.find((s) => s.id === styleId) ?? HERO_HAND_STYLES[0];
      frontPhotoMat.map = loadPhotoTexture(style.frontImage);
      frontPhotoMat.needsUpdate = true;
      backPhotoMat.map = loadPhotoTexture(style.backImage);
      backPhotoMat.needsUpdate = true;
    };

    // Touch-friendly 3D OrbitControls (full 360° horizontal inspection, gentle vertical tilt)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.75;
    controls.minPolarAngle = Math.PI * 0.35;
    controls.maxPolarAngle = Math.PI * 0.65;

    let isDragging = false;
    let lastShownSide: 'front' | 'back' = 'front';
    const clock = new THREE.Clock();

    // Subtle welcoming 3D angle so thickness & gold bevel read immediately
    plaqueGroup.rotation.y = 0.08;
    currentPlaqueAngleRef.current = plaqueGroup.rotation.y;

    const onStart = () => {
      isDragging = true;
      isDraggingRef.current = true;
      targetFlipAngleRef.current = null;
      lastFlipAtRef.current = Date.now();
      renderer.domElement.style.cursor = 'grabbing';
    };
    const onEnd = () => {
      isDragging = false;
      isDraggingRef.current = false;
      lastFlipAtRef.current = Date.now();
      renderer.domElement.style.cursor = 'grab';
    };
    controls.addEventListener('start', onStart);
    controls.addEventListener('end', onEnd);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let frameId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smooth damped 3D flip when Front Palms / Back Hands button is tapped
      if (targetFlipAngleRef.current !== null && !isDragging) {
        // Orbit camera cleanly back to front-facing azimuth along spherical arc
        _spherical.setFromVector3(camera.position);
        _spherical.theta = THREE.MathUtils.damp(_spherical.theta, 0, 6.5, delta);
        _spherical.phi = THREE.MathUtils.damp(_spherical.phi, Math.PI / 2 - 0.012, 6.5, delta);
        camera.position.setFromSpherical(_spherical);

        plaqueGroup.rotation.y = THREE.MathUtils.damp(
          plaqueGroup.rotation.y,
          targetFlipAngleRef.current,
          3.4,
          delta,
        );
        currentPlaqueAngleRef.current = plaqueGroup.rotation.y;

        const plaqueDone =
          Math.abs(plaqueGroup.rotation.y - targetFlipAngleRef.current) < 0.006;
        const camDone = Math.abs(_spherical.theta) < 0.01;
        if (plaqueDone && camDone) {
          plaqueGroup.rotation.y = targetFlipAngleRef.current;
          currentPlaqueAngleRef.current = plaqueGroup.rotation.y;
          _spherical.theta = 0;
          camera.position.setFromSpherical(_spherical);
          targetFlipAngleRef.current = null;
        }
      } else if (!prefersReducedMotion && !isDragging) {
        // Gentle sculptural breathing sway so the viewer feels live 3D depth
        showcaseRoot.position.y = Math.sin(elapsed * 1.1) * 0.06;
        plaqueGroup.rotation.x = Math.sin(elapsed * 0.65) * 0.03;
      }

      // Sync Front/Back label live as user drags 360° (zero per-frame allocations)
      _camDir.copy(camera.position).normalize();
      _frontNormal.set(0, 0, 1).applyQuaternion(plaqueGroup.quaternion);
      const facingFront = _camDir.dot(_frontNormal) >= 0;
      const nextSide: 'front' | 'back' = facingFront ? 'front' : 'back';
      if (nextSide !== lastShownSide) {
        lastShownSide = nextSide;
        activeSideRef.current = nextSide;
        setActiveSide(nextSide);
      }

      // Update floating henna droplets
      for (let i = 0; i < dropletCount; i++) {
        const d = dropletParams[i];
        const a = d.angle + (prefersReducedMotion ? 0 : elapsed * d.speed);
        _dummy.position.set(
          Math.cos(a) * d.radius,
          d.yBase + (prefersReducedMotion ? 0 : Math.sin(elapsed * d.bobSpeed + i) * 0.16),
          Math.sin(a) * d.radius * 0.45,
        );
        _dummy.rotation.set(0.1 * Math.sin(elapsed + i), -a, 0.14 * Math.cos(elapsed + i));
        _dummy.scale.setScalar(d.scale);
        _dummy.updateMatrix();
        dropletsMesh.setMatrixAt(i, _dummy.matrix);
      }
      dropletsMesh.instanceMatrix.needsUpdate = true;

      if (!prefersReducedMotion) {
        dustPoints.rotation.y = elapsed * 0.07;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      applyStyleTexturesRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onStart);
      controls.removeEventListener('end', onEnd);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        onContextLost,
      );
      controls.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      {/* Subtle warm radial silk glow behind transparent WebGL hands showcase */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-4 bottom-20 rounded-full"
        style={{
          background:
            'radial-gradient(circle at center, rgba(200,155,60,0.16) 0%, rgba(92,29,22,0.06) 46%, rgba(253,248,242,0) 74%)',
        }}
      />

      {/* Dedicated isolated WebGL canvas mount container (with graceful CSS 3D fallback if WebGL is unavailable) */}
      {webglUnavailable ? (
        <div
          className="relative z-10 w-full h-[380px] sm:h-[440px] lg:h-[490px] flex items-center justify-center"
          style={{ perspective: 1100 }}
        >
          <div
            onClick={() =>
              handleFlipToSide(activeSide === 'front' ? 'back' : 'front')
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleFlipToSide(activeSide === 'front' ? 'back' : 'front');
              }
            }}
            className="relative w-[260px] sm:w-[300px] aspect-[3/4] cursor-pointer transition-transform duration-700"
            style={{
              transformStyle: 'preserve-3d',
              transform:
                activeSide === 'back' ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            <img
              src={activeStyle.frontImage}
              alt={`${activeStyle.label} Front Palms`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover rounded-[36px] border-4 border-[#C89B3C] shadow-lg"
              style={{ backfaceVisibility: 'hidden' }}
            />
            <img
              src={activeStyle.backImage}
              alt={`${activeStyle.label} Back Hands`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover rounded-[36px] border-4 border-[#C89B3C] shadow-lg"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            />
          </div>
        </div>
      ) : (
        <div
          ref={mountRef}
          className="relative z-10 w-full h-[380px] sm:h-[440px] lg:h-[490px]"
          aria-label={`Interactive 3D real pair of hands showing ${activeStyle.label} ${activeSide === 'front' ? 'front palms' : 'back hands'} henna design`}
          role="img"
        />
      )}

      {/* Docked Interactive Controls Below the 3D Viewport (zero viewport occlusion) */}
      <div className="relative z-20 mt-1 w-full max-w-md flex flex-col items-center gap-3">
        {/* Live active side caption + Front/Back 3D Flip Toggle */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect front palms or back hands"
            className="inline-flex items-center p-1 rounded-full bg-[#F6ECE0] border border-[#C89B3C]/40"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSide === 'front'}
              onClick={() => handleFlipToSide('front')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                activeSide === 'front'
                  ? 'bg-[#5C1D16] text-[#FDF8F2]'
                  : 'text-[#654E47] hover:text-[#241410]'
              }`}
            >
              Front Palms
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSide === 'back'}
              onClick={() => handleFlipToSide('back')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                activeSide === 'back'
                  ? 'bg-[#5C1D16] text-[#FDF8F2]'
                  : 'text-[#654E47] hover:text-[#241410]'
              }`}
            >
              Back Hands
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              handleFlipToSide(activeSide === 'front' ? 'back' : 'front')
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#5C1D16] bg-[#FDF8F2] border border-[#C89B3C]/45 hover:bg-[#F6ECE0] transition-colors whitespace-nowrap"
            aria-label="Flip hands 180 degrees"
          >
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Flip 3D</span>
          </button>
        </div>

        {/* Henna Category Selector for Exploring Real Hand Styles */}
        <div
          role="tablist"
          aria-label="Select henna style category"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {HERO_HAND_STYLES.map((style) => {
            const selected = style.id === activeStyleId;
            return (
              <button
                key={style.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleSelectStyle(style.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  selected
                    ? 'bg-[#241410] text-[#FDF8F2]'
                    : 'bg-[#F6ECE0]/85 text-[#654E47] border border-[#5C1D16]/12 hover:border-[#C89B3C] hover:text-[#241410]'
                }`}
              >
                {style.label}
              </button>
            );
          })}
        </div>

        {/* Clean Unboxed Active Caption + Drag Hint */}
        <p className="text-[11px] sm:text-xs text-[#654E47] text-center">
          <span className="font-medium text-[#241410]">
            {activeSide === 'front'
              ? activeStyle.frontCaption
              : activeStyle.backCaption}
          </span>
          <span aria-hidden="true" className="mx-1.5 text-[#C89B3C]">
            ·
          </span>
          <span>Drag or swipe to turn hands 360°</span>
        </p>
      </div>
    </div>
  );
};
