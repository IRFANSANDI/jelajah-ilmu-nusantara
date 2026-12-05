// Mathematical terrain, river, road, bridge, island shape, and collider definitions for Pulau Petualangan Nusantara

export const ISLAND_RADIUS = 72;
export const GRADE1_WORLD_RADIUS = 155;
export const WATER_LEVEL = -0.35;

export const LINEAR_STATION_XS = [-114, -82, -50, -4, 42, 68, 92, 116] as const;
export const GRADE4_STATION_XS = [-114, -82, 10, 40, 62, 82, 100, 118] as const;

export function getLinearStationXs(grade = 1): readonly number[] {
  if (grade === 1) return [-112, -76, -40, 0, 42, 78, 114];
  if (grade === 4) return GRADE4_STATION_XS;
  return LINEAR_STATION_XS;
}

/**
 * Distinct winding / curved / sloped main road centerline Z(x) per grade.
 * Grade 1 stays strictly at z = 0 to preserve its existing straight-road Negeri Pelangi layout.
 */
export function getRoadCenterZ(x: number, grade = 1): number {
  if (grade === 1) return 0;
  if (grade === 2) {
    // Desa Ceria: gentle scenic valley S-curve
    return Math.sin(x * 0.032) * 10.5;
  }
  if (grade === 3) {
    // Hutan Misteri: deep-forest sweeping crescent trail
    return Math.cos(x * 0.026) * 11.5 - 1.5;
  }
  if (grade === 4) {
    // Pulau Teka-Teki: twin-island archipelago route passing cleanly through bridge at (21, 0)
    return Math.sin((x - 21) * 0.028) * 11.5;
  }
  if (grade === 5) {
    // Laboratorium Ilmuwan Muda: sleek scientific campus boulevard
    return -Math.sin((x + 15) * 0.025) * 6.5;
  }
  if (grade === 6) {
    // Kerajaan Penjaga Ilmu: grand royal promenade & moat causeway
    return Math.cos((x - 10) * 0.024) * 8.0 - 2.5;
  }
  return 0;
}

/**
 * Approximate road tangent angle (radians around Y) so arches and signposts face along the path.
 */
export function getRoadTangentYaw(x: number, grade = 1): number {
  const dz = getRoadCenterZ(x + 1.0, grade) - getRoadCenterZ(x - 1.0, grade);
  return -Math.atan2(dz, 2.0);
}

export function getStationCoords(grade = 1): Array<{ bab: number; x: number; z: number }> {
  const xs = getLinearStationXs(grade);
  return xs.map((x, idx) => ({
    bab: idx + 1,
    x,
    z: getRoadCenterZ(x, grade),
  }));
}

export function getPlaygroundAnchor(grade = 1): { x: number; z: number } {
  if (grade === 1) return { x: -18, z: 28 };
  if (grade === 2) return { x: -26, z: 26 };
  if (grade === 3) return { x: -26, z: 26 };
  if (grade === 4) return { x: -36, z: 24 };
  if (grade === 5) return { x: -26, z: 23 };
  return { x: -26, z: 24 };
}

export function getPlaygroundAnchorX(grade = 1): number {
  return getPlaygroundAnchor(grade).x;
}

export function getIslandRadius(_grade = 1): number {
  return GRADE1_WORLD_RADIUS;
}

export interface BridgeBounds {
  centerX: number;
  centerZ: number;
  halfWidthX: number;
  halfLengthZ: number;
  deckHeight: number;
}

// Grade 1 bridge (unchanged)
export const GRADE1_BRIDGE: BridgeBounds = {
  centerX: 21,
  centerZ: 0,
  halfWidthX: 6.2,
  halfLengthZ: 2.6,
  deckHeight: 0.92,
};

// Grade 2 Desa Ceria bridge aligned with curved valley road at x = 21
export const GRADE2_BRIDGE: BridgeBounds = {
  centerX: 21,
  centerZ: getRoadCenterZ(21, 2),
  halfWidthX: 6.6,
  halfLengthZ: 2.8,
  deckHeight: 0.96,
};

// Grade 3 Hutan Misteri rustic timber-rope bridge aligned with jungle road at x = 21
export const GRADE3_BRIDGE: BridgeBounds = {
  centerX: 21,
  centerZ: getRoadCenterZ(21, 3),
  halfWidthX: 6.6,
  halfLengthZ: 2.8,
  deckHeight: 0.96,
};

