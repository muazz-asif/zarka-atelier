import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCw, Sparkles } from 'lucide-react';
import { buildGarmentModel, type GarmentSilhouette } from '../three/garmentModels';
import {
  createContactShadowTexture,
  type FabricWeave,
} from '../three/proceduralTextures';

export interface GarmentViewerSwatch {
  name: string;
  hex: string;
}

interface GarmentViewer3DProps {
  silhouette: GarmentSilhouette;
  colorHex: string;
  weave?: FabricWeave;
  swatches?: GarmentViewerSwatch[];
  onColorChange?: (hex: string) => void;
  title?: string;
  subtitle?: string;
  heightClass?: string;
  showDockDefault?: boolean;
}

type CameraPreset = 'front' | 'detail' | 'back' | 'silhouette';
type LightingMood = 'studio' | 'dusk' | 'spot';

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  front: { pos: [0.45, 1.32, 3.05], target: [0, 1.05, 0] },
  detail: { pos: [0.22, 1.56, 1.35], target: [0, 1.48, 0.05] },
  back: { pos: [-0.35, 1.35, -3.05], target: [0, 1.05, 0] },
  silhouette: { pos: [2.55, 1.18, 1.85], target: [0, 1.02, 0] },
};

const LIGHTING_PRESETS: Record<
  LightingMood,
  {
    bg: number;
    keyColor: number;
    keyIntensity: number;
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    rimColor: number;
    rimIntensity: number;
  }
> = {
  studio: {
    bg: 0x111110,
    keyColor: 0xfff0d8,
    keyIntensity: 2.35,
    hemiSky: 0xcfdbf0,
    hemiGround: 0x3b3228,
    hemiIntensity: 0.72,
    rimColor: 0xf4c27a,
    rimIntensity: 1.5,
  },
  dusk: {
    bg: 0x16110e,
    keyColor: 0xffb978,
    keyIntensity: 2.55,
    hemiSky: 0x8ea0c2,
    hemiGround: 0x452b1f,
    hemiIntensity: 0.62,
    rimColor: 0xff8a3d,
    rimIntensity: 1.9,
  },
  spot: {
    bg: 0x0b0b0c,
    keyColor: 0xffffff,
    keyIntensity: 2.75,
    hemiSky: 0xaab4c7,
    hemiGround: 0x201d1a,
    hemiIntensity: 0.42,
    rimColor: 0xffe0aa,
    rimIntensity: 1.65,
  },
};

