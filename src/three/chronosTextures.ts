import * as THREE from 'three';

export interface ChronosProceduralTextures {
  titaniumAlbedo: THREE.CanvasTexture;
  titaniumRoughness: THREE.CanvasTexture;
  carbonAlbedo: THREE.CanvasTexture;
  carbonBump: THREE.CanvasTexture;
  cloakWeave: THREE.CanvasTexture;
  energyParticle: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to create 2D canvas for procedural texture.');
  }
  return [canvas, ctx];
}

export function createChronosProceduralTextures(
  maxAnisotropy: number
): ChronosProceduralTextures {
  const anisotropy = Math.max(1, Math.min(8, maxAnisotropy));

  // 1. Brushed Silver-Gunmetal Titanium Albedo (sRGB)
  const [tiCanvas, tiCtx] = createCanvas(256);
  const tiGrad = tiCtx.createLinearGradient(0, 0, 256, 256);
  tiGrad.addColorStop(0, '#9aa8bc');
  tiGrad.addColorStop(0.35, '#59677b');
  tiGrad.addColorStop(0.7, '#7c8ba1');
  tiGrad.addColorStop(1, '#394659');
  tiCtx.fillStyle = tiGrad;
  tiCtx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const alpha = ((y * 37) % 19) / 190;
    tiCtx.fillStyle = y % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(10,16,28,${alpha})`;
    tiCtx.fillRect(0, y, 256, 1);
  }
  // Subtle micro panel seam lines
  tiCtx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
  tiCtx.lineWidth = 1.5;
  tiCtx.strokeRect(12, 12, 232, 232);
  tiCtx.beginPath();
  tiCtx.moveTo(0, 128);
  tiCtx.lineTo(256, 128);
  tiCtx.stroke();

  const titaniumAlbedo = new THREE.CanvasTexture(tiCanvas);
  titaniumAlbedo.colorSpace = THREE.SRGBColorSpace;
  titaniumAlbedo.wrapS = THREE.RepeatWrapping;
  titaniumAlbedo.wrapT = THREE.RepeatWrapping;
  titaniumAlbedo.anisotropy = anisotropy;

  // 2. Brushed Titanium Roughness (linear)
  const [tiRoughCanvas, tiRoughCtx] = createCanvas(256);
  tiRoughCtx.fillStyle = '#3c3c3c';
  tiRoughCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 44 + ((y * 53) % 36);
    tiRoughCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    tiRoughCtx.fillRect(0, y, 256, 1);
  }
  const titaniumRoughness = new THREE.CanvasTexture(tiRoughCanvas);
  titaniumRoughness.wrapS = THREE.RepeatWrapping;
  titaniumRoughness.wrapT = THREE.RepeatWrapping;
  titaniumRoughness.anisotropy = anisotropy;

  // 3. Obsidian Carbon-Weave Armor Albedo (sRGB)
  const [carbCanvas, carbCtx] = createCanvas(128);
  carbCtx.fillStyle = '#0e1526';
  carbCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      carbCtx.fillStyle = alt ? '#162038' : '#0a101e';
      carbCtx.fillRect(x, y, 7, 7);
      carbCtx.fillStyle = 'rgba(148, 163, 184, 0.06)';
      carbCtx.fillRect(x, y, 3, 3);
    }
  }
  const carbonAlbedo = new THREE.CanvasTexture(carbCanvas);
  carbonAlbedo.colorSpace = THREE.SRGBColorSpace;
  carbonAlbedo.wrapS = THREE.RepeatWrapping;
  carbonAlbedo.wrapT = THREE.RepeatWrapping;
  carbonAlbedo.repeat.set(4, 4);
  carbonAlbedo.anisotropy = anisotropy;

  // 4. Carbon-Weave Bump Map (linear)
  const [bumpCanvas, bumpCtx] = createCanvas(128);
  bumpCtx.fillStyle = '#606060';
  bumpCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      bumpCtx.fillStyle = alt ? '#a8a8a8' : '#404040';
      bumpCtx.fillRect(x + 1, y + 1, 6, 6);
    }
  }
  const carbonBump = new THREE.CanvasTexture(bumpCanvas);
  carbonBump.wrapS = THREE.RepeatWrapping;
  carbonBump.wrapT = THREE.RepeatWrapping;
  carbonBump.repeat.set(4, 4);
  carbonBump.anisotropy = anisotropy;

  // 5. Dark Cloak Silk-Armor Weave (sRGB)
  const [cloakCanvas, cloakCtx] = createCanvas(256);
  const clGrad = cloakCtx.createLinearGradient(0, 0, 0, 256);
  clGrad.addColorStop(0, '#0a0f24');
  clGrad.addColorStop(0.55, '#090b1a');
  clGrad.addColorStop(1, '#1a1038');
  cloakCtx.fillStyle = clGrad;
  cloakCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) {
    cloakCtx.fillStyle =
      i % 8 === 0 ? 'rgba(139, 92, 246, 0.05)' : 'rgba(56, 189, 248, 0.03)';
    cloakCtx.fillRect(i, 0, 1, 256);
  }
  const cloakWeave = new THREE.CanvasTexture(cloakCanvas);
  cloakWeave.colorSpace = THREE.SRGBColorSpace;
  cloakWeave.wrapS = THREE.RepeatWrapping;
  cloakWeave.wrapT = THREE.RepeatWrapping;
  cloakWeave.anisotropy = anisotropy;

  // 6. Soft Radial Glow Sprite for Temporal Particles
  const [partCanvas, partCtx] = createCanvas(64);
  const pGrad = partCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  pGrad.addColorStop(0, 'rgba(255,255,255,1)');
  pGrad.addColorStop(0.3, 'rgba(125,211,252,0.8)');
  pGrad.addColorStop(0.7, 'rgba(168,85,247,0.22)');
  pGrad.addColorStop(1, 'rgba(0,0,0,0)');
  partCtx.fillStyle = pGrad;
  partCtx.fillRect(0, 0, 64, 64);
  const energyParticle = new THREE.CanvasTexture(partCanvas);
  energyParticle.colorSpace = THREE.SRGBColorSpace;

  return {
    titaniumAlbedo,
    titaniumRoughness,
    carbonAlbedo,
    carbonBump,
    cloakWeave,
    energyParticle,
    dispose: () => {
      titaniumAlbedo.dispose();
      titaniumRoughness.dispose();
      carbonAlbedo.dispose();
      carbonBump.dispose();
      cloakWeave.dispose();
      energyParticle.dispose();
    },
  };
}