// Grade 4 Pulau Teka-Teki Mechanical Drawbridge spanning wide archipelago strait at (21, 0)
export const GRADE4_BRIDGE: BridgeBounds = {
  centerX: 21,
  centerZ: getRoadCenterZ(21, 4),
  halfWidthX: 7.4,
  halfLengthZ: 2.8,
  deckHeight: 1.05,
};

// Grade 5 Eco-Tech Campus bridge aligned with campus avenue at x = 21
export const GRADE5_BRIDGE: BridgeBounds = {
  centerX: 21,
  centerZ: getRoadCenterZ(21, 5),
  halfWidthX: 6.6,
  halfLengthZ: 2.8,
  deckHeight: 0.96,
};

// Grade 6 Royal Moat Causeway Bridge aligned with grand royal promenade at x = 21
export const MAIN_BRIDGE: BridgeBounds = {
  centerX: 21,
  centerZ: getRoadCenterZ(21, 6),
  halfWidthX: 6.8,
  halfLengthZ: 2.8,
  deckHeight: 1.05,
};

export function getBridgeBounds(grade = 1): BridgeBounds {
  if (grade === 1) return GRADE1_BRIDGE;
  if (grade === 2) return GRADE2_BRIDGE;
  if (grade === 3) return GRADE3_BRIDGE;
  if (grade === 4) return GRADE4_BRIDGE;
  if (grade === 5) return GRADE5_BRIDGE;
  return MAIN_BRIDGE;
}

// Grade 1 Negeri Pelangi river center X passing cleanly under GRADE1_BRIDGE (unchanged)
export function getGrade1RiverCenterX(z: number): number {
  return 21 + Math.sin(z * 0.04) * 3.2;
}

export function getGrade1RiverHalfWidth(z: number): number {
  return 3.2 + Math.cos(z * 0.08) * 0.35;
}

// River center X passing cleanly under bridge center (21, bridgeZ) for Grades 2, 5, 6
export function getRiverCenterX(z: number, grade = 2): number {
  const bz = getBridgeBounds(grade).centerZ;
  if (grade === 2) return 21 + Math.sin((z - bz) * 0.045) * 4.5;
  if (grade === 5) return 21 + Math.sin((z - bz) * 0.035) * 2.2;
  if (grade === 6) return 21 + Math.sin((z - bz) * 0.03) * 1.6;
  return 21 + Math.sin(z * 0.04) * 3.2;
}

export function getRiverHalfWidth(z: number, grade = 2): number {
  if (grade === 6) return 3.6 + Math.cos(z * 0.06) * 0.25;
  return 3.2 + Math.cos(z * 0.08) * 0.35;
}

// Legacy Grade 2 export kept for compatibility
export function getGrade2RiverCenterZ(_x: number): number {
  return -999;
}

export function getGrade2RiverHalfWidth(_x: number): number {
  return 2.8;
}

// Grade 3 Hutan Misteri winding jungle river passing under GRADE3_BRIDGE at (21, bridgeZ)
export function getGrade3RiverCenterX(z: number): number {
  const bz = GRADE3_BRIDGE.centerZ;
  return 21 + Math.sin((z - bz) * 0.05) * 4.2;
}

export function getGrade3RiverHalfWidth(z: number): number {
  return 3.3 + Math.cos(z * 0.08) * 0.35;
}

// Grade 4 Pulau Teka-Teki wide archipelago ocean channel dividing West & East islands at x ≈ 21
export function getGrade4ChannelCenterX(z: number): number {
  return 21 + Math.sin(z * 0.04) * 2.4;
}

export function getGrade4ChannelHalfWidth(z: number): number {
  return 5.4 + Math.cos(z * 0.07) * 0.6;
}

/**
 * Per-grade distinct island outline distance metric.
 * Values < 1.0 are on the island; >= 1.0 are in surrounding ocean.
 */