// Reusable math objects outside render loop to avoid GC pressure
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export const GarmentViewer3D: React.FC<GarmentViewer3DProps> = ({
  silhouette,
  colorHex,
  weave = 'raw-silk',
  swatches = [],
  onColorChange,
  title,
  subtitle,
  heightClass = 'h-[520px] md:h-[600px]',
  showDockDefault = true,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<CameraPreset>('front');
  const [mood, setMood] = useState<LightingMood>('studio');
  const [autoRotate, setAutoRotate] = useState(true);
  const [dockOpen, setDockOpen] = useState(showDockDefault);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef({
    silhouette,
    colorHex,
    weave,
    preset,
    mood,
    autoRotate,
    transitionActive: false,
  });

  const sceneApiRef = useRef<{
    rebuildGarment: (s: GarmentSilhouette, c: string, w: FabricWeave) => void;
    applyMood: (m: LightingMood) => void;
    goToPreset: (p: CameraPreset) => void;
    setAutoRotate: (v: boolean) => void;
  } | null>(null);

  useEffect(() => {
    const prev = stateRef.current;
    stateRef.current = { ...prev, silhouette, colorHex, weave, preset, mood, autoRotate };
    if (sceneApiRef.current) {
      if (prev.silhouette !== silhouette || prev.colorHex !== colorHex || prev.weave !== weave) {
        sceneApiRef.current.rebuildGarment(silhouette, colorHex, weave);
      }
      if (prev.mood !== mood) {
        sceneApiRef.current.applyMood(mood);
      }
      if (prev.autoRotate !== autoRotate) {
        sceneApiRef.current.setAutoRotate(autoRotate);
      }
    }
  }, [silhouette, colorHex, weave, preset, mood, autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(LIGHTING_PRESETS.studio.bg);
    scene.fog = new THREE.FogExp2(LIGHTING_PRESETS.studio.bg, 0.085);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(...CAMERA_PRESETS.front.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.front.target);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.15;
    controls.maxDistance = 4.9;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotate = !isSoftwareGl && stateRef.current.autoRotate;
    controls.autoRotateSpeed = 0.85;
    controls.update();

    // Three-point luxury studio lighting rig
    const keyLight = new THREE.DirectionalLight(
      LIGHTING_PRESETS.studio.keyColor,
      LIGHTING_PRESETS.studio.keyIntensity
    );
    keyLight.position.set(3.2, 4.6, 3.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -1.6;
    keyLight.shadow.camera.right = 1.6;
    keyLight.shadow.camera.top = 2.4;
    keyLight.shadow.camera.bottom = -0.4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(
      LIGHTING_PRESETS.studio.hemiSky,
      LIGHTING_PRESETS.studio.hemiGround,
      LIGHTING_PRESETS.studio.hemiIntensity
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(
      LIGHTING_PRESETS.studio.rimColor,
      LIGHTING_PRESETS.studio.rimIntensity
    );
    rimLight.position.set(-2.6, 2.8, -2.8);
    scene.add(rimLight);

    // Subtle matte gallery floor & soft radial contact shadow
    const floorGeo = new THREE.CircleGeometry(6.5, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x161513,
      roughness: 0.92,
      metalness: 0.04,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.002;
    floor.receiveShadow = true;
    scene.add(floor);

    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1.75, 1.75);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.001;
    scene.add(shadowPlane);

    // Build initial garment
    let currentGarment = buildGarmentModel(
      stateRef.current.silhouette,
      stateRef.current.colorHex,
      stateRef.current.weave,
      maxAnisotropy,
      isSoftwareGl
    );
    scene.add(currentGarment.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Frame pacing & on-demand rendering
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        renderDirty = false;

        if (stateRef.current.transitionActive) {
          const p = CAMERA_PRESETS[stateRef.current.preset];
          _targetPos.set(...p.pos);
          _targetLook.set(...p.target);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6.5, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 6.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 6.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 6.5, dt);
          if (camera.position.distanceTo(_targetPos) < 0.015) {
            stateRef.current.transitionActive = false;
          } else {
            renderDirty = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || (!isSoftwareGl && stateRef.current.autoRotate))) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const onControlsChange = () => requestRender();
    const onControlsStart = () => {
      stateRef.current.transitionActive = false;
    };
    controls.addEventListener('change', onControlsChange);
    controls.addEventListener('start', onControlsStart);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 300);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    sceneApiRef.current = {
      rebuildGarment: (s, c, w) => {
        scene.remove(currentGarment.group);
        currentGarment.dispose();
        currentGarment = buildGarmentModel(s, c, w, maxAnisotropy, isSoftwareGl);
        scene.add(currentGarment.group);
        requestRender();
      },
      applyMood: (m) => {
        const cfg = LIGHTING_PRESETS[m];
        scene.background = new THREE.Color(cfg.bg);
        if (scene.fog instanceof THREE.FogExp2) scene.fog.color.setHex(cfg.bg);
        keyLight.color.setHex(cfg.keyColor);
        keyLight.intensity = cfg.keyIntensity;
        hemiLight.color.setHex(cfg.hemiSky);
        hemiLight.groundColor.setHex(cfg.hemiGround);
        hemiLight.intensity = cfg.hemiIntensity;
        rimLight.color.setHex(cfg.rimColor);
        rimLight.intensity = cfg.rimIntensity;
        requestRender();
      },
      goToPreset: (p) => {
        stateRef.current.preset = p;
        stateRef.current.transitionActive = true;
        requestRender();
      },
      setAutoRotate: (v) => {
        controls.autoRotate = !isSoftwareGl && v;
        requestRender();
      },
    };

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', onControlsChange);
      controls.removeEventListener('start', onControlsStart);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      currentGarment.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      scene.environment?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneApiRef.current = null;
    };
  }, []);

  const handlePresetClick = (p: CameraPreset) => {
    setPreset(p);
    sceneApiRef.current?.goToPreset(p);
  };

  return (
    <div className={`relative w-full overflow-hidden bg-[#111110] ${heightClass}`}>
      {/* Isolated WebGL canvas mount container */}
      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Fallback when WebGL context is unavailable */}
      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#141311] px-6 text-center text-[#ECEAE3]">
          <Sparkles className="mb-3 h-7 w-7 text-[#C89B5B]" />
          <p className="font-display text-2xl">3D Viewport Paused</p>
          <p className="mt-1 max-w-sm text-sm text-[#A6A29A]">
            Graphics context was temporarily interrupted. Resize or refresh to resume garment inspection.
          </p>
        </div>
      )}

      {/* Minimal top-left title annotation */}
      {(title || subtitle) && (
        <div className="pointer-events-none absolute top-5 left-5 z-10 select-none">
          {title && (
            <p className="font-display text-xl tracking-wide text-[#F6F5F1] md:text-2xl">
              {title}
            </p>
          )}
          {subtitle && (
            <p className="mt-0.5 text-xs tracking-wide text-[#B7B2A8]">{subtitle}</p>
          )}
        </div>
      )}

      {/* Top-right subtle drag hint */}
      <div className="pointer-events-none absolute top-5 right-5 z-10 hidden text-xs text-[#B7B2A8] sm:block">
        Drag to rotate · Scroll to zoom
      </div>

      {/* Unified Collapsible Bottom Control Dock (solid rgba surface — no backdrop-filter over WebGL) */}
      <div className="absolute bottom-4 left-1/2 z-20 flex w-[min(680px,94%)] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="mb-1.5 flex items-center gap-1.5 rounded-t-md border border-b-0 border-white/15 bg-[#151412]/90 px-3 py-1 text-xs font-medium text-[#E6E2DA] transition-colors hover:bg-[#1E1C19] hover:text-white focus-visible:outline-2 focus-visible:outline-[#C89B5B] whitespace-nowrap"
          aria-expanded={dockOpen}
        >
          {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
        </button>

        {dockOpen && (
          <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-lg border border-white/12 bg-[#151412]/92 px-3.5 py-2.5 text-[#F2EFE9]">
            {/* Camera view presets */}
            <div className="flex items-center gap-1">
              {(['front', 'detail', 'back', 'silhouette'] as CameraPreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePresetClick(p)}
                  className={`rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                    preset === p
                      ? 'bg-[#C89B5B] text-[#111110]'
                      : 'text-[#C8C3B8] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Fabric color swatches (when provided) */}
            {swatches.length > 0 && onColorChange && (
              <div className="flex items-center gap-1.5" role="group" aria-label="Garment color">
                {swatches.map((s) => (
                  <button
                    key={s.hex}
                    type="button"
                    title={s.name}
                    aria-label={s.name}
                    onClick={() => onColorChange(s.hex)}
                    className={`h-5 w-5 rounded-full border transition-transform ${
                      colorHex.toLowerCase() === s.hex.toLowerCase()
                        ? 'scale-110 border-[#FFF0A6] ring-1 ring-[#C89B5B]'
                        : 'border-white/30 hover:scale-105'
                    }`}
                    style={{ backgroundColor: s.hex }}
                  />
                ))}
              </div>
            )}

            {/* Lighting mood & auto-rotate */}
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5 rounded border border-white/10 p-0.5">
                {(['studio', 'dusk', 'spot'] as LightingMood[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={`rounded px-2 py-0.5 text-[11px] font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                      mood === m
                        ? 'bg-white/18 text-white'
                        : 'text-[#A6A198] hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                title={autoRotate ? 'Pause rotation' : 'Resume rotation'}
                aria-label={autoRotate ? 'Pause rotation' : 'Resume rotation'}
                className={`flex h-7 w-7 items-center justify-center rounded border transition-colors shrink-0 ${
                  autoRotate
                    ? 'border-[#C89B5B]/60 bg-[#C89B5B]/15 text-[#E8C88E]'
                    : 'border-white/12 text-[#A6A198] hover:text-white'
                }`}
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
