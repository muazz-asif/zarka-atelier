import * as THREE from 'three';
import {
  createFabricTextures,
  createZardoziStripTexture,
  type FabricWeave,
} from './proceduralTextures';

export type GarmentSilhouette = 'sherwani' | 'kurta' | 'peshwas' | 'jacket';

export interface GarmentBuildResult {
  group: THREE.Group;
  drapeMeshes: THREE.Mesh[];
  dispose: () => void;
}

/**
 * Helper to create a sculpted garment torso shell using lofted radial rings
 * with realistic anatomical chest/waist taper, elliptical front-back flatness,
 * and subtle fabric fold waves.
 */
function createSculptedTorsoGeometry(
  profile: Array<{ y: number; rx: number; rz: number; foldAmp?: number; foldFreq?: number }>,
  radialSegments = 48
): THREE.BufferGeometry {
  const rings = profile.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < rings; i++) {
    const p = profile[i];
    const v = i / (rings - 1);
    const foldAmp = p.foldAmp ?? 0.008;
    const foldFreq = p.foldFreq ?? 8;

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      // Gentle natural fabric pleats stronger toward sides & lower hem
      const fold = Math.sin(theta * foldFreq + i * 0.12) * foldAmp;
      // Slight chest contour on front (sin(theta) > 0)
      const chestBulge = Math.sin(theta) > 0 ? Math.sin(theta) * 0.015 : 0;
      const x = Math.cos(theta) * (p.rx + fold);
      const z = Math.sin(theta) * (p.rz + fold * 0.8 + chestBulge);

      positions.push(x, p.y, z);
      uvs.push(u, v);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = a + stride;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, c, b);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper to create a curved tailored sleeve along a smooth CatmullRomCurve3.
 */
function createTailoredSleeve(
  side: -1 | 1,
  shoulderY: number,
  shoulderX: number,
  length: number,
  material: THREE.Material,
  cuffMaterial: THREE.Material
): { group: THREE.Group; disposables: THREE.BufferGeometry[] } {
  const g = new THREE.Group();
  const disposables: THREE.BufferGeometry[] = [];

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * shoulderX, shoulderY, 0.0),
    new THREE.Vector3(side * (shoulderX + 0.11), shoulderY - length * 0.25, 0.015),
    new THREE.Vector3(side * (shoulderX + 0.18), shoulderY - length * 0.58, 0.055),
    new THREE.Vector3(side * (shoulderX + 0.2), shoulderY - length, 0.105),
  ]);

  // Build tapered sleeve geometry manually along Frenet frames
  const tubularSegments = 20;
  const radialSegments = 18;
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);
    const radius = THREE.MathUtils.lerp(0.108, 0.068, Math.pow(t, 0.85));

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      const crease = Math.sin(t * Math.PI * 4) * 0.004 * (1 - t * 0.3);
      const vx = P.x + (radius + crease) * (cos * N.x + sin * B.x);
      const vy = P.y + (radius + crease) * (cos * N.y + sin * B.y);
      const vz = P.z + (radius + crease) * (cos * N.z + sin * B.z);
      positions.push(vx, vy, vz);
      uvs.push(u, t);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = a + stride;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, c);
      indices.push(a, c, d);
    }
  }

  const sleeveGeo = new THREE.BufferGeometry();
  sleeveGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  sleeveGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  sleeveGeo.setIndex(indices);
  sleeveGeo.computeVertexNormals();
  disposables.push(sleeveGeo);

  const sleeveMesh = new THREE.Mesh(sleeveGeo, material);
  sleeveMesh.castShadow = true;
  sleeveMesh.receiveShadow = true;
  g.add(sleeveMesh);

  // Embroidered cuff band
  const cuffEnd = curve.getPointAt(0.96);
  const cuffTan = curve.getTangentAt(0.96);
  const cuffGeo = new THREE.CylinderGeometry(0.071, 0.073, 0.055, 20, 1, false);
  disposables.push(cuffGeo);
  const cuffMesh = new THREE.Mesh(cuffGeo, cuffMaterial);
  cuffMesh.position.copy(cuffEnd);
  cuffMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), cuffTan);
  cuffMesh.castShadow = true;
  g.add(cuffMesh);

  return { group: g, disposables };
}

/**
 * Builds a complete multi-part composite Pakistani luxury garment mounted
 * flush on a walnut-and-brushed-brass studio tailoring plinth at y = 0.
 */
