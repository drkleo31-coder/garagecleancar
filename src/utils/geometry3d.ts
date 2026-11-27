import type { InspectionZoneId } from '../data/catalog';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface Edge3D {
  from: number;
  to: number;
  group: 'body' | 'wheel' | 'hex' | 'accent';
  zone?: InspectionZoneId;
}

export interface ZoneCameraPreset {
  id: InspectionZoneId;
  label: string;
  subtitle: string;
  yaw: number;
  pitch: number;
  serviceIds: string[];
}

export const ZONE_PRESETS: ReadonlyArray<ZoneCameraPreset> = [
  {
    id: 'exterior',
    label: 'Pintura & Brilho',
    subtitle: 'Lavagem Técnica e Enceramento com proteção e reflexo espelhado',
    yaw: -0.58,
    pitch: 0.24,
    serviceIds: ['lavagem-tecnica', 'enceramento', 'lavagem-detalhada-motos'],
  },
  {
    id: 'farois',
    label: 'Faróis & Plásticos',
    subtitle: 'Restauração de Faróis e Revitalização de Plásticos externos',
    yaw: -0.18,
    pitch: 0.14,
    serviceIds: ['restauracao-farois', 'revitalizacao-plasticos'],
  },
  {
    id: 'motor',
    label: 'Cofre do Motor',
    subtitle: 'Lavagem de Motor técnica para Hatch, Sedan e SUV',
    yaw: 0.35,
    pitch: 0.42,
    serviceIds: ['lavagem-motor'],
  },
  {
    id: 'cabine',
    label: 'Cabine & Estofados',
    subtitle: 'Higienização de Estofados e Combos com Higienização Detalhada',
    yaw: -1.18,
    pitch: 0.32,
    serviceIds: [
      'higienizacao-estofados',
      'lavagem-tecnica-higienizacao-detalhada',
      'lavagem-detalhada-higienizacao-detalhada',
    ],
  },
];

export function rotatePoint3D(p: Vec3, yaw: number, pitch: number): Vec3 {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = p.y * cosP - z1 * sinP;
  const z2 = p.y * sinP + z1 * cosP;

  return { x: x1, y: y2, z: z2 };
}

export function projectPoint3D(
  p: Vec3,
  width: number,
  height: number,
  fov = 420,
  cameraDistance = 5.2,
): ProjectedPoint {
  const depth = Math.max(0.8, cameraDistance + p.z);
  const scale = fov / depth;
  return {
    x: width / 2 + p.x * scale,
    y: height / 2 + p.y * scale,
    z: p.z,
    scale,
  };
}

export interface StudioMesh3D {
  vertices: Vec3[];
  edges: Edge3D[];
  zoneAnchors: Record<InspectionZoneId, Vec3>;
}

/**
 * Generates a stylized sports-coupe wireframe & overhead hexagonal LED light rig
 * inspired directly by the Garage Clean Car logo and studio detailing bay.
 */