export function getIslandBoundaryFactor(x: number, z: number, grade = 1): number {
  if (grade === 1) {
    return Math.hypot(x / 145, z / 64);
  }
  const angle = Math.atan2(z, x);
  if (grade === 2) {
    // Organic clover-valley village island with fertile north terraces & southern cove
    const wave = 0.065 * Math.sin(angle * 3 + 0.5) + 0.03 * Math.cos(angle * 5);
    return Math.hypot(x / 148, z / 66) - wave;
  }
  if (grade === 3) {
    // Crescent deep-forest island curving around a northern/southern bay cove
    const base = Math.hypot(x / 148, (z - 2) / 68);
    const crescentBite = z < -18 ? Math.exp(-((x - 4) ** 2) / 1400) * 0.24 : 0;
    const coastRipple = 0.055 * Math.sin(angle * 5 - 0.4);
    return base + crescentBite - coastRipple;
  }
  if (grade === 4) {
    // Split Twin-Island Archipelago: West Island around (-54, 0) & East Island around (+78, 0)
    const westDist = Math.hypot((x + 54) / 78, (z - 2) / 60) - 0.03 * Math.sin(angle * 4);
    const eastDist = Math.hypot((x - 78) / 66, (z + 2) / 56) - 0.03 * Math.cos(angle * 4);
    return Math.min(westDist, eastDist);
  }
  if (grade === 5) {
    // Terraced Hex-Tech Research Peninsula
    const boxMetric = Math.max(Math.abs(x) / 142, Math.abs(z) / 58);
    const roundMetric = Math.hypot(x / 146, z / 64);
    return boxMetric * 0.42 + roundMetric * 0.58;
  }
  // Grade 6: Crowned Royal Citadel Bastion Island
  const diamondMetric = Math.abs(x) / 162 + Math.abs(z) / 86;
  const ellipseMetric = Math.hypot(x / 146, z / 64);
  return diamondMetric * 0.34 + ellipseMetric * 0.66;
}

/**
 * Clamps player position smoothly inside each grade's distinct walkable island rim.
 */
export function clampToIslandBoundary(
  x: number,
  z: number,
  grade = 1,
  bridgeExtended = true
): [number, number] {
  if (isOnGrade1Pier(x, z, grade) || isOnGrade4HarborPier(x, z, grade) || isOnBridge(x, z, grade, bridgeExtended)) {
    return [x, z];
  }
  if (grade === 1) {
    const ellip = Math.hypot(x / 138, z / 56);
    if (ellip > 1) return [x / ellip, z / ellip];
    return [x, z];
  }
  const factor = getIslandBoundaryFactor(x, z, grade);
  const maxAllowed = 0.91;
  if (factor > maxAllowed) {
    if (grade === 4) {
      // Pull gently toward whichever archipelago island half the player is on
      const cx = x < 21 ? -54 : 78;
      const dx = x - cx;
      const dz = z;
      const scale = maxAllowed / Math.max(0.92, factor);
      return [cx + dx * scale, dz * scale];
    }
    const scale = maxAllowed / factor;
    return [x * scale, z * scale];
  }
  return [x, z];
}

export function isOnBridge(
  x: number,
  z: number,
  grade = 1,
  bridgeExtended = true
): boolean {
  if (grade === 4 && !bridgeExtended) return false;
  const b = getBridgeBounds(grade);
  return (
    Math.abs(x - b.centerX) <= b.halfWidthX &&
    Math.abs(z - b.centerZ) <= b.halfLengthZ
  );
}

// Secondary shallow timber footbridge over Bab 2 forest creek in Grade 3 at (-82, roadZ)
export function isOnGrade3CreekBridge(x: number, z: number, grade = 1): boolean {
  if (grade !== 3) return false;
  const roadZ = getRoadCenterZ(-82, 3);
  return Math.abs(x + 82) <= 4.4 && Math.abs(z - roadZ) <= 2.6;
}

// Pantai dan Laut wooden pier extending out over shallow clear ocean at South Pantai bay (Grade 1)
export const GRADE1_PIER = {
  minX: 40,
  maxX: 46,
  minZ: 20,
  maxZ: 36,
  deckHeight: 0.72,
};

export function isOnGrade1Pier(x: number, z: number, grade = 1): boolean {
  if (grade !== 1) return false;
  return (
    x >= GRADE1_PIER.minX &&
    x <= GRADE1_PIER.maxX &&
    z >= GRADE1_PIER.minZ &&
    z <= GRADE1_PIER.maxZ
  );
}

// Grade 4 Pelabuhan wooden ship pier at West Archipelago southern harbor (-114, 18..35)
export const GRADE4_HARBOR_PIER = {
  minX: -118,
  maxX: -110,
  minZ: 14,
  maxZ: 32,
  deckHeight: 0.8,
};

export function isOnGrade4HarborPier(x: number, z: number, grade = 1): boolean {
  if (grade !== 4) return false;
  return (
    x >= GRADE4_HARBOR_PIER.minX &&
    x <= GRADE4_HARBOR_PIER.maxX &&
    z >= GRADE4_HARBOR_PIER.minZ &&
    z <= GRADE4_HARBOR_PIER.maxZ
  );
}

