import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { ChronosAnimationState, ChronosMood } from '../types/chronosVoice';
import { createChronosProceduralTextures, ChronosProceduralTextures } from './chronosTextures';
import {
  ChronosInstanceRigState,
  ChronosRig,
  ChronosRigPoseInput,
  createInitialRigInstanceState,
} from './chronosRig';

export interface RegisteredChronosCanvas {
  id: string;
  canvas: HTMLCanvasElement;
  poseInput: ChronosRigPoseInput;
  trackPointer: boolean;
  state: ChronosInstanceRigState;
}

class ChronosRendererPool {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private rig: ChronosRig | null = null;
  private textures: ChronosProceduralTextures | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;

  private isSoftwareGl = false;
  private webglFailed = false;
  private initialized = false;
  private frameId = 0;
  private isLoopRunning = false;
  private lastTickMs = 0;

  private pointerClientX = 0;
  private pointerClientY = 0;
  private hasPointer = false;
  private pointerBound = false;
  private visibilityBound = false;

  private readonly instances = new Map<string, RegisteredChronosCanvas>();

  private detectSoftwareGl(): boolean {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private ensureInitialized(): boolean {
    if (this.webglFailed) return false;
    if (this.initialized) return true;
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return false;
    }

    try {
      this.isSoftwareGl = this.detectSoftwareGl();

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.setPixelRatio(
        this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );
      renderer.shadowMap.enabled = !this.isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#050917');
      scene.fog = new THREE.FogExp2('#050917', 0.11);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      this.envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = this.envRT.texture;
      roomEnv.dispose();
      pmrem.dispose();

      // Studio 3-Point + Sci-Fi Cyan/Violet Lighting Rig
      const hemiLight = new THREE.HemisphereLight('#7dd3fc', '#1e1b4b', 0.95);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight('#f8fafc', 2.45);
      keyLight.position.set(2.2, 2.8, 3.0);
      keyLight.castShadow = !this.isSoftwareGl;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.left = -1.6;
      keyLight.shadow.camera.right = 1.6;
      keyLight.shadow.camera.top = 1.6;
      keyLight.shadow.camera.bottom = -1.6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const cyanRimLight = new THREE.DirectionalLight('#22d3ee', 2.1);
      cyanRimLight.position.set(-2.5, 1.4, -2.0);
      scene.add(cyanRimLight);

      const violetRimLight = new THREE.DirectionalLight('#a855f7', 1.85);
      violetRimLight.position.set(2.4, 0.7, -2.2);
      scene.add(violetRimLight);

      if (!this.isSoftwareGl) {
        RectAreaLightUniformsLib.init();
        const softbox = new THREE.RectAreaLight('#bae6fd', 2.4, 2.0, 2.6);
        softbox.position.set(-1.6, 1.3, 2.1);
        softbox.lookAt(0, 0.2, 0);
        scene.add(softbox);
      }

      const camera = new THREE.PerspectiveCamera(32, 0.85, 0.1, 20);
      camera.position.set(0, 0.16, 3.18);
      camera.lookAt(0, 0.06, 0);

      const textures = createChronosProceduralTextures(
        renderer.capabilities.getMaxAnisotropy()
      );
      const rig = new ChronosRig(textures, this.isSoftwareGl);
      scene.add(rig.root);

      if (!this.isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      this.renderer = renderer;
      this.scene = scene;
      this.camera = camera;
      this.textures = textures;
      this.rig = rig;
      this.initialized = true;

      this.bindGlobalListeners();
      return true;
    } catch {
      this.webglFailed = true;
      return false;
    }
  }

  private bindGlobalListeners(): void {
    if (typeof window === 'undefined') return;
    if (!this.pointerBound) {
      this.pointerBound = true;
      window.addEventListener(
        'pointermove',
        (ev) => {
          this.pointerClientX = ev.clientX;
          this.pointerClientY = ev.clientY;
          this.hasPointer = true;
        },
        { passive: true }
      );
    }
    if (!this.visibilityBound && typeof document !== 'undefined') {
      this.visibilityBound = true;
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopLoop();
        } else if (this.instances.size > 0) {
          this.startLoop();
        }
      });
    }
  }

  public isWebGLAvailable(): boolean {
    return this.ensureInitialized();
  }

  public register(
    id: string,
    canvas: HTMLCanvasElement,
    poseInput: ChronosRigPoseInput,
    trackPointer: boolean
  ): boolean {
    if (!this.ensureInitialized()) return false;

    const existing = this.instances.get(id);
    if (existing) {
      existing.canvas = canvas;
      existing.poseInput = poseInput;
      existing.trackPointer = trackPointer;
    } else {
      this.instances.set(id, {
        id,
        canvas,
        poseInput,
        trackPointer,
        state: createInitialRigInstanceState(),
      });
    }

    if (!this.isLoopRunning) {
      this.startLoop();
    }
    return true;
  }

  public update(
    id: string,
    poseInput: ChronosRigPoseInput,
    trackPointer: boolean
  ): void {
    const entry = this.instances.get(id);
    if (!entry) return;
    entry.poseInput = poseInput;
    entry.trackPointer = trackPointer;
  }

  public unregister(id: string): void {
    this.instances.delete(id);
    if (this.instances.size === 0) {
      this.stopLoop();
    }
  }

  private startLoop(): void {
    if (this.isLoopRunning || this.instances.size === 0) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    this.isLoopRunning = true;
    this.lastTickMs = performance.now();

    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(() => this.tick(), 16);
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private stopLoop(): void {
    this.isLoopRunning = false;
    if (typeof window !== 'undefined' && this.frameId) {
      window.cancelAnimationFrame(this.frameId);
      window.clearTimeout(this.frameId);
      this.frameId = 0;
    }
  }

  private afterDraw(cb: () => void): void {
    if (!this.renderer) return;
    try {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!this.isLoopRunning) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } catch {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick(): void {
    if (!this.isLoopRunning || !this.renderer || !this.scene || !this.camera || !this.rig) {
      return;
    }
    if (this.instances.size === 0 || (typeof document !== 'undefined' && document.hidden)) {
      this.stopLoop();
      return;
    }

    const now = performance.now();
    const rawDelta = (now - this.lastTickMs) / 1000;
    this.lastTickMs = now;
    const delta = Math.min(0.08, Math.max(0.008, rawDelta));

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const dpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    for (const entry of this.instances.values()) {
      const { canvas, poseInput, trackPointer, state } = entry;
      const cssW = canvas.clientWidth || 120;
      const cssH = canvas.clientHeight || 140;
      const targetW = Math.max(48, Math.round(cssW * dpr));
      const targetH = Math.max(48, Math.round(cssH * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      // Compute subtle pointer tracking relative to canvas center
      let pointerX = 0;
      let pointerY = 0;
      if (trackPointer && this.hasPointer && !reducedMotion) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.35;
          pointerX = THREE.MathUtils.clamp((this.pointerClientX - cx) / 360, -1, 1);
          pointerY = THREE.MathUtils.clamp((this.pointerClientY - cy) / 320, -1, 1);
        }
      }

      poseInput.pointerX = pointerX;
      poseInput.pointerY = pointerY;

      this.rig.advanceAndApplyPose(state, poseInput, reducedMotion ? 0.001 : delta);

      const renderW = Math.max(48, Math.round(cssW));
      const renderH = Math.max(48, Math.round(cssH));
      this.renderer.setSize(renderW, renderH, false);

      const aspect = renderW / renderH;
      if (Math.abs(this.camera.aspect - aspect) > 0.002) {
        this.camera.aspect = aspect;
        this.camera.updateProjectionMatrix();
      }

      this.renderer.render(this.scene, this.camera);

      const ctx2d = canvas.getContext('2d');
      if (ctx2d) {
        ctx2d.clearRect(0, 0, canvas.width, canvas.height);
        ctx2d.drawImage(this.renderer.domElement, 0, 0, canvas.width, canvas.height);
      }
    }

    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  public dispose(): void {
    this.stopLoop();
    this.rig?.dispose();
    this.textures?.dispose();
    this.envRT?.dispose();
    this.renderer?.dispose();
    this.initialized = false;
  }
}

export const chronosRendererPool = new ChronosRendererPool();

export type { ChronosAnimationState, ChronosMood };