export function buildGarmentModel(
  silhouette: GarmentSilhouette,
  colorHex: string,
  weave: FabricWeave,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): GarmentBuildResult {
  const root = new THREE.Group();
  const drapeMeshes: THREE.Mesh[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textureDisposers: Array<() => void> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Determine metallic zari accent complementing fabric lightness
  const parsedColor = new THREE.Color(colorHex);
  const luma = parsedColor.r * 0.299 + parsedColor.g * 0.587 + parsedColor.b * 0.114;
  const zariHex = luma > 0.68 ? '#9E7333' : '#D5AA66';
  const secondaryHex = luma > 0.5 ? '#1B1A18' : '#ECE8DF';

  const fabricTex = createFabricTextures(colorHex, weave, maxAnisotropy, {
    zariTrim: silhouette === 'peshwas' || silhouette === 'kurta',
    trimColorHex: zariHex,
  });
  textureDisposers.push(fabricTex.dispose);

  const zariTex = createZardoziStripTexture(colorHex, zariHex, maxAnisotropy);
  textureDisposers.push(zariTex.dispose);

  const mainMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: fabricTex.map,
      bumpMap: fabricTex.bumpMap,
      bumpScale: weave === 'velvet' ? 0.015 : 0.008,
      roughnessMap: fabricTex.roughnessMap,
      roughness: weave === 'velvet' ? 0.92 : weave === 'raw-silk' ? 0.62 : 0.78,
      metalness: weave === 'raw-silk' ? 0.08 : 0.02,
      sheen: weave === 'velvet' ? 0.9 : 0.55,
      sheenRoughness: weave === 'velvet' ? 0.35 : 0.55,
      sheenColor: new THREE.Color(colorHex).lerp(new THREE.Color('#fff5e0'), 0.35),
      side: THREE.DoubleSide,
    })
  );

  const zariMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: zariTex.map,
      bumpMap: zariTex.bumpMap,
      bumpScale: 0.018,
      roughnessMap: zariTex.roughnessMap,
      roughness: 0.38,
      metalness: 0.58,
      side: THREE.DoubleSide,
    })
  );

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc99c52,
      metalness: 0.94,
      roughness: 0.22,
      anisotropy: isSoftwareGl ? 0 : 0.6,
    })
  );

  const innerDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: secondaryHex,
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.DoubleSide,
    })
  );

  const walnutMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x261d17,
      roughness: 0.52,
      metalness: 0.08,
    })
  );

  // ── 1. Atelier Plinth & Brass Stand (grounded flush at y = 0) ──────────────
  const standBaseGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.46, 0.045, 48));
  const standBase = new THREE.Mesh(standBaseGeo, walnutMat);
  standBase.position.y = 0.0225;
  standBase.receiveShadow = true;
  standBase.castShadow = true;
  root.add(standBase);

  const brassRingGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.008, 12, 64));
  const brassRing = new THREE.Mesh(brassRingGeo, brassMat);
  brassRing.rotation.x = Math.PI / 2;
  brassRing.position.y = 0.045;
  root.add(brassRing);

  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.02, 1.32, 16));
  const pole = new THREE.Mesh(poleGeo, brassMat);
  pole.position.y = 0.045 + 0.66;
  pole.castShadow = true;
  root.add(pole);

  // Finial cap at neck top
  const finialGeo = trackGeo(new THREE.SphereGeometry(0.042, 24, 16));
  const finial = new THREE.Mesh(finialGeo, walnutMat);
  finial.scale.set(1, 1.25, 1);
  finial.position.y = silhouette === 'peshwas' ? 1.88 : 1.82;
  finial.castShadow = true;
  root.add(finial);

  const neckCollarCapGeo = trackGeo(new THREE.TorusGeometry(0.044, 0.008, 10, 28));
  const neckCap = new THREE.Mesh(neckCollarCapGeo, brassMat);
  neckCap.rotation.x = Math.PI / 2;
  neckCap.position.y = (silhouette === 'peshwas' ? 1.88 : 1.82) - 0.045;
  root.add(neckCap);

  // ── 2. Sculpted Garment Body (per silhouette) ──────────────────────────────
  const garmentGroup = new THREE.Group();
  root.add(garmentGroup);

  if (silhouette === 'peshwas') {
    // Luxury flared Pakistani Anarkali / Peshwas gown with pleated skirt + organza dupatta
    const bodyGeo = trackGeo(
      createSculptedTorsoGeometry(
        [
          { y: 0.24, rx: 0.48, rz: 0.42, foldAmp: 0.036, foldFreq: 14 },
          { y: 0.48, rx: 0.40, rz: 0.34, foldAmp: 0.028, foldFreq: 14 },
          { y: 0.78, rx: 0.31, rz: 0.26, foldAmp: 0.018, foldFreq: 14 },
          { y: 1.08, rx: 0.21, rz: 0.16, foldAmp: 0.008, foldFreq: 12 },
          { y: 1.22, rx: 0.195, rz: 0.145, foldAmp: 0.004, foldFreq: 10 },
          { y: 1.44, rx: 0.245, rz: 0.165, foldAmp: 0.004, foldFreq: 8 },
          { y: 1.66, rx: 0.255, rz: 0.135, foldAmp: 0.002, foldFreq: 8 },
          { y: 1.76, rx: 0.105, rz: 0.095, foldAmp: 0.0, foldFreq: 8 },
        ],
        60
      )
    );
    const body = new THREE.Mesh(bodyGeo, mainMat);
    body.castShadow = true;
    body.receiveShadow = true;
    garmentGroup.add(body);
    drapeMeshes.push(body);

    // Waist embroidered zari belt
    const beltGeo = trackGeo(new THREE.TorusGeometry(0.195, 0.022, 12, 48));
    const belt = new THREE.Mesh(beltGeo, zariMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.02, 0.78, 1);
    belt.position.y = 1.19;
    garmentGroup.add(belt);

    // Scalloped neckline embroidery ring
    const neckGeo = trackGeo(new THREE.TorusGeometry(0.115, 0.018, 12, 40));
    const neckTrim = new THREE.Mesh(neckGeo, zariMat);
    neckTrim.rotation.x = Math.PI / 2 + 0.18;
    neckTrim.position.set(0, 1.73, 0.02);
    garmentGroup.add(neckTrim);

    // Draped translucent organza dupatta sweeping across shoulder & chest
    const dupattaMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(colorHex).lerp(new THREE.Color('#f7f0df'), 0.22),
        roughness: 0.45,
        metalness: 0.1,
        transparent: true,
        opacity: 0.56,
        sheen: 0.85,
        sheenColor: new THREE.Color(zariHex),
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    const dupattaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.27, 1.69, -0.05),
      new THREE.Vector3(-0.18, 1.56, 0.19),
      new THREE.Vector3(0.05, 1.32, 0.24),
      new THREE.Vector3(0.28, 1.02, 0.19),
      new THREE.Vector3(0.36, 0.62, 0.12),
      new THREE.Vector3(0.38, 0.34, 0.06),
    ]);
    const dupattaGeo = trackGeo(new THREE.TubeGeometry(dupattaCurve, 36, 0.095, 10, false));
    // Flatten tube into flowing scarf ribbon
    const dPos = dupattaGeo.attributes.position;
    for (let i = 0; i < dPos.count; i++) {
      const z = dPos.getZ(i);
      const y = dPos.getY(i);
      dPos.setZ(i, z * 0.82 + Math.sin(y * 7.5) * 0.018);
    }
    dupattaGeo.computeVertexNormals();
    const dupatta = new THREE.Mesh(dupattaGeo, dupattaMat);
    dupatta.renderOrder = 2;
    garmentGroup.add(dupatta);
    drapeMeshes.push(dupatta);

    // Sleeves
    for (const side of [-1, 1] as const) {
      const sleeve = createTailoredSleeve(side, 1.63, 0.22, 0.66, mainMat, zariMat);
      sleeve.disposables.forEach((d) => geometries.push(d));
      garmentGroup.add(sleeve.group);
    }
  } else if (silhouette === 'sherwani') {
    // Inner peeking kurta hem beneath sherwani coat
    const innerKurtaGeo = trackGeo(
      createSculptedTorsoGeometry(
        [
          { y: 0.38, rx: 0.255, rz: 0.185, foldAmp: 0.012, foldFreq: 10 },
          { y: 0.62, rx: 0.245, rz: 0.175, foldAmp: 0.008, foldFreq: 10 },
        ],
        36
      )
    );
    const innerKurta = new THREE.Mesh(innerKurtaGeo, innerDarkMat);
    innerKurta.castShadow = true;
    garmentGroup.add(innerKurta);

    // Sculpted long sherwani shell
    const bodyGeo = trackGeo(
      createSculptedTorsoGeometry(
        [
          { y: 0.54, rx: 0.295, rz: 0.205, foldAmp: 0.011, foldFreq: 10 },
          { y: 0.78, rx: 0.268, rz: 0.185, foldAmp: 0.007, foldFreq: 10 },
          { y: 1.05, rx: 0.24, rz: 0.165, foldAmp: 0.005, foldFreq: 8 },
          { y: 1.24, rx: 0.23, rz: 0.16, foldAmp: 0.003, foldFreq: 8 },
          { y: 1.46, rx: 0.285, rz: 0.185, foldAmp: 0.003, foldFreq: 8 },
          { y: 1.65, rx: 0.295, rz: 0.15, foldAmp: 0.002, foldFreq: 8 },
          { y: 1.72, rx: 0.105, rz: 0.095, foldAmp: 0.0, foldFreq: 8 },
        ],
        48
      )
    );
    const body = new THREE.Mesh(bodyGeo, mainMat);
    body.castShadow = true;
    body.receiveShadow = true;
    garmentGroup.add(body);
    drapeMeshes.push(body);

    // Mandarin collar with dense zardozi embroidery
    const collarGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.108, 0.072, 32, 1, true));
    const collar = new THREE.Mesh(collarGeo, zariMat);
    collar.position.set(0, 1.73, 0.004);
    collar.castShadow = true;
    garmentGroup.add(collar);

    // Front embroidered placket strip
    const placketGeo = trackGeo(new THREE.BoxGeometry(0.068, 0.74, 0.025));
    const placket = new THREE.Mesh(placketGeo, zariMat);
    placket.position.set(0, 1.32, 0.182);
    placket.rotation.x = -0.025;
    garmentGroup.add(placket);

    // Brass turned buttons along front closure
    const btnGeo = trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.014, 16));
    for (let i = 0; i < 7; i++) {
      const btn = new THREE.Mesh(btnGeo, brassMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, 1.65 - i * 0.095, 0.197 + (i < 2 ? -0.005 : 0.0));
      garmentGroup.add(btn);
    }

    // Pocket square & brass welt trim
    const pocketGeo = trackGeo(new THREE.BoxGeometry(0.088, 0.018, 0.018));
    const pocket = new THREE.Mesh(pocketGeo, brassMat);
    pocket.position.set(0.115, 1.44, 0.176);
    pocket.rotation.y = 0.25;
    garmentGroup.add(pocket);

    const silkSquareGeo = trackGeo(new THREE.ConeGeometry(0.028, 0.055, 4));
    const silkSquare = new THREE.Mesh(silkSquareGeo, innerDarkMat);
    silkSquare.position.set(0.115, 1.472, 0.178);
    silkSquare.rotation.z = 0.2;
    garmentGroup.add(silkSquare);

    // Tailored sleeves with zardozi cuffs
    for (const side of [-1, 1] as const) {
      const sleeve = createTailoredSleeve(side, 1.61, 0.26, 0.65, mainMat, zariMat);
      sleeve.disposables.forEach((d) => geometries.push(d));
      garmentGroup.add(sleeve.group);
    }
  } else if (silhouette === 'jacket') {
    // Structured Prince Coat / Fusion Blazer
    const bodyGeo = trackGeo(
      createSculptedTorsoGeometry(
        [
          { y: 0.78, rx: 0.285, rz: 0.192, foldAmp: 0.005, foldFreq: 8 },
          { y: 0.98, rx: 0.26, rz: 0.176, foldAmp: 0.004, foldFreq: 8 },
          { y: 1.18, rx: 0.242, rz: 0.168, foldAmp: 0.003, foldFreq: 8 },
          { y: 1.42, rx: 0.295, rz: 0.192, foldAmp: 0.002, foldFreq: 8 },
          { y: 1.64, rx: 0.312, rz: 0.155, foldAmp: 0.001, foldFreq: 8 },
          { y: 1.72, rx: 0.112, rz: 0.098, foldAmp: 0.0, foldFreq: 8 },
        ],
        48
      )
    );
    const body = new THREE.Mesh(bodyGeo, mainMat);
    body.castShadow = true;
    body.receiveShadow = true;
    garmentGroup.add(body);
    drapeMeshes.push(body);

    // Peaked blazer lapels (ExtrudeGeometry)
    const lapelShape = new THREE.Shape();
    lapelShape.moveTo(0, 0);
    lapelShape.lineTo(0.088, 0.16);
    lapelShape.lineTo(0.055, 0.31);
    lapelShape.lineTo(0.092, 0.35);
    lapelShape.lineTo(0.01, 0.42);
    lapelShape.lineTo(-0.01, 0.05);
    lapelShape.closePath();

    const lapelGeo = trackGeo(
      new THREE.ExtrudeGeometry(lapelShape, {
        depth: 0.018,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.004,
        bevelSegments: 2,
      })
    );

    for (const side of [-1, 1] as const) {
      const lapel = new THREE.Mesh(lapelGeo, innerDarkMat);
      lapel.position.set(side * 0.012, 1.29, 0.175);
      lapel.scale.x = side;
      lapel.rotation.y = side * -0.18;
      lapel.rotation.x = -0.05;
      lapel.castShadow = true;
      garmentGroup.add(lapel);
    }

    // Inner dark kurta band collar peek
    const collarGeo = trackGeo(new THREE.CylinderGeometry(0.092, 0.102, 0.068, 28, 1, true));
    const collar = new THREE.Mesh(collarGeo, innerDarkMat);
    collar.position.set(0, 1.728, 0.005);
    garmentGroup.add(collar);

    // Double-breasted antique brass button array
    const btnGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.014, 18));
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const btn = new THREE.Mesh(btnGeo, brassMat);
        btn.rotation.x = Math.PI / 2;
        btn.position.set(side * 0.058, 1.26 - i * 0.115, 0.193);
        garmentGroup.add(btn);
      }
    }

    // Tailored sleeves with triple brass cuff buttons
    for (const side of [-1, 1] as const) {
      const sleeve = createTailoredSleeve(side, 1.61, 0.275, 0.64, mainMat, innerDarkMat);
      sleeve.disposables.forEach((d) => geometries.push(d));
      garmentGroup.add(sleeve.group);
    }
  } else {
    // Contemporary Pakistani Embroidered Kurta / Kameez
    const bodyGeo = trackGeo(
      createSculptedTorsoGeometry(
        [
          { y: 0.44, rx: 0.315, rz: 0.215, foldAmp: 0.019, foldFreq: 12 },
          { y: 0.72, rx: 0.278, rz: 0.192, foldAmp: 0.014, foldFreq: 12 },
          { y: 1.04, rx: 0.242, rz: 0.168, foldAmp: 0.008, foldFreq: 10 },
          { y: 1.32, rx: 0.245, rz: 0.168, foldAmp: 0.004, foldFreq: 8 },
          { y: 1.56, rx: 0.278, rz: 0.162, foldAmp: 0.003, foldFreq: 8 },
          { y: 1.68, rx: 0.268, rz: 0.132, foldAmp: 0.002, foldFreq: 8 },
          { y: 1.74, rx: 0.102, rz: 0.092, foldAmp: 0.0, foldFreq: 8 },
        ],
        52
      )
    );
    const body = new THREE.Mesh(bodyGeo, mainMat);
    body.castShadow = true;
    body.receiveShadow = true;
    garmentGroup.add(body);
    drapeMeshes.push(body);

    // Mandarin band collar
    const collarGeo = trackGeo(new THREE.CylinderGeometry(0.094, 0.104, 0.056, 32, 1, true));
    const collar = new THREE.Mesh(collarGeo, zariMat);
    collar.position.set(0, 1.74, 0.005);
    garmentGroup.add(collar);

    // Embroidered vertical kurta placket
    const placketGeo = trackGeo(new THREE.BoxGeometry(0.082, 0.46, 0.02));
    const placket = new THREE.Mesh(placketGeo, zariMat);
    placket.position.set(0, 1.48, 0.17);
    garmentGroup.add(placket);

    // Small pearl/brass kurta buttons
    const btnGeo = trackGeo(new THREE.SphereGeometry(0.01, 12, 10));
    for (let i = 0; i < 4; i++) {
      const btn = new THREE.Mesh(btnGeo, brassMat);
      btn.position.set(0, 1.65 - i * 0.072, 0.184);
      garmentGroup.add(btn);
    }

    // Subtle hem zari border band
    const hemGeo = trackGeo(new THREE.TorusGeometry(0.285, 0.014, 10, 56));
    const hem = new THREE.Mesh(hemGeo, zariMat);
    hem.rotation.x = Math.PI / 2;
    hem.scale.set(1.09, 0.75, 1);
    hem.position.y = 0.46;
    garmentGroup.add(hem);

    for (const side of [-1, 1] as const) {
      const sleeve = createTailoredSleeve(side, 1.63, 0.245, 0.62, mainMat, zariMat);
      sleeve.disposables.forEach((d) => geometries.push(d));
      garmentGroup.add(sleeve.group);
    }
  }

  return {
    group: root,
    drapeMeshes,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textureDisposers.forEach((fn) => fn());
    },
  };
}