// Raw ground terrain height (without bridge deck)
export function getRawTerrainHeight(x: number, z: number, grade = 1): number {
  if (grade === 1) {
    // Grade 1 Negeri Pelangi: One expansive oblong island with a straight East-West main road (z = 0)
    const ellipDist = Math.hypot(x / 145, z / 64);
    const ellipEdge = Math.max(0, Math.min(1, (1.0 - ellipDist) / 0.12));
    const smoothIsland = ellipEdge * ellipEdge * (3 - 2 * ellipEdge);

    // Scenic perimeter hills well outside the central road & regional plazas
    const hillRimNW = Math.exp(-((x + 95) ** 2 + (z + 40) ** 2) / 260) * 5.2;
    const hillRimNorthMid = Math.exp(-((x + 5) ** 2 + (z + 44) ** 2) / 300) * 6.0;
    const hillRimNE = Math.exp(-((x - 96) ** 2 + (z + 40) ** 2) / 260) * 6.4;
    const hillRimSW = Math.exp(-((x + 88) ** 2 + (z - 42) ** 2) / 260) * 4.5;
    const hillRimSE = Math.exp(-((x - 95) ** 2 + (z - 42) ** 2) / 240) * 4.8;
    const gentleUndulation =
      (Math.sin(x * 0.045) * Math.cos(z * 0.055) +
        Math.sin((x + z) * 0.03) * 0.4) *
      0.48;

    // Flatten the straight main road corridor + all 7 sequential regions + Taman Bermain Ceria
    const onMainRoadStrip = Math.abs(z) < 5.5 && Math.abs(x) <= 132;
    const inDesaCeria = Math.abs(x + 112) < 17 && Math.abs(z) < 20;
    const inKebunAjaib = Math.abs(x + 76) < 17 && Math.abs(z) < 22;
    const inSekolahPetualang = Math.abs(x + 40) < 17 && Math.abs(z) < 20;
    const inTamanBermain = Math.hypot(x + 18, z - 28) < 19 || (Math.abs(x + 18) < 5 && z >= 0 && z <= 30);
    const inHutanMisteri = Math.abs(x) < 15 && Math.abs(z) < 22;
    const inPantaiPlaza = Math.abs(x - 42) < 16 && z > -18 && z < 16;
    const inPasarSahabat = Math.abs(x - 78) < 16 && Math.abs(z) < 20;
    const inKerajaanIlmu = Math.abs(x - 114) < 18 && Math.abs(z) < 20;

    const flatFactor =
      onMainRoadStrip ||
      inDesaCeria ||
      inKebunAjaib ||
      inSekolahPetualang ||
      inTamanBermain ||
      inHutanMisteri ||
      inPantaiPlaza ||
      inPasarSahabat ||
      inKerajaanIlmu
        ? 0.06
        : 1.0;

    let h1 = 0.54 + (hillRimNW + hillRimNorthMid + hillRimNE + hillRimSW + hillRimSE + gentleUndulation) * flatFactor;

    // Gentle sandy cove slope at Pantai dan Laut (South bay x: 32..56, z > 14)
    if (x >= 32 && x <= 56 && z > 14) {
      const xFade =
        x < 36 ? (x - 32) / 4 : x > 52 ? (56 - x) / 4 : 1;
      const bayDepth = Math.min(1, Math.max(0, (z - 14) / 11)) * Math.max(0, Math.min(1, xFade));
      h1 = h1 * (1 - bayDepth) + -1.15 * bayDepth;
    }

    // Carve Grade 1 river channel passing cleanly under GRADE1_BRIDGE (x = 21, z = 0)
    const rx = getGrade1RiverCenterX(z);
    const rw = getGrade1RiverHalfWidth(z);
    const riverDist = Math.abs(x - rx);
    if (riverDist < rw + 2.4) {
      const t = Math.max(0, 1 - riverDist / (rw + 2.4));
      const smoothT = t * t * (3 - 2 * t);
      h1 = h1 * (1 - smoothT) + -1.25 * smoothT;
    }

    const seaFloor = -2.8;
    return seaFloor + (h1 - seaFloor) * smoothIsland;
  }

  // GRADES 2..6: Distinct island boundaries, curved/tiered terrain, and custom lakes/plateaus
  const islandDist = getIslandBoundaryFactor(x, z, grade);
  const edgeT = Math.max(0, Math.min(1, (1.0 - islandDist) / 0.12));
  const smoothIsland = edgeT * edgeT * (3 - 2 * edgeT);

  const hillRimNW = Math.exp(-((x + 95) ** 2 + (z + 40) ** 2) / 260) * (grade === 3 ? 6.4 : 5.0);
  const hillRimNorthMid = Math.exp(-((x + 5) ** 2 + (z + 44) ** 2) / 300) * (grade === 3 ? 6.8 : 5.6);
  const hillRimNE = Math.exp(-((x - 96) ** 2 + (z + 40) ** 2) / 260) * (grade === 6 ? 7.2 : 6.0);
  const hillRimSW = Math.exp(-((x + 88) ** 2 + (z - 42) ** 2) / 260) * 4.2;
  const hillRimSE = Math.exp(-((x - 95) ** 2 + (z - 42) ** 2) / 240) * 4.5;
  const waterfallCliff =
    grade === 3 ? Math.exp(-((x - 44) ** 2 + (z + 25) ** 2) / 68) * 8.2 : 0;
  const mountainPlateauG4 =
    grade === 4 ? Math.exp(-((x - 86) ** 2 + (z + 24) ** 2) / 360) * 4.8 : 0;
  const citadelTerraceG6 =
    grade === 6 && x > 55
      ? Math.max(0, Math.min(1, (x - 55) / 28)) * 1.45
      : 0;
  const gentleUndulation =
    (Math.sin(x * 0.045) * Math.cos(z * 0.055) +
      Math.sin((x + z) * 0.03) * 0.4) *
    0.45;

  const roadZ = getRoadCenterZ(x, grade);
  const onWindingRoadStrip = Math.abs(z - roadZ) < 5.6 && Math.abs(x) <= 134;
  const pg = getPlaygroundAnchor(grade);
  const pgRoadZ = getRoadCenterZ(pg.x, grade);
  const minSpurZ = Math.min(pgRoadZ, pg.z);
  const maxSpurZ = Math.max(pgRoadZ, pg.z);
  const inHubZone =
    Math.hypot(x - pg.x, z - pg.z) < 19.5 ||
    (Math.abs(x - pg.x) < 5.2 && z >= minSpurZ - 2 && z <= maxSpurZ + 2);
  const stations = getStationCoords(grade);
  const inStationPlaza = stations.some(
    (st) => Math.abs(x - st.x) < 15.0 && Math.abs(z - st.z) < 22.0
  );
  const inGrade4Maze =
    grade === 4 &&
    Math.abs(x + 82) < 15 &&
    Math.abs(z - (getRoadCenterZ(-82, 4) - 14)) < 16;

  const flatFactor =
    onWindingRoadStrip || inHubZone || inStationPlaza || inGrade4Maze
      ? 0.06
      : 1.0;

  let h =
    0.56 +
    citadelTerraceG6 +
    (hillRimNW + hillRimNorthMid + hillRimNE + hillRimSW + hillRimSE + gentleUndulation + mountainPlateauG4) *
      flatFactor +
    waterfallCliff;

  // Grade 3: Bab 2 forest creek at x ≈ -82, Air Terjun plunge pool at (44, roadZ - 21), & Forest Lake at (50, 26)
  if (grade === 3) {
    const wfZ = getRoadCenterZ(44, 3) - 21;
    const poolDist = Math.hypot(x - 44, z - wfZ);
    if (poolDist < 4.5) {
      const pt = Math.max(0, 1 - poolDist / 4.5);
      h = h * (1 - pt * pt) + -1.05 * (pt * pt);
    }
    const forestLakeDist = Math.hypot((x - 54) / 14, (z - 28) / 9);
    if (forestLakeDist < 1.0) {
      const lt = 1 - forestLakeDist;
      h = h * (1 - lt * lt) + -1.15 * (lt * lt);
    }
    const creekCx = -82 + Math.sin(z * 0.08) * 1.4;
    const creekHw = 1.9;
    const creekDist = Math.abs(x - creekCx);
    if (creekDist < creekHw + 1.8 && Math.abs(z - getRoadCenterZ(-82, 3)) < 30) {
      const ct = Math.max(0, 1 - creekDist / (creekHw + 1.8));
      const smoothCt = ct * ct * (3 - 2 * ct);
      h = h * (1 - smoothCt) + -0.85 * smoothCt;
    }
  }

  // Grade 4: Southern Harbor Bay at Pelabuhan (-114, 18..36) & Eastern Crystal Lake (88, 25)
  if (grade === 4) {
    if (x >= -128 && x <= -100 && z > 12) {
      const xFade = x < -122 ? (x + 128) / 6 : x > -106 ? (-100 - x) / 6 : 1;
      const bayDepth = Math.min(1, Math.max(0, (z - 12) / 10)) * Math.max(0, Math.min(1, xFade));
      h = h * (1 - bayDepth) + -1.35 * bayDepth;
    }
    const lakeDist4 = Math.hypot((x - 86) / 13, (z - 25) / 8.5);
    if (lakeDist4 < 1.0) {
      const lt = 1 - lakeDist4;
      h = h * (1 - lt * lt) + -1.1 * (lt * lt);
    }
  }

  // Grade 6: Twin royal lotus lakes flanking the causeway bridge at x = 21
  if (grade === 6) {
    const northPond = Math.hypot((x - 21) / 11, (z + 21) / 8);
    const southPond = Math.hypot((x - 21) / 11, (z - 22) / 8);
    if (northPond < 1.0 || southPond < 1.0) {
      const pt = 1 - Math.min(northPond, southPond);
      h = h * (1 - pt * pt) + -1.1 * (pt * pt);
    }
  }

  // Carve main river / archipelago channel passing cleanly under each grade's bridge
  const rx =
    grade === 4
      ? getGrade4ChannelCenterX(z)
      : grade === 3
      ? getGrade3RiverCenterX(z)
      : getRiverCenterX(z, grade);
  const rw =
    grade === 4
      ? getGrade4ChannelHalfWidth(z)
      : grade === 3
      ? getGrade3RiverHalfWidth(z)
      : getRiverHalfWidth(z, grade);
  const riverDist = Math.abs(x - rx);
  if (riverDist < rw + 2.5) {
    const t = Math.max(0, 1 - riverDist / (rw + 2.5));
    const smoothT = t * t * (3 - 2 * t);
    h = h * (1 - smoothT) + (grade === 4 ? -1.65 : -1.25) * smoothT;
  }

  const seaFloor = -2.8;
  return seaFloor + (h - seaFloor) * smoothIsland;
}

