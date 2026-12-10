import * as THREE from 'three';
import type { ChronosAnimationState, ChronosMood } from '../types/chronosVoice';
import type { ChronosProceduralTextures } from './chronosTextures';

export interface ChronosRigPoseInput {
  animState: ChronosAnimationState;
  mood: ChronosMood;
  speechIntensity: number;
  speechPulse: number;
  pointerX: number; // normalized [-1..1]
  pointerY: number; // normalized [-1..1]
}

export interface ChronosInstanceRigState {
  time: number;
  breathPhase: number;
  jawOpen: number;
  headYaw: number;
  headPitch: number;
  headRoll: number;
  torsoPitch: number;
  torsoYaw: number;
  leftShoulderPitch: number;
  leftShoulderRoll: number;
  leftElbowPitch: number;
  rightShoulderPitch: number;
  rightShoulderRoll: number;
  rightElbowPitch: number;
  browFurrow: number;
  eyeIntensity: number;
  coreIntensity: number;
  violetSurge: number;
  haloSpeed: number;
  haloAngle: number;
}

export function createInitialRigInstanceState(): ChronosInstanceRigState {
  return {
    time: 0,
    breathPhase: 0,
    jawOpen: 0,
    headYaw: 0,
    headPitch: 0,
    headRoll: 0,
    torsoPitch: 0,
    torsoYaw: 0,
    leftShoulderPitch: 0.08,
    leftShoulderRoll: 0.14,
    leftElbowPitch: -0.32,
    rightShoulderPitch: 0.08,
    rightShoulderRoll: -0.14,
    rightElbowPitch: -0.32,
    browFurrow: 0.1,
    eyeIntensity: 2.3,
    coreIntensity: 2.0,
    violetSurge: 0.4,
    haloSpeed: 0.35,
    haloAngle: 0,
  };
}

// Reusable module-scope math objects (zero GC in render loop)
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();

export class ChronosRig {
  public readonly root = new THREE.Group();

  private readonly upperBodyPivot = new THREE.Group();
  private readonly torsoGroup = new THREE.Group();
  private readonly cloakPivot = new THREE.Group();
  private readonly headPivot = new THREE.Group();
  private readonly jawPivot = new THREE.Group();
  private readonly browLeftPivot = new THREE.Group();
  private readonly browRightPivot = new THREE.Group();
  private readonly leftEyePivot = new THREE.Group();
  private readonly rightEyePivot = new THREE.Group();

  private readonly leftShoulderPivot = new THREE.Group();
  private readonly leftElbowPivot = new THREE.Group();
  private readonly rightShoulderPivot = new THREE.Group();
  private readonly rightElbowPivot = new THREE.Group();

  private readonly haloOuter = new THREE.Group();
  private readonly haloInner = new THREE.Group();
  private readonly motesPoints: THREE.Points;

  private readonly chestLight: THREE.PointLight;
  private readonly faceFillLight: THREE.PointLight;

  private readonly eyeMat: THREE.MeshStandardMaterial;
  private readonly pupilMat: THREE.MeshBasicMaterial;
  private readonly coreMat: THREE.MeshStandardMaterial;
  private readonly vocalizerMat: THREE.MeshStandardMaterial;
  private readonly violetTrimMat: THREE.MeshStandardMaterial;
  private readonly cyanTrimMat: THREE.MeshStandardMaterial;
  private readonly haloRingMat: THREE.MeshStandardMaterial;