export function createStudioMesh3D(): StudioMesh3D {
  const vertices: Vec3[] = [];
  const edges: Edge3D[] = [];

  const pushVertex = (v: Vec3): number => {
    vertices.push(v);
    return vertices.length - 1;
  };

  // Sports coupe profile (symmetrical left/right half-width)
  // Coordinates: x = left/right (-1..1), y = vertical (negative = up), z = front/rear (negative = front)
  const profileStations: Array<{ z: number; yBottom: number; yBelt: number; yRoof: number | null; halfWidth: number; roofHalfWidth: number }> = [
    { z: -2.25, yBottom: 0.34, yBelt: 0.08, yRoof: null, halfWidth: 0.72, roofHalfWidth: 0 }, // Front splitter
    { z: -1.85, yBottom: 0.36, yBelt: -0.04, yRoof: null, halfWidth: 0.90, roofHalfWidth: 0 }, // Front fenders / headlights
    { z: -0.95, yBottom: 0.38, yBelt: -0.14, yRoof: -0.20, halfWidth: 0.94, roofHalfWidth: 0.72 }, // A-pillar base / hood end
    { z: -0.25, yBottom: 0.38, yBelt: -0.16, yRoof: -0.62, halfWidth: 0.96, roofHalfWidth: 0.64 }, // Cabin apex
    { z: 0.65, yBottom: 0.38, yBelt: -0.18, yRoof: -0.56, halfWidth: 0.98, roofHalfWidth: 0.62 }, // B/C-pillar taper
    { z: 1.55, yBottom: 0.36, yBelt: -0.12, yRoof: -0.22, halfWidth: 0.95, roofHalfWidth: 0.72 }, // Fastback tail
    { z: 2.15, yBottom: 0.32, yBelt: -0.06, yRoof: null, halfWidth: 0.84, roofHalfWidth: 0 }, // Rear diffuser
  ];

  const leftBottom: number[] = [];
  const rightBottom: number[] = [];
  const leftBelt: number[] = [];
  const rightBelt: number[] = [];
  const leftRoof: Array<number | null> = [];
  const rightRoof: Array<number | null> = [];

  for (const s of profileStations) {
    leftBottom.push(pushVertex({ x: -s.halfWidth, y: s.yBottom, z: s.z }));
    rightBottom.push(pushVertex({ x: s.halfWidth, y: s.yBottom, z: s.z }));
    leftBelt.push(pushVertex({ x: -s.halfWidth, y: s.yBelt, z: s.z }));
    rightBelt.push(pushVertex({ x: s.halfWidth, y: s.yBelt, z: s.z }));

    if (s.yRoof !== null) {
      leftRoof.push(pushVertex({ x: -s.roofHalfWidth, y: s.yRoof, z: s.z }));
      rightRoof.push(pushVertex({ x: s.roofHalfWidth, y: s.yRoof, z: s.z }));
    } else {
      leftRoof.push(null);
      rightRoof.push(null);
    }
  }

  // Longitudinal lines + cross ribs
  for (let i = 0; i < profileStations.length; i++) {
    // Vertical pillars / side walls
    edges.push({ from: leftBottom[i], to: leftBelt[i], group: 'body' });
    edges.push({ from: rightBottom[i], to: rightBelt[i], group: 'body' });

    // Cross bars at nose and tail
    if (i === 0 || i === profileStations.length - 1) {
      edges.push({ from: leftBottom[i], to: rightBottom[i], group: 'accent', zone: 'farois' });
      edges.push({ from: leftBelt[i], to: rightBelt[i], group: 'accent', zone: 'farois' });
    }
    if (i === 1) {
      edges.push({ from: leftBelt[i], to: rightBelt[i], group: 'accent', zone: 'motor' });
    }

    const lr = leftRoof[i];
    const rr = rightRoof[i];
    if (lr !== null && rr !== null) {
      edges.push({ from: leftBelt[i], to: lr, group: 'body', zone: 'cabine' });
      edges.push({ from: rightBelt[i], to: rr, group: 'body', zone: 'cabine' });
      edges.push({ from: lr, to: rr, group: 'body', zone: 'cabine' });
    }

    if (i > 0) {
      edges.push({ from: leftBottom[i - 1], to: leftBottom[i], group: 'body' });
      edges.push({ from: rightBottom[i - 1], to: rightBottom[i], group: 'body' });
      edges.push({ from: leftBelt[i - 1], to: leftBelt[i], group: 'accent', zone: 'exterior' });
      edges.push({ from: rightBelt[i - 1], to: rightBelt[i], group: 'accent', zone: 'exterior' });

      const prevLr = leftRoof[i - 1];
      const prevRr = rightRoof[i - 1];
      if (prevLr !== null && lr !== null && prevRr !== null && rr !== null) {
        edges.push({ from: prevLr, to: lr, group: 'body', zone: 'cabine' });
        edges.push({ from: prevRr, to: rr, group: 'body', zone: 'cabine' });
      }
    }
  }

  // Hood center crease (motor zone)
  const hoodFront = pushVertex({ x: 0, y: 0.04, z: -2.18 });
  const hoodMid = pushVertex({ x: 0, y: -0.10, z: -1.45 });
  const hoodRear = pushVertex({ x: 0, y: -0.20, z: -0.95 });
  edges.push({ from: hoodFront, to: hoodMid, group: 'accent', zone: 'motor' });
  edges.push({ from: hoodMid, to: hoodRear, group: 'accent', zone: 'motor' });

  // Headlight blades
  const lHeadOuter = pushVertex({ x: -0.84, y: -0.01, z: -1.98 });
  const lHeadInner = pushVertex({ x: -0.44, y: 0.03, z: -2.14 });
  const rHeadOuter = pushVertex({ x: 0.84, y: -0.01, z: -1.98 });
  const rHeadInner = pushVertex({ x: 0.44, y: 0.03, z: -2.14 });
  edges.push({ from: lHeadOuter, to: lHeadInner, group: 'accent', zone: 'farois' });
  edges.push({ from: rHeadOuter, to: rHeadInner, group: 'accent', zone: 'farois' });

  // 4 Wheels (12-segment rings)
  const wheelPositions = [
    { x: -0.96, y: 0.34, z: -1.36 },
    { x: 0.96, y: 0.34, z: -1.36 },
    { x: -0.98, y: 0.34, z: 1.28 },
    { x: 0.98, y: 0.34, z: 1.28 },
  ];
  const segments = 12;
  const wheelRadius = 0.34;
  for (const wp of wheelPositions) {
    const ringStart = vertices.length;
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * Math.PI * 2;
      pushVertex({
        x: wp.x,
        y: wp.y + Math.sin(a) * wheelRadius,
        z: wp.z + Math.cos(a) * wheelRadius,
      });
    }
    for (let s = 0; s < segments; s++) {
      edges.push({
        from: ringStart + s,
        to: ringStart + ((s + 1) % segments),
        group: 'wheel',
      });
    }
  }

  // Overhead Hexagonal Studio LED Rig (matching the detailing studio ceiling in the video!)
  const hexCenters = [
    { x: -0.95, y: -1.35, z: -0.75, r: 0.56 },
    { x: 0.95, y: -1.35, z: -0.75, r: 0.56 },
    { x: 0, y: -1.35, z: 0.15, r: 0.62 },
    { x: -0.95, y: -1.35, z: 1.05, r: 0.56 },
    { x: 0.95, y: -1.35, z: 1.05, r: 0.56 },
  ];
  for (const hc of hexCenters) {
    const hexStart = vertices.length;
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2 + Math.PI / 6;
      pushVertex({
        x: hc.x + Math.cos(a) * hc.r,
        y: hc.y,
        z: hc.z + Math.sin(a) * hc.r,
      });
    }
    for (let s = 0; s < 6; s++) {
      edges.push({
        from: hexStart + s,
        to: hexStart + ((s + 1) % 6),
        group: 'hex',
      });
    }
  }

  return {
    vertices,
    edges,
    zoneAnchors: {
      exterior: { x: 0.94, y: -0.18, z: 0.2 },
      farois: { x: 0, y: 0.02, z: -2.1 },
      motor: { x: 0, y: -0.12, z: -1.5 },
      cabine: { x: 0, y: -0.45, z: 0.15 },
    },
  };
}