// Effective walkable ground height (includes bridge deck, Grade 3 creek footbridge, piers!)
export function getWalkableHeight(
  x: number,
  z: number,
  grade = 1,
  bridgeExtended = true
): number {
  const raw = getRawTerrainHeight(x, z, grade);
  if (isOnBridge(x, z, grade, bridgeExtended)) {
    const b = getBridgeBounds(grade);
    const ratio = Math.abs(x - b.centerX) / b.halfWidthX;
    const arch = Math.cos(ratio * (Math.PI * 0.5)) * 0.35;
    return Math.max(raw, b.deckHeight + arch);
  }
  if (isOnGrade3CreekBridge(x, z, grade)) {
    const ratio = Math.abs(x + 82) / 4.4;
    const arch = Math.cos(ratio * (Math.PI * 0.5)) * 0.22;
    return Math.max(raw, 0.78 + arch);
  }
  if (isOnGrade1Pier(x, z, grade)) {
    return Math.max(raw, GRADE1_PIER.deckHeight);
  }
  if (isOnGrade4HarborPier(x, z, grade)) {
    return Math.max(raw, GRADE4_HARBOR_PIER.deckHeight);
  }
  return raw;
}

export function isInDeepWater(
  x: number,
  z: number,
  grade = 1,
  bridgeExtended = true
): boolean {
  if (isOnBridge(x, z, grade, bridgeExtended)) return false;
  if (isOnGrade3CreekBridge(x, z, grade)) return false;
  if (isOnGrade1Pier(x, z, grade)) return false;
  if (isOnGrade4HarborPier(x, z, grade)) return false;
  return getRawTerrainHeight(x, z, grade) < WATER_LEVEL - 0.15;
}