  private readonly cloakUniforms = { uTime: { value: 0 }, uSurge: { value: 0.4 } };

  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor(
    textures: ChronosProceduralTextures,
    isSoftwareGl: boolean
  ) {
    // ------------------------------------------------------------------
    // Shared Realistic PBR Materials (contrasting roughness & metalness)
    // ------------------------------------------------------------------
    const titaniumMat = new THREE.MeshPhysicalMaterial({
      map: textures.titaniumAlbedo,
      roughnessMap: textures.titaniumRoughness,
      color: new THREE.Color('#c8d4e6'),
      metalness: 0.92,
      roughness: 0.24,
      anisotropy: isSoftwareGl ? 0 : 0.75,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
    });

    const obsidianArmorMat = new THREE.MeshPhysicalMaterial({
      map: textures.carbonAlbedo,
      bumpMap: textures.carbonBump,
      bumpScale: 0.015,
      color: new THREE.Color('#182238'),
      metalness: 0.52,
      roughness: 0.48,
      clearcoat: 0.28,
      clearcoatRoughness: 0.35,
    });

    const faceplateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#27354d'),
      metalness: 0.85,
      roughness: 0.26,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
    });

    const darkVisorMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#040814'),
      metalness: 0.3,
      roughness: 0.14,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });

    const cloakMat = new THREE.MeshPhysicalMaterial({
      map: textures.cloakWeave,
      color: new THREE.Color('#0c1124'),
      metalness: 0.08,
      roughness: 0.82,
      sheen: 0.95,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color('#9333ea'),
      side: THREE.DoubleSide,
    });

    cloakMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.cloakUniforms.uTime;
      shader.uniforms.uSurge = this.cloakUniforms.uSurge;
      shader.vertexShader =
        `uniform float uTime;\nuniform float uSurge;\n` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float cloakDrop = clamp(-transformed.y, 0.0, 1.4);
          float ripple = sin(transformed.x * 5.2 + uTime * 2.4) * cos(transformed.y * 3.1 - uTime * 1.7);
          transformed.z += ripple * 0.032 * cloakDrop * (1.0 + uSurge * 0.5);
          transformed.x += sin(uTime * 1.5 + transformed.y * 2.0) * 0.012 * cloakDrop;`
        );
    };

    this.eyeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#67e8f9'),
      emissive: new THREE.Color('#22d3ee'),
      emissiveIntensity: 2.5,
      roughness: 0.15,
      metalness: 0.1,
    });

    this.pupilMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ecfeff'),
    });

    this.coreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#67e8f9'),
      emissive: new THREE.Color('#06b6d4'),
      emissiveIntensity: 2.3,
      roughness: 0.12,
      metalness: 0.2,
    });

    this.vocalizerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#38bdf8'),
      emissive: new THREE.Color('#22d3ee'),
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.2,
    });

    this.cyanTrimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#38bdf8'),
      emissive: new THREE.Color('#0284c7'),
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.4,
    });

    this.violetTrimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c084fc'),
      emissive: new THREE.Color('#9333ea'),
      emissiveIntensity: 1.3,
      roughness: 0.22,
      metalness: 0.35,
    });

    this.haloRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#7dd3fc'),
      emissive: new THREE.Color('#38bdf8'),
      emissiveIntensity: 1.25,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0.72,
    });

    this.disposables.push(
      titaniumMat,
      obsidianArmorMat,
      faceplateMat,
      darkVisorMat,
      cloakMat,
      this.eyeMat,
      this.pupilMat,
      this.coreMat,
      this.vocalizerMat,
      this.cyanTrimMat,
      this.violetTrimMat,
      this.haloRingMat
    );

    const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
      this.disposables.push(geo);
      return geo;
    };

    // ------------------------------------------------------------------
    // 1. TEMPORAL ASTROLABE HALO (behind shoulders)
    // ------------------------------------------------------------------
    const outerRingGeo = trackGeo(new THREE.TorusGeometry(0.92, 0.014, 12, 72));
    const outerRing = new THREE.Mesh(outerRingGeo, this.haloRingMat);
    outerRing.position.z = -0.32;
    this.haloOuter.add(outerRing);

    const tickGeo = trackGeo(new THREE.BoxGeometry(0.025, 0.08, 0.02));
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const tick = new THREE.Mesh(
        tickGeo,
        i % 3 === 0 ? this.violetTrimMat : this.cyanTrimMat
      );
      tick.position.set(Math.cos(ang) * 0.92, Math.sin(ang) * 0.92, -0.32);
      tick.rotation.z = ang + Math.PI / 2;
      this.haloOuter.add(tick);
    }
    this.haloOuter.position.set(0, 0.26, 0);
    this.root.add(this.haloOuter);

    const innerRingGeo = trackGeo(new THREE.TorusGeometry(0.72, 0.01, 10, 60));
    const innerRing = new THREE.Mesh(innerRingGeo, this.violetTrimMat);
    innerRing.position.z = -0.29;
    this.haloInner.add(innerRing);
    this.haloInner.position.set(0, 0.26, 0);
    this.root.add(this.haloInner);

    // ------------------------------------------------------------------
    // 2. UPPER BODY RIG (Breathing & Leaning)
    // ------------------------------------------------------------------
    this.upperBodyPivot.position.set(0, -0.62, 0);
    this.root.add(this.upperBodyPivot);

    this.torsoGroup.position.set(0, 0.56, 0);
    this.upperBodyPivot.add(this.torsoGroup);

    // Sculpted V-Taper Ribcage / Sternum Core
    const chestShape = new THREE.Shape();
    chestShape.moveTo(-0.34, 0.24);
    chestShape.lineTo(0.34, 0.24);
    chestShape.lineTo(0.27, -0.14);
    chestShape.lineTo(0.18, -0.44);
    chestShape.lineTo(-0.18, -0.44);
    chestShape.lineTo(-0.27, -0.14);
    chestShape.closePath();

    const chestGeo = trackGeo(
      new THREE.ExtrudeGeometry(chestShape, {
        depth: 0.28,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.035,
        bevelSegments: 3,
      })
    );
    chestGeo.center();
    const chestMesh = new THREE.Mesh(chestGeo, obsidianArmorMat);
    chestMesh.castShadow = !isSoftwareGl;
    chestMesh.receiveShadow = true;
    this.torsoGroup.add(chestMesh);

    // Sculpted Brushed Titanium Pectoral Plates (Left & Right with proper outward normals)
    const buildPecShape = (sign: 1 | -1) => {
      const s = new THREE.Shape();
      if (sign === 1) {
        s.moveTo(0.03, 0.16);
        s.lineTo(0.32, 0.2);
        s.lineTo(0.28, -0.04);
        s.lineTo(0.05, -0.09);
      } else {
        s.moveTo(-0.03, 0.16);
        s.lineTo(-0.05, -0.09);
        s.lineTo(-0.28, -0.04);
        s.lineTo(-0.32, 0.2);
      }
      s.closePath();
      return s;
    };
    const pecOpts = {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
    };
    const leftPecGeo = trackGeo(new THREE.ExtrudeGeometry(buildPecShape(1), pecOpts));
    const rightPecGeo = trackGeo(new THREE.ExtrudeGeometry(buildPecShape(-1), pecOpts));
    const leftPec = new THREE.Mesh(leftPecGeo, titaniumMat);
    leftPec.position.set(0.01, 0.04, 0.14);
    leftPec.rotation.y = 0.16;
    const rightPec = new THREE.Mesh(rightPecGeo, titaniumMat);
    rightPec.position.set(-0.01, 0.04, 0.14);
    rightPec.rotation.y = -0.16;
    this.torsoGroup.add(leftPec, rightPec);

    // Abdominal segmented armor plates
    const abGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.08, 0.26));
    for (let i = 0; i < 3; i++) {
      const ab = new THREE.Mesh(abGeo, i % 2 === 0 ? obsidianArmorMat : titaniumMat);
      ab.position.set(0, -0.22 - i * 0.095, 0.03);
      ab.scale.set(1 - i * 0.08, 1, 1 - i * 0.06);
      this.torsoGroup.add(ab);
    }

    // ------------------------------------------------------------------
    // 3. LUMINOUS HOURGLASS REACTOR EMBLEM ON CHEST
    // ------------------------------------------------------------------
    const reactorGroup = new THREE.Group();
    reactorGroup.position.set(0, 0.03, 0.205);

    const bezelGeo = trackGeo(new THREE.TorusGeometry(0.115, 0.018, 12, 36));
    const bezel = new THREE.Mesh(bezelGeo, titaniumMat);
    reactorGroup.add(bezel);

    const backingGeo = trackGeo(new THREE.CircleGeometry(0.105, 32));
    const backing = new THREE.Mesh(backingGeo, darkVisorMat);
    backing.position.z = -0.008;
    reactorGroup.add(backing);

    // 3D Sculpted Hourglass Cones + Horizontal Bars + Core Orb
    const hgConeGeo = trackGeo(new THREE.ConeGeometry(0.055, 0.075, 6));
    const topCone = new THREE.Mesh(hgConeGeo, this.coreMat);
    topCone.rotation.x = Math.PI;
    topCone.position.y = 0.038;

    const botCone = new THREE.Mesh(hgConeGeo, this.coreMat);
    botCone.position.y = -0.038;

    const hgBarGeo = trackGeo(new THREE.BoxGeometry(0.125, 0.016, 0.022));
    const topBar = new THREE.Mesh(hgBarGeo, titaniumMat);
    topBar.position.set(0, 0.076, 0.006);
    const botBar = new THREE.Mesh(hgBarGeo, titaniumMat);
    botBar.position.set(0, -0.076, 0.006);

    const orbGeo = trackGeo(new THREE.SphereGeometry(0.022, 16, 16));
    const coreOrb = new THREE.Mesh(orbGeo, this.pupilMat);
    coreOrb.position.z = 0.014;

    reactorGroup.add(topCone, botCone, topBar, botBar, coreOrb);
    this.torsoGroup.add(reactorGroup);

    this.chestLight = new THREE.PointLight('#22d3ee', 2.0, 2.2, 1.8);
    this.chestLight.position.set(0, 0.04, 0.42);
    this.torsoGroup.add(this.chestLight);

    // ------------------------------------------------------------------
    // 4. DARK FUTURISTIC CLOAK & HIGH ARMORED COLLAR MANTLE
    // ------------------------------------------------------------------
    this.cloakPivot.position.set(0, 0.28, -0.04);
    this.torsoGroup.add(this.cloakPivot);

    // Sweeping Cloak Drape
    const cloakGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.78, 1.25, 24, 14, true, Math.PI * 0.72, Math.PI * 1.56));
    cloakGeo.translate(0, -0.62, 0);
    const cloakMesh = new THREE.Mesh(cloakGeo, cloakMat);
    cloakMesh.position.set(0, 0.02, 0.02);
    this.cloakPivot.add(cloakMesh);

    // High Sculpted Collar Wings (Left & Right) with Violet/Cyan Edge Trims
    const buildCollarShape = (sign: 1 | -1) => {
      const s = new THREE.Shape();
      if (sign === 1) {
        s.moveTo(0, 0);
        s.lineTo(0.24, 0.06);
        s.lineTo(0.16, 0.34);
        s.lineTo(-0.04, 0.22);
      } else {
        s.moveTo(0, 0);
        s.lineTo(0.04, 0.22);
        s.lineTo(-0.16, 0.34);
        s.lineTo(-0.24, 0.06);
      }
      s.closePath();
      return s;
    };
    const collarOpts = {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    };

    const leftCollar = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(buildCollarShape(1), collarOpts)),
      obsidianArmorMat
    );
    leftCollar.position.set(0.14, 0.0, -0.08);
    leftCollar.rotation.set(-0.22, -0.35, -0.18);

    const rightCollar = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(buildCollarShape(-1), collarOpts)),
      obsidianArmorMat
    );
    rightCollar.position.set(-0.14, 0.0, -0.08);
    rightCollar.rotation.set(-0.22, 0.35, 0.18);

    // Violet energy trim ribs along collars
    const collarTrimGeo = trackGeo(new THREE.BoxGeometry(0.014, 0.28, 0.014));
    const lCollarTrim = new THREE.Mesh(collarTrimGeo, this.cyanTrimMat);
    lCollarTrim.position.set(0.18, 0.18, 0.02);
    lCollarTrim.rotation.z = 0.24;
    leftCollar.add(lCollarTrim);

    const rCollarTrim = new THREE.Mesh(collarTrimGeo, this.violetTrimMat);
    rCollarTrim.position.set(-0.18, 0.18, 0.02);
    rCollarTrim.rotation.z = -0.24;
    rightCollar.add(rCollarTrim);

    this.cloakPivot.add(leftCollar, rightCollar);

    // ------------------------------------------------------------------
    // 5. ARTICULATED NECK & SCULPTED HUMANOID HELMET + FACE
    // ------------------------------------------------------------------
    const neckGeo = trackGeo(new THREE.CylinderGeometry(0.105, 0.135, 0.22, 20));
    const neckMesh = new THREE.Mesh(neckGeo, obsidianArmorMat);
    neckMesh.position.set(0, 0.33, 0.0);
    this.torsoGroup.add(neckMesh);

    const neckRingGeo = trackGeo(new THREE.TorusGeometry(0.125, 0.014, 8, 28));
    const neckRing = new THREE.Mesh(neckRingGeo, titaniumMat);
    neckRing.rotation.x = Math.PI / 2;
    neckRing.position.set(0, 0.28, 0.0);
    this.torsoGroup.add(neckRing);

    this.headPivot.position.set(0, 0.48, 0.02);
    this.torsoGroup.add(this.headPivot);

    // Subtle local light for sculpted helmet & brow definition
    this.faceFillLight = new THREE.PointLight('#60a5fa', 0.85, 1.5, 2.0);
    this.faceFillLight.position.set(0, 0.08, 0.45);
    this.headPivot.add(this.faceFillLight);

    // Cranial Armored Shell (sculpted humanoid proportions, tapered chin)
    const craniumGeo = trackGeo(new THREE.SphereGeometry(0.205, 28, 24));
    craniumGeo.scale(0.92, 1.15, 1.04);
    const craniumMesh = new THREE.Mesh(craniumGeo, obsidianArmorMat);
    craniumMesh.position.set(0, 0.11, -0.02);
    craniumMesh.castShadow = !isSoftwareGl;
    this.headPivot.add(craniumMesh);

    // Swept Silver Crown Helmet Shell + Dorsal Fin Crest
    const crownGeo = trackGeo(
      new THREE.SphereGeometry(0.214, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56)
    );
    crownGeo.scale(0.95, 1.12, 1.08);
    const crownMesh = new THREE.Mesh(crownGeo, titaniumMat);
    crownMesh.position.set(0, 0.115, -0.025);
    crownMesh.rotation.x = -0.18;
    this.headPivot.add(crownMesh);

    const crestShape = new THREE.Shape();
    crestShape.moveTo(0, 0.18);
    crestShape.lineTo(0.032, 0.36);
    crestShape.lineTo(0, 0.4);
    crestShape.lineTo(-0.032, 0.36);
    crestShape.closePath();
    const crestGeo = trackGeo(
      new THREE.ExtrudeGeometry(crestShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.008,
        bevelSegments: 2,
      })
    );
    crestGeo.center();
    const crestMesh = new THREE.Mesh(crestGeo, titaniumMat);
    crestMesh.position.set(0, 0.26, -0.04);
    crestMesh.rotation.x = -0.25;
    this.headPivot.add(crestMesh);

    // Forehead Temporal Diamond Jewel
    const jewelGeo = trackGeo(new THREE.OctahedronGeometry(0.028, 0));
    jewelGeo.scale(0.75, 1.35, 0.65);
    const jewelMesh = new THREE.Mesh(jewelGeo, this.eyeMat);
    jewelMesh.position.set(0, 0.225, 0.175);
    this.headPivot.add(jewelMesh);

    // Sculpted Cheek & Temple Armored Fins (mirrored geometry for crisp normals)
    const buildCheekShape = (sign: 1 | -1) => {
      const s = new THREE.Shape();
      if (sign === 1) {
        s.moveTo(0.06, 0.02);
        s.lineTo(0.185, 0.08);
        s.lineTo(0.17, -0.08);
        s.lineTo(0.07, -0.11);
      } else {
        s.moveTo(-0.06, 0.02);
        s.lineTo(-0.07, -0.11);
        s.lineTo(-0.17, -0.08);
        s.lineTo(-0.185, 0.08);
      }
      s.closePath();
      return s;
    };
    const cheekOpts = {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2,
    };

    const leftCheek = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(buildCheekShape(1), cheekOpts)),
      faceplateMat
    );
    leftCheek.position.set(0.0, 0.04, 0.02);
    leftCheek.rotation.y = 0.22;

    const rightCheek = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(buildCheekShape(-1), cheekOpts)),
      faceplateMat
    );
    rightCheek.position.set(0.0, 0.04, 0.02);
    rightCheek.rotation.y = -0.22;
    this.headPivot.add(leftCheek, rightCheek);

    // Sculpted Nose Bridge (gives human face silhouette, not flat robot screen!)
    const noseBridgeGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.11, 0.055));
    const noseBridge = new THREE.Mesh(noseBridgeGeo, faceplateMat);
    noseBridge.position.set(0, 0.1, 0.176);
    noseBridge.rotation.x = 0.2;
    this.headPivot.add(noseBridge);

    // Dark Inner Visor Cavity (recessed behind glowing eyes)
    const visorCavityGeo = trackGeo(
      new THREE.CylinderGeometry(0.145, 0.132, 0.085, 24, 1, false, -Math.PI * 0.42, Math.PI * 0.84)
    );
    const visorCavity = new THREE.Mesh(visorCavityGeo, darkVisorMat);
    visorCavity.position.set(0, 0.115, 0.015);
    this.headPivot.add(visorCavity);

    // Glowing Electric-Blue Eyes with Bright Pupil Cores (subtle tracking!)
    const eyeLensGeo = trackGeo(new THREE.BoxGeometry(0.058, 0.021, 0.018));
    const pupilGeo = trackGeo(new THREE.SphereGeometry(0.01, 10, 10));

    const leftEyeMesh = new THREE.Mesh(eyeLensGeo, this.eyeMat);
    const leftPupil = new THREE.Mesh(pupilGeo, this.pupilMat);
    leftPupil.position.z = 0.008;
    this.leftEyePivot.add(leftEyeMesh, leftPupil);
    this.leftEyePivot.position.set(-0.064, 0.118, 0.17);
    this.leftEyePivot.rotation.set(0, -0.18, 0.1);

    const rightEyeMesh = new THREE.Mesh(eyeLensGeo, this.eyeMat);
    const rightPupil = new THREE.Mesh(pupilGeo, this.pupilMat);
    rightPupil.position.z = 0.008;
    this.rightEyePivot.add(rightEyeMesh, rightPupil);
    this.rightEyePivot.position.set(0.064, 0.118, 0.17);
    this.rightEyePivot.rotation.set(0, 0.18, -0.1);

    this.headPivot.add(this.leftEyePivot, this.rightEyePivot);

    // Expressive Articulated Brow Armor Plates
    const browGeo = trackGeo(new THREE.BoxGeometry(0.088, 0.02, 0.04));
    const browLeftMesh = new THREE.Mesh(browGeo, titaniumMat);
    this.browLeftPivot.add(browLeftMesh);
    this.browLeftPivot.position.set(-0.064, 0.15, 0.172);
    this.browLeftPivot.rotation.y = -0.2;

    const browRightMesh = new THREE.Mesh(browGeo, titaniumMat);
    this.browRightPivot.add(browRightMesh);
    this.browRightPivot.position.set(0.064, 0.15, 0.172);
    this.browRightPivot.rotation.y = 0.2;
    this.headPivot.add(this.browLeftPivot, this.browRightPivot);

    // Holographic Mouth / Vocalizer Core inside Lower Visor
    const vocalizerGeo = trackGeo(new THREE.BoxGeometry(0.075, 0.016, 0.016));
    const vocalizerMesh = new THREE.Mesh(vocalizerGeo, this.vocalizerMat);
    vocalizerMesh.position.set(0, 0.02, 0.168);
    this.headPivot.add(vocalizerMesh);

    // Articulated Lower Jaw & Chin Guard (pivots smoothly when speaking!)
    this.jawPivot.position.set(0, 0.032, 0.04);
    const jawShape = new THREE.Shape();
    jawShape.moveTo(-0.1, 0.02);
    jawShape.lineTo(0.1, 0.02);
    jawShape.lineTo(0.065, -0.09);
    jawShape.lineTo(-0.065, -0.09);
    jawShape.closePath();
    const jawGeo = trackGeo(
      new THREE.ExtrudeGeometry(jawShape, {
        depth: 0.13,
        bevelEnabled: true,
        bevelThickness: 0.016,
        bevelSize: 0.014,
        bevelSegments: 2,
      })
    );
    const jawMesh = new THREE.Mesh(jawGeo, titaniumMat);
    jawMesh.position.set(0, -0.012, 0.01);

    const chinAccentGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.012, 0.016));
    const chinAccent = new THREE.Mesh(chinAccentGeo, this.cyanTrimMat);
    chinAccent.position.set(0, -0.068, 0.148);
    this.jawPivot.add(jawMesh, chinAccent);
    this.headPivot.add(this.jawPivot);

    // ------------------------------------------------------------------
    // 6. ARTICULATED SHOULDERS, LAYERED PAULDRONS, ARMS & GAUNTLETS
    // ------------------------------------------------------------------
    const buildArm = (
      side: -1 | 1,
      shoulderPivot: THREE.Group,
      elbowPivot: THREE.Group
    ) => {
      shoulderPivot.position.set(side * 0.42, 0.2, 0.0);
      this.torsoGroup.add(shoulderPivot);

      // Multi-layer Sculpted Pauldron
      const pauldronUpperGeo = trackGeo(
        new THREE.SphereGeometry(0.17, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62)
      );
      pauldronUpperGeo.scale(1.12, 0.85, 1.05);
      const pauldronUpper = new THREE.Mesh(pauldronUpperGeo, titaniumMat);
      pauldronUpper.position.set(side * 0.04, 0.04, 0.0);
      pauldronUpper.rotation.z = -side * 0.35;
      pauldronUpper.castShadow = !isSoftwareGl;

      const pauldronFinGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.025, 0.24));
      const pauldronFin = new THREE.Mesh(pauldronFinGeo, obsidianArmorMat);
      pauldronFin.position.set(side * 0.09, 0.09, 0.0);
      pauldronFin.rotation.z = -side * 0.45;

      const pauldronTrimGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.014, 0.19));
      const pauldronTrim = new THREE.Mesh(
        pauldronTrimGeo,
        side === -1 ? this.cyanTrimMat : this.violetTrimMat
      );
      pauldronTrim.position.set(side * 0.075, 0.04, 0.02);
      pauldronTrim.rotation.z = -side * 0.38;

      // Upper Arm Cylinder + Sleeve
      const upperArmGeo = trackGeo(new THREE.CylinderGeometry(0.088, 0.076, 0.34, 16));
      const upperArm = new THREE.Mesh(upperArmGeo, obsidianArmorMat);
      upperArm.position.set(side * 0.03, -0.18, 0);

      shoulderPivot.add(pauldronUpper, pauldronFin, pauldronTrim, upperArm);

      // Elbow Joint & Forearm Gauntlet
      elbowPivot.position.set(side * 0.03, -0.35, 0);
      shoulderPivot.add(elbowPivot);

      const elbowCapGeo = trackGeo(new THREE.SphereGeometry(0.078, 14, 14));
      const elbowCap = new THREE.Mesh(elbowCapGeo, titaniumMat);
      elbowPivot.add(elbowCap);

      const forearmGeo = trackGeo(new THREE.CylinderGeometry(0.078, 0.066, 0.32, 16));
      const forearm = new THREE.Mesh(forearmGeo, titaniumMat);
      forearm.position.set(0, -0.17, 0.02);
      forearm.rotation.x = -0.06;

      const gauntletBraceGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.18, 0.11));
      const gauntletBrace = new THREE.Mesh(gauntletBraceGeo, obsidianArmorMat);
      gauntletBrace.position.set(side * 0.02, -0.17, 0.03);

      const gauntletStripGeo = trackGeo(new THREE.BoxGeometry(0.016, 0.13, 0.02));
      const gauntletStrip = new THREE.Mesh(gauntletStripGeo, this.cyanTrimMat);
      gauntletStrip.position.set(side * 0.065, -0.17, 0.045);

      // Sculpted Armored Hand + Fingers
      const handGroup = new THREE.Group();
      handGroup.position.set(0, -0.35, 0.04);
      const palmGeo = trackGeo(new THREE.BoxGeometry(0.078, 0.095, 0.042));
      const palm = new THREE.Mesh(palmGeo, titaniumMat);
      handGroup.add(palm);

      const fingerGeo = trackGeo(new THREE.BoxGeometry(0.015, 0.065, 0.018));
      for (let f = 0; f < 4; f++) {
        const finger = new THREE.Mesh(fingerGeo, obsidianArmorMat);
        finger.position.set(-0.027 + f * 0.018, -0.068, 0.008);
        finger.rotation.x = 0.25;
        handGroup.add(finger);
      }

      elbowPivot.add(forearm, gauntletBrace, gauntletStrip, handGroup);
    };

    // Note: in Three.js view space (+X is viewer's right = character's left, -X is viewer's left = character's right)
    buildArm(-1, this.rightShoulderPivot, this.rightElbowPivot);
    buildArm(1, this.leftShoulderPivot, this.leftElbowPivot);

    // ------------------------------------------------------------------
    // 7. FLOATING CHRONAL ENERGY MOTES (Single Points Draw Call)
    // ------------------------------------------------------------------
    const moteCount = 34;
    const positions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const ang = (i / moteCount) * Math.PI * 2;
      const rad = 0.65 + (i % 5) * 0.14;
      positions[i * 3] = Math.cos(ang) * rad;
      positions[i * 3 + 1] = -0.35 + ((i * 19) % 100) / 85;
      positions[i * 3 + 2] = Math.sin(ang) * 0.45 - 0.15;
    }
    const motesGeo = trackGeo(new THREE.BufferGeometry());
    motesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const motesMat = new THREE.PointsMaterial({
      size: 0.075,
      map: textures.energyParticle,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color('#67e8f9'),
    });
    this.disposables.push(motesMat);
    this.motesPoints = new THREE.Points(motesGeo, motesMat);
    this.motesPoints.frustumCulled = false;
    this.root.add(this.motesPoints);
  }

  public advanceAndApplyPose(
    state: ChronosInstanceRigState,
    input: ChronosRigPoseInput,
    delta: number
  ): void {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    state.time += dt;
    state.breathPhase += dt * 1.65;

    const t = state.time;
    const breath = Math.sin(state.breathPhase);

    // ------------------------------------------------------------------
    // Resolve Target Pose per Character State
    // ------------------------------------------------------------------
    let targetHeadYaw = input.pointerX * 0.16 + Math.sin(t * 0.7) * 0.04;
    let targetHeadPitch = -input.pointerY * 0.11 + Math.sin(t * 1.1) * 0.025;
    let targetHeadRoll = Math.sin(t * 0.55) * 0.03;
    let targetTorsoPitch = 0.02 + breath * 0.015;
    let targetTorsoYaw = input.pointerX * 0.05;

    let targetLS_Pitch = 0.08 + breath * 0.02;
    let targetLS_Roll = 0.15;
    let targetLE_Pitch = -0.34;

    let targetRS_Pitch = 0.08 + breath * 0.02;
    let targetRS_Roll = -0.15;
    let targetRE_Pitch = -0.34;

    let targetBrowFurrow = 0.12;
    let targetEyeIntensity = 2.35;
    let targetCoreIntensity = 2.1 + breath * 0.25;
    let targetVioletSurge = 0.38;
    let targetHaloSpeed = 0.35;
    let targetJawOpen = 0;

    if (input.animState === 'speaking') {
      const talkCadence = Math.sin(t * 12.5) * 0.5 + 0.5;
      const syllableBoost = Math.sin(t * 21.0 + input.speechPulse * 1.3) * 0.3 + 0.7;
      const rawAmp = Math.max(0.28, Math.min(1, input.speechIntensity || 0.7));
      targetJawOpen = rawAmp * (0.45 + 0.55 * talkCadence * syllableBoost);

      targetHeadYaw = input.pointerX * 0.14 + Math.sin(t * 2.1) * 0.07;
      targetHeadPitch = -input.pointerY * 0.08 + Math.sin(t * 3.4) * 0.05;
      targetHeadRoll = Math.sin(t * 1.6) * 0.045;
      targetTorsoPitch = 0.04 + Math.sin(t * 2.2) * 0.02;

      // Natural expressive forearm/hand gestures while lecturing
      targetLS_Pitch = -0.24 + Math.sin(t * 2.7) * 0.12;
      targetLS_Roll = 0.22 + Math.cos(t * 2.0) * 0.05;
      targetLE_Pitch = -0.82 + Math.sin(t * 3.1) * 0.18;

      targetRS_Pitch = -0.34 + Math.cos(t * 2.4) * 0.14;
      targetRS_Roll = -0.24 - Math.sin(t * 2.2) * 0.06;
      targetRE_Pitch = -0.95 + Math.cos(t * 3.5) * 0.2;

      targetEyeIntensity = 2.75 + rawAmp * 0.9;
      targetCoreIntensity = 2.6 + rawAmp * 1.4;
      targetVioletSurge = 0.65;
      targetHaloSpeed = 0.8;
    } else if (input.animState === 'thinking') {
      // Thoughtful downward tilt + hand raised toward chin
      targetHeadYaw = -0.14 + Math.sin(t * 0.9) * 0.03;
      targetHeadPitch = 0.17 + Math.sin(t * 1.2) * 0.025;
      targetHeadRoll = 0.09;
      targetTorsoPitch = 0.05;
      targetTorsoYaw = -0.06;

      targetRS_Pitch = -0.78;
      targetRS_Roll = -0.08;
      targetRE_Pitch = -1.42 + Math.sin(t * 1.8) * 0.04;

      targetLS_Pitch = 0.12;
      targetLS_Roll = 0.16;
      targetLE_Pitch = -0.42;

      targetBrowFurrow = 0.24;
      targetEyeIntensity = 3.2 + Math.sin(t * 3.2) * 0.45;
      targetCoreIntensity = 2.7;
      targetVioletSurge = 0.85;
      targetHaloSpeed = 0.95;
    } else if (input.animState === 'happy') {
      // Heroic victory posture + raised gauntlet + energy surge
      targetHeadYaw = input.pointerX * 0.1 + Math.sin(t * 1.2) * 0.04;
      targetHeadPitch = -0.09;
      targetHeadRoll = -0.03;
      targetTorsoPitch = -0.04;

      targetRS_Pitch = -1.05 + Math.sin(t * 2.1) * 0.06;
      targetRS_Roll = -0.34;
      targetRE_Pitch = -0.68;

      targetLS_Pitch = -0.28;
      targetLS_Roll = 0.24;
      targetLE_Pitch = -0.62;

      targetBrowFurrow = -0.08;
      targetEyeIntensity = 3.4;
      targetCoreIntensity = 3.8 + Math.sin(t * 4.0) * 0.45;
      targetVioletSurge = 0.78;
      targetHaloSpeed = 1.35;
    } else if (input.animState === 'warning') {
      // Stern forward lean + furrowed brow + halt gesture
      targetHeadYaw = Math.sin(t * 5.0) * 0.02;
      targetHeadPitch = 0.08;
      targetHeadRoll = 0;
      targetTorsoPitch = 0.08;

      targetRS_Pitch = -0.68;
      targetRS_Roll = -0.2;
      targetRE_Pitch = -0.95;

      targetLS_Pitch = -0.45;
      targetLS_Roll = 0.22;
      targetLE_Pitch = -0.75;

      targetBrowFurrow = 0.44;
      targetEyeIntensity = 3.6 + Math.sin(t * 6.5) * 0.6;
      targetCoreIntensity = 3.1;
      targetVioletSurge = 1.05;
      targetHaloSpeed = 1.25;
    }

    // ------------------------------------------------------------------
    // Silky-Smooth Exponential Damping (frame-rate independent)
    // ------------------------------------------------------------------
    const d = THREE.MathUtils.damp;
    state.jawOpen = d(state.jawOpen, targetJawOpen, 18, dt);
    state.headYaw = d(state.headYaw, targetHeadYaw, 7, dt);
    state.headPitch = d(state.headPitch, targetHeadPitch, 7, dt);
    state.headRoll = d(state.headRoll, targetHeadRoll, 7, dt);
    state.torsoPitch = d(state.torsoPitch, targetTorsoPitch, 6, dt);
    state.torsoYaw = d(state.torsoYaw, targetTorsoYaw, 6, dt);

    state.leftShoulderPitch = d(state.leftShoulderPitch, targetLS_Pitch, 7.5, dt);
    state.leftShoulderRoll = d(state.leftShoulderRoll, targetLS_Roll, 7.5, dt);
    state.leftElbowPitch = d(state.leftElbowPitch, targetLE_Pitch, 8, dt);

    state.rightShoulderPitch = d(state.rightShoulderPitch, targetRS_Pitch, 7.5, dt);
    state.rightShoulderRoll = d(state.rightShoulderRoll, targetRS_Roll, 7.5, dt);
    state.rightElbowPitch = d(state.rightElbowPitch, targetRE_Pitch, 8, dt);

    state.browFurrow = d(state.browFurrow, targetBrowFurrow, 9, dt);
    state.eyeIntensity = d(state.eyeIntensity, targetEyeIntensity, 8, dt);
    state.coreIntensity = d(state.coreIntensity, targetCoreIntensity, 8, dt);
    state.violetSurge = d(state.violetSurge, targetVioletSurge, 6, dt);
    state.haloSpeed = d(state.haloSpeed, targetHaloSpeed, 5, dt);
    state.haloAngle += dt * state.haloSpeed;

    // ------------------------------------------------------------------
    // Apply Transforms & Dynamic Materials
    // ------------------------------------------------------------------
    this.upperBodyPivot.position.y = -0.62 + breath * 0.012;
    this.upperBodyPivot.rotation.set(state.torsoPitch, state.torsoYaw, 0);

    this.headPivot.rotation.set(state.headPitch, state.headYaw, state.headRoll);
    this.jawPivot.rotation.x = state.jawOpen * 0.28;
    this.jawPivot.position.y = 0.032 - state.jawOpen * 0.018;

    // Subtle eye glance tracking inside visor
    const eyeGlanceX = THREE.MathUtils.clamp(input.pointerX * 0.008, -0.01, 0.01);
    const eyeGlanceY = THREE.MathUtils.clamp(-input.pointerY * 0.004, -0.006, 0.006);
    this.leftEyePivot.position.set(-0.064 + eyeGlanceX, 0.118 + eyeGlanceY, 0.166);
    this.rightEyePivot.position.set(0.064 + eyeGlanceX, 0.118 + eyeGlanceY, 0.166);

    // Expressive angled brow ridges
    this.browLeftPivot.rotation.z = -state.browFurrow;
    this.browRightPivot.rotation.z = state.browFurrow;

    // Arms & gauntlets
    this.leftShoulderPivot.rotation.set(state.leftShoulderPitch, 0, state.leftShoulderRoll);
    this.leftElbowPivot.rotation.set(state.leftElbowPitch, 0, -0.08);
    this.rightShoulderPivot.rotation.set(state.rightShoulderPitch, 0, state.rightShoulderRoll);
    this.rightElbowPivot.rotation.set(state.rightElbowPitch, 0, 0.08);

    // Cloak shader uniforms & ambient sway
    this.cloakUniforms.uTime.value = t;
    this.cloakUniforms.uSurge.value = state.violetSurge;
    this.cloakPivot.rotation.x = Math.sin(t * 1.4) * 0.025 + state.torsoPitch * 0.4;

    // Rotating Temporal Astrolabe Halo & Energy Motes
    this.haloOuter.rotation.z = state.haloAngle;
    this.haloInner.rotation.z = -state.haloAngle * 1.45;
    this.motesPoints.rotation.y = state.haloAngle * 0.4;
    this.motesPoints.position.y = Math.sin(t * 1.1) * 0.04;

    // Luminous Eyes, Vocalizer, Hourglass Core & Warning Violet Shift
    const isWarning = input.animState === 'warning' || input.mood === 'warning';
    _colorA.set('#22d3ee');
    _colorB.set(isWarning ? '#a855f7' : '#38bdf8');
    this.eyeMat.emissive.copy(_colorA).lerp(_colorB, isWarning ? 0.35 : 0.0);
    this.eyeMat.emissiveIntensity = state.eyeIntensity;

    this.coreMat.emissiveIntensity = state.coreIntensity;
    this.chestLight.intensity = state.coreIntensity * 0.95;

    this.vocalizerMat.emissiveIntensity =
      input.animState === 'speaking' ? 0.9 + state.jawOpen * 2.5 : 0.45;

    this.violetTrimMat.emissiveIntensity = 1.0 + state.violetSurge * 1.1;
    this.cyanTrimMat.emissiveIntensity = 1.1 + state.coreIntensity * 0.35;
  }

  public dispose(): void {
    for (const d of this.disposables) {
      d.dispose();
    }
  }
}