export function isOnRoad(x: number, z: number, grade = 1): boolean {
  if (grade === 1) {
    // One straight East-West main road connecting all 7 regions from Desa Ceria (-112) to Kerajaan Ilmu (+114)
    const mainStraightRoad = Math.abs(z) < 2.55 && x >= -126 && x <= 126;
    // Perpendicular branch south from main road (x=-18, z=0..32) to Taman Bermain Ceria
    const playgroundAve = Math.abs(x + 18) < 2.25 && z >= 0 && z <= 31.5;
    // Clean North/South entrance spurs into each region's enterable door & activity plaza
    const regionSpurs =
      [-112, -76, -40, 0, 42, 78, 114].some(
        (rx) => Math.abs(x - rx) < 2.15 && z >= -11 && z <= 11
      ) ||
      (Math.abs(x - 43) < 2.1 && z >= 0 && z <= 20.5) ||
      (Math.abs(z + 8) < 1.8 && x >= -50 && x <= -30) ||
      (Math.abs(z + 8) < 1.8 && x >= 105 && x <= 119);
    return mainStraightRoad || playgroundAve || regionSpurs;
  }

  // Curved / bespoke main adventure road connecting all 8 Bab locations for Grades 2–6
  const centerZ = getRoadCenterZ(x, grade);
  const mainCurvedRoad = Math.abs(z - centerZ) < 2.7 && x >= -126 && x <= 126;

  // Spur connecting main road to the grade's Playground / Training Hub
  const pg = getPlaygroundAnchor(grade);
  const pgRoadZ = getRoadCenterZ(pg.x, grade);
  const minZ = Math.min(pgRoadZ, pg.z);
  const maxZ = Math.max(pgRoadZ, pg.z);
  const hubSpur = Math.abs(x - pg.x) < 2.25 && z >= minZ && z <= maxZ;

  // Harbor spur for Grade 4 Pelabuhan
  const harborSpur =
    grade === 4 && Math.abs(x + 114) < 2.3 && z >= getRoadCenterZ(-114, 4) && z <= 16;

  // Entrance spurs at each Bab station plaza
  const stations = getStationCoords(grade);
  const regionSpurs = stations.some(
    (st) => Math.abs(x - st.x) < 2.15 && Math.abs(z - st.z) <= 14.5
  );

  return mainCurvedRoad || hubSpur || harborSpur || regionSpurs;
}

export interface CircleCollider {
  x: number;
  z: number;
  radius: number;
  seatId?: string;
  topY?: number;
  climbable?: boolean;
}

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  rotY?: number;
  cx?: number;
  cz?: number;
  halfW?: number;
  halfD?: number;
  seatId?: string;
  topY?: number;
  climbable?: boolean;
}

const MAX_AUTO_STEP_HEIGHT = 0.58;

export function isAboveClimbableSurface(
  playerY: number,
  climbable: boolean | undefined,
  topY: number | undefined
): boolean {
  if (!climbable || topY === undefined) return false;
  return playerY >= topY - MAX_AUTO_STEP_HEIGHT;
}

export function pushOutBox2D(
  x: number,
  z: number,
  box: BoxCollider,
  playerRadius: number
): [number, number] {
  if (
    box.rotY !== undefined &&
    box.cx !== undefined &&
    box.cz !== undefined &&
    box.halfW !== undefined &&
    box.halfD !== undefined
  ) {
    const cosNeg = Math.cos(-box.rotY);
    const sinNeg = Math.sin(-box.rotY);
    const relX = x - box.cx;
    const relZ = z - box.cz;
    let lx = relX * cosNeg - relZ * sinNeg;
    let lz = relX * sinNeg + relZ * cosNeg;

    const clX = Math.max(-box.halfW, Math.min(box.halfW, lx));
    const clZ = Math.max(-box.halfD, Math.min(box.halfD, lz));
    const dx = lx - clX;
    const dz = lz - clZ;
    const distSq = dx * dx + dz * dz;
    if (distSq >= playerRadius * playerRadius) {
      return [x, z];
    }
    if (distSq > 0.00001) {
      const dist = Math.sqrt(distSq);
      const overlap = playerRadius - dist;
      lx += (dx / dist) * overlap;
      lz += (dz / dist) * overlap;
    } else {
      const dLeft = lx + box.halfW;
      const dRight = box.halfW - lx;
      const dBack = lz + box.halfD;
      const dFront = box.halfD - lz;
      const minPen = Math.min(dLeft, dRight, dBack, dFront);
      if (minPen === dLeft) lx = -box.halfW - playerRadius;
      else if (minPen === dRight) lx = box.halfW + playerRadius;
      else if (minPen === dBack) lz = -box.halfD - playerRadius;
      else lz = box.halfD + playerRadius;
    }
    const cosPos = Math.cos(box.rotY);
    const sinPos = Math.sin(box.rotY);
    return [
      box.cx + lx * cosPos - lz * sinPos,
      box.cz + lx * sinPos + lz * cosPos,
    ];
  }

  const closestX = Math.max(box.minX, Math.min(box.maxX, x));
  const closestZ = Math.max(box.minZ, Math.min(box.maxZ, z));
  const dx = x - closestX;
  const dz = z - closestZ;
  const distSq = dx * dx + dz * dz;
  if (distSq >= playerRadius * playerRadius) {
    return [x, z];
  }
  if (distSq > 0.00001) {
    const dist = Math.sqrt(distSq);
    const overlap = playerRadius - dist;
    return [x + (dx / dist) * overlap, z + (dz / dist) * overlap];
  }
  const dMinX = x - box.minX;
  const dMaxX = box.maxX - x;
  const dMinZ = z - box.minZ;
  const dMaxZ = box.maxZ - z;
  const minEdge = Math.min(dMinX, dMaxX, dMinZ, dMaxZ);
  if (minEdge === dMinX) return [box.minX - playerRadius, z];
  if (minEdge === dMaxX) return [box.maxX + playerRadius, z];
  if (minEdge === dMinZ) return [x, box.minZ - playerRadius];
  return [x, box.maxZ + playerRadius];
}

export function isInsideBoxFootprint(
  x: number,
  z: number,
  box: BoxCollider,
  margin = 0.18
): boolean {
  if (
    box.rotY !== undefined &&
    box.cx !== undefined &&
    box.cz !== undefined &&
    box.halfW !== undefined &&
    box.halfD !== undefined
  ) {
    const cosNeg = Math.cos(-box.rotY);
    const sinNeg = Math.sin(-box.rotY);
    const relX = x - box.cx;
    const relZ = z - box.cz;
    const lx = relX * cosNeg - relZ * sinNeg;
    const lz = relX * sinNeg + relZ * cosNeg;
    return Math.abs(lx) <= box.halfW + margin && Math.abs(lz) <= box.halfD + margin;
  }
  return (
    x >= box.minX - margin &&
    x <= box.maxX + margin &&
    z >= box.minZ - margin &&
    z <= box.maxZ + margin
  );
}

export function getClimbableSurfaceY(
  x: number,
  z: number,
  playerY: number,
  baseGroundY: number,
  circleColliders: CircleCollider[],
  boxColliders: BoxCollider[],
  footMargin = 0.22
): number {
  let highestY = baseGroundY;
  const climbCheckY = Math.max(playerY, baseGroundY);

  for (let i = 0; i < circleColliders.length; i++) {
    const c = circleColliders[i];
    if (!c.climbable || c.topY === undefined) continue;
    if (Math.hypot(x - c.x, z - c.z) <= c.radius + footMargin) {
      if (climbCheckY >= c.topY - MAX_AUTO_STEP_HEIGHT) {
        if (c.topY > highestY) highestY = c.topY;
      }
    }
  }

  for (let i = 0; i < boxColliders.length; i++) {
    const b = boxColliders[i];
    if (!b.climbable || b.topY === undefined) continue;
    if (isInsideBoxFootprint(x, z, b, footMargin)) {
      if (climbCheckY >= b.topY - MAX_AUTO_STEP_HEIGHT) {
        if (b.topY > highestY) highestY = b.topY;
      }
    }
  }

  return highestY;
}

export function resolveColliders2D(
  nx: number,
  nz: number,
  playerY: number,
  playerRadius: number,
  circleColliders: CircleCollider[],
  boxColliders: BoxCollider[],
  ignoreSeatId?: string,
  passes = 3
): [number, number] {
  let x = nx;
  let z = nz;

  for (let pass = 0; pass < passes; pass++) {
    for (let i = 0; i < circleColliders.length; i++) {
      const c = circleColliders[i];
      if (c.seatId && c.seatId === ignoreSeatId) continue;
      if (isAboveClimbableSurface(playerY, c.climbable, c.topY)) continue;
      const dx = x - c.x;
      const dz = z - c.z;
      const dist = Math.hypot(dx, dz);
      const minD = c.radius + playerRadius;
      if (dist < minD) {
        if (dist > 0.0001) {
          const push = (minD - dist) / dist;
          x += dx * push;
          z += dz * push;
        } else {
          x += minD;
        }
      }
    }

    for (let i = 0; i < boxColliders.length; i++) {
      const box = boxColliders[i];
      if (box.seatId && box.seatId === ignoreSeatId) continue;
      if (isAboveClimbableSurface(playerY, box.climbable, box.topY)) continue;
      [x, z] = pushOutBox2D(x, z, box, playerRadius);
    }
  }

  return [x, z];
}


