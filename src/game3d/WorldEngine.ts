import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createContactShadowTexture,
  createGrassDetailTexture,
  createRoofTileTexture,
  createWoodTexture,
} from './materials';
import {
  Chapter3DMissionConfig,
  Chapter3DStation,
} from './chapterWorldAdapter';
import {
  CharacterRig,
  createCartoonCharacter,
  createChapterStationMesh,
  createChapterZoneArchMesh,
  createCollectibleMesh,
  createThemedLandmark,
  createWoodenBridge,
  getHeroColors,
} from './models';
import {
  AnimatedCreature,
  createChapterDecorProp,
  createGradeBuilding,
  createGradeCreature,
  createGradeTree,
  updateCreatures,
} from './worldVisuals';
import {
  BoxCollider,
  CircleCollider,
  clampToIslandBoundary,
  getBridgeBounds,
  getGrade1RiverCenterX,
  getGrade1RiverHalfWidth,
  getGrade3RiverCenterX,
  getGrade3RiverHalfWidth,
  getGrade4ChannelCenterX,
  getGrade4ChannelHalfWidth,
  getIslandBoundaryFactor,
  getPlaygroundAnchor,
  getPlaygroundAnchorX,
  getRawTerrainHeight,
  getRiverCenterX,
  getRiverHalfWidth,
  getRoadCenterZ,
  getStationCoords,
  getWalkableHeight,
  getClimbableSurfaceY,
  isInDeepWater,
  isOnBridge,
  isOnGrade1Pier,
  isOnRoad,
  pushOutBox2D,
  resolveColliders2D,
  WATER_LEVEL,
} from './terrain';
import {
  buildLinearRoadExtras,
  LinearRoadExtrasRuntime,
} from './linearRoadExtras';
import { NpcDefinition } from './worldData';
import { WorldTheme3D } from './curriculumData';
import {
  Accessory3DId,
  HeroStyleId,
  LocalRegionId,
  ReligionId,
  SubjectId,
} from './inventoryData';
import { sound3d } from './sound3d';
import {
  createInitialGrade1Bag,
  findGrade1RegionAt,
  getGrade1RegionProgress,
  GRADE1_OPEN_WORLD_REGIONS,
  Grade1BagState,
  Grade1LabKind,
  Grade1PlaygroundGameId,
  Grade1RegionId,
} from './grade1SubjectWorlds';
import { findGrade2RegionAt } from './grade2SubjectWorlds';
import {
  buildGrade1World,
  createCarriedItemMesh,
  Grade1ActivePickup,
  Grade1TargetPedestal,
  Grade1WorldRuntime,
} from './grade1World';
import { Grade1InteractiveNode } from './grade1WorldBuilders';
import {
  buildGrade1InteriorRoom,
  Grade1InteriorId,
  Grade1InteriorRuntime,
} from './grade1Interiors';
import {
  Grade1DoorTrigger,
  Grade1RegionGateVisual,
} from './grade1OpenWorldLayout';
import {
  applyCharacterPose,
  CharacterAnimState,
  Grade1SeatSpot,
} from './characterAnimation';
import {
  buildGrade2World,
  CropType,
  Grade2InteractiveNode,
  Grade2SimState,
  Grade2WorldRuntime,
  loadGrade2SimState,
  saveGrade2SimState,
} from './grade2World';
import {
  buildGrade3World,
  GRADE3_LOCATIONS,
  Grade3ExpState,
  Grade3InteractiveNode,
  Grade3WorldRuntime,
  loadGrade3ExpState,
  saveGrade3ExpState,
} from './grade3World';
import {
  buildGrade4World,
  createCarriedCrystalMesh,
  GRADE4_LOCATIONS,
  Grade4InteractiveNode,
  Grade4PuzzleState,
  Grade4WorldRuntime,
  loadGrade4PuzzleState,
  saveGrade4PuzzleState,
} from './grade4World';
import {
  buildGrade5World,
  GRADE5_LOCATIONS,
  Grade5InteractiveNode,
  Grade5LabState,
  Grade5WorldRuntime,
  loadGrade5LabState,
  saveGrade5LabState,
} from './grade5World';
import {
  buildGrade6World,
  GRADE6_LOCATIONS,
  Grade6InteractiveNode,
  Grade6TrialState,
  Grade6WorldRuntime,
  loadGrade6TrialState,
  saveGrade6TrialState,
} from './grade6World';

export interface Grade1WorldContext {
  subjectId: SubjectId;
  chapterId: string;
  religion: ReligionId;
  localRegion: LocalRegionId;
  savedArtworks?: Array<{ id: string; title: string; dataUrl: string }>;
  completedRegions?: string[];
}

export interface WorldEngineConfig {
  theme: WorldTheme3D;
  heroStyle: HeroStyleId;
  equippedAccessory: Accessory3DId;
  chapterMission?: Chapter3DMissionConfig;
  grade1Context?: Grade1WorldContext;
}

export type PlayerMotionState = 'Diam' | 'Berjalan' | 'Berlari' | 'Melompat';

export interface Grade1HudCarried {
  id: string;
  name: string;
  shortLabel: string;
  targetZoneId: string;
  targetLabel: string;
}

export interface Grade1NearbyAction {
  kind:
    | 'pickup'
    | 'use'
    | 'swing'
    | 'custom-node'
    | 'enter-door'
    | 'exit-door'
    | 'sit-seat'
    | 'stand-up';
  label: string;
  dist: number;
  targetId?: string;
}

export interface Grade1WorldEvent {
  type:
    | 'pickup'
    | 'use'
    | 'number-pad'
    | 'number-sequence'
    | 'trampoline'
    | 'swing'
    | 'custom-interact'
    | 'open-lab'
    | 'open-playground-game'
    | 'open-classroom-lesson'
    | 'open-classroom-tool'
    | 'coop-finished'
    | 'goal'
    | 'slide-ride'
    | 'locked-region'
    | 'predator-alert'
    | 'enter-interior'
    | 'exit-interior'
    | 'discover-region'
    | 'sit-seat'
    | 'stand-up'
    | 'pose';
  message: string;
  rewardCoins: number;
  rewardScore: number;
  rewardXp: number;
  completedPickupId?: string;
  numberPadCount?: number;
  openLabKind?: Grade1LabKind;
  playgroundGameId?: Grade1PlaygroundGameId;
  classroomTool?: 'book' | 'raise-hand' | 'pray' | 'ask' | 'note' | 'listen' | 'board';
  coopNpcId?: string;
  bagState?: Grade1BagState;
  interiorId?: Grade1InteriorId;
  regionId?: Grade1RegionId;
}

export interface Grade2NearbyAction {
  id: string;
  kind: Grade2InteractiveNode['kind'];
  label: string;
  dist: number;
}

export interface Grade2WorldEvent {
  type: 'sim' | 'open-market';
  message: string;
  rewardCoins: number;
  rewardScore: number;
  rewardXp: number;
  simState: Grade2SimState;
}

export interface Grade3NearbyAction {
  id: string;
  kind: Grade3InteractiveNode['kind'];
  bab: number;
  label: string;
  dist: number;
}

export interface Grade3WorldEvent {
  type: 'explore' | 'open-challenge' | 'open-kuil-exam';
  bab: number;
  message: string;
  rewardCoins: number;
  rewardScore: number;
  rewardXp: number;
  expState: Grade3ExpState;
}

export interface Grade4NearbyAction {
  id: string;
  kind: Grade4InteractiveNode['kind'];
  bab: number;
  label: string;
  dist: number;
}

export interface Grade4WorldEvent {
  type: 'puzzle' | 'open-puzzle' | 'open-istana-exam';
  bab: number;
  message: string;
  rewardCoins: number;
  rewardScore: number;
  rewardXp: number;
  puzzleState: Grade4PuzzleState;
  carriedCrystalLabel?: string | null;
}

export interface Grade5NearbyAction {
  id: string;
  kind: Grade5InteractiveNode['kind'];
  bab: number;
  label: string;
  dist: number;
}

export interface Grade5WorldEvent {
  type: 'lab' | 'open-lab-challenge' | 'open-grade5-exam';
  bab: number;
  message: string;
  rewardCoins: number;
  rewardScore: number;
  rewardXp: number;
  labState: Grade5LabState;
}

export interface Grade6NearbyAction {
  id: string;
  kind: Grade6InteractiveNode['kind'];
  bab: number;
  label: string;
  dist: number;
}

export interface Grade6WorldEvent {
  type: 'trial' | 'open-trial' | 'open-grade6-exam';
  bab: number;
  message: string;
  rewardCoins: number;
  rewardScore: number;
  rewardXp: number;
  trialState: Grade6TrialState;
}

export interface EngineCallbacks {
  onHudTick: (data: {
    motionState: PlayerMotionState;
    nearbyNpc: NpcDefinition | null;
    nearbyStation: Chapter3DStation | null;
    crossedBridge: boolean;
    playerPos: { x: number; y: number; z: number };
    carriedItem?: Grade1HudCarried | null;
    nearbyGrade1Action?: Grade1NearbyAction | null;
    grade1Bag?: Grade1BagState | null;
    nearbyGrade2Node?: Grade2NearbyAction | null;
    nearbyGrade3Node?: Grade3NearbyAction | null;
    nearbyGrade4Node?: Grade4NearbyAction | null;
    nearbyGrade5Node?: Grade5NearbyAction | null;
    nearbyGrade6Node?: Grade6NearbyAction | null;
    carriedCrystalLabel?: string | null;
    currentRegionId?: Grade1RegionId;
    currentRegionName?: string;
    nextTargetRegionId?: Grade1RegionId;
    nextTargetRegionName?: string;
    nextTargetDist?: number;
    nextTargetAngle?: number;
    activeInteriorId?: Grade1InteriorId | null;
    activeInteriorName?: string | null;
    isSeated?: boolean;
    activeSeatLabel?: string | null;
    activeSeatContext?: Grade1SeatSpot['locationContext'] | null;
    activePoseState?: CharacterAnimState;
    activeRideKind?: 'swing' | 'seesaw' | 'carousel' | 'slide' | null;
  }) => void;
  onCollectItem: (item: {
    id: string;
    kind: 'coin' | 'scroll' | 'crystal';
    valueCoins: number;
    valueScore: number;
  }) => void;
  onStationCompleted?: (station: Chapter3DStation) => void;
  onGrade1Event?: (event: Grade1WorldEvent) => void;
  onGrade2Event?: (event: Grade2WorldEvent) => void;
  onGrade3Event?: (event: Grade3WorldEvent) => void;
  onGrade4Event?: (event: Grade4WorldEvent) => void;
  onGrade5Event?: (event: Grade5WorldEvent) => void;
  onGrade6Event?: (event: Grade6WorldEvent) => void;
  onOpenNpc: (npc: NpcDefinition) => void;
  onContextLost?: (lost: boolean) => void;
}

interface ActiveCollectible {
  id: string;
  kind: 'coin' | 'scroll' | 'crystal';
  valueCoins: number;
  valueScore: number;
  x: number;
  y: number;
  z: number;
  mesh: THREE.Group;
  collected: boolean;
}

interface ActiveChapterStation {
  def: Chapter3DStation;
  root: THREE.Group;
  signBoard: THREE.Mesh;
  indicator: THREE.Mesh;
  activeVisual?: THREE.Object3D;
  targetRing?: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  targetX: number;
  targetZ: number;
  colliderRadius: number;
  completed: boolean;
  pushDustCooldown: number;
}

interface ActiveNpc {
  def: NpcDefinition;
  rig: CharacterRig;
}

interface DustParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _camTarget = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();
const _tempColor = new THREE.Color();
const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');

export class WorldEngine {
  private container: HTMLElement;
  private config: WorldEngineConfig;
  private callbacks: EngineCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private sunLight!: THREE.DirectionalLight;
  private waterMesh!: THREE.Mesh;
  private contactShadow!: THREE.Mesh;
  private hero!: CharacterRig;
  private landmarkParts: THREE.Object3D[] = [];

  private isSoftwareGl = false;
  private disposed = false;
  private frameId = 0;
  private clock = new THREE.Clock();

  // Player physics state
  private playerPos = new THREE.Vector3(-13.5, 0, 4.5);
  private playerVelY = 0;
  private playerYaw = Math.PI * 0.45;
  private onGround = true;
  private walkCycle = 0;
  private landSquash = 0;
  private footstepTimer = 0;
  private bridgeCrossed = false;

  // Camera orbit state
  private camYaw = -Math.PI * 0.45;
  private camPitch = 0.42;
  private camDist = 9.5;
  private isDragging = false;
  private cameraPointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Input state
  private keys: Record<string, boolean> = {};
  private touchMove = { x: 0, y: 0 };
  private touchSprint = false;
  private paused = false;

  // World entities & colliders
  private circleColliders: CircleCollider[] = [];
  private boxColliders: BoxCollider[] = [];
  private collectibles: ActiveCollectible[] = [];
  private chapterStations: ActiveChapterStation[] = [];
  private npcs: ActiveNpc[] = [];
  private creatures: AnimatedCreature[] = [];
  private ambientMotes?: THREE.Points;
  private particles: DustParticle[] = [];
  private hudThrottle = 0;
  private lastNearbyNpcId: string | null = null;
  private lastNearbyStationId: string | null = null;
  private lastNearbyG1ActionKey: string | null = null;
  private lastNearbyG2NodeKey: string | null = null;
  private lastNearbyG3NodeKey: string | null = null;
  private lastNearbyG4NodeKey: string | null = null;
  private lastNearbyG5NodeKey: string | null = null;
  private lastNearbyG6NodeKey: string | null = null;
  private lastCarriedId: string | null = null;
  private lastMotion: PlayerMotionState = 'Diam';
  private lastRegionId: Grade1RegionId | null = null;
  private discoveredRegionIds = new Set<Grade1RegionId>(['desa-ceria']);

  // Grade 1 dedicated interactive playground, 9 subject worlds & open-world interiors
  private exteriorGroup = new THREE.Group();
  private outdoorLightsGroup = new THREE.Group();
  private activeInterior: Grade1InteriorRuntime | null = null;
  private savedExteriorPos = { x: -112, z: 0.5, yaw: Math.PI * 0.5 };
  private heroPoseKind: 'jump-jack' | 'balance' | 'stretch' | 'march' | null = null;
  private heroPoseTimer = 0;

  // Unified Character Animation State Machine, Sitting & NPC Choreography
  private playerAnimState: CharacterAnimState = 'idle';
  private playerForcedAnim: CharacterAnimState | null = null;
  private playerForcedTimer = 0;
  private standingUpTimer = 0;
  private turningTimer = 0;
  private activeSeat: Grade1SeatSpot | null = null;
  private npcAnimOverrides = new Map<string, { state: CharacterAnimState; timer: number }>();
  private talkingNpcId: string | null = null;
  private lastSeatedId: string | null = null;
  private lastForcedPose: CharacterAnimState = 'idle';
  private lastRideKind: 'swing' | 'seesaw' | 'carousel' | 'slide' | null = null;

  private grade1Runtime: Grade1WorldRuntime | null = null;
  private grade1CompletedRegions: string[] = [];
  private grade1GuideArrow: THREE.Group | null = null;
  private slideRideAnim: {
    active: boolean;
    t: number;
    climbStart: { x: number; y: number; z: number };
    climbTop: { x: number; y: number; z: number };
    start: { x: number; y: number; z: number };
    end: { x: number; y: number; z: number };
    coopNpcId?: string;
  } | null = null;
  private activeSwingRide: {
    active: boolean;
    pumpBoost: number;
    dismountCooldown: number;
    coopNpcId?: string;
  } | null = null;
  private activeSeesawRide: {
    active: boolean;
    angle: number;
    vel: number;
    dismountCooldown: number;
    coopNpcId?: string;
  } | null = null;
  private activeCarouselRide: {
    active: boolean;
    angle: number;
    speed: number;
    dismountCooldown: number;
  } | null = null;
  private climbWallAnim: {
    active: boolean;
    t: number;
    start: { x: number; y: number; z: number };
    top: { x: number; y: number; z: number };
  } | null = null;
  private sequenceProgress = 0;
  private playgroundStarRespawnTimer = 0;
  private playgroundObstacleResetTimer = 0;
  private grade1Bag: Grade1BagState | null = null;
  private grade1TrashQueue: boolean[] = [];
  private grade1ActionAnimTimer = 0;
  private grade1StepNoteCooldown = 0;
  private grade1BalanceTimer = 0;
  private carriedItem: Grade1ActivePickup | null = null;
  private carriedAttachMesh: THREE.Group | null = null;
  private trampolineCooldown = 0;
  private trampolineNoticed = false;

  // Grade 2 Desa Ceria life-simulation runtime state
  private grade = 1;
  private grade2Runtime: Grade2WorldRuntime | null = null;
  private grade2SimState: Grade2SimState | null = null;
  private grade2ActionAnimTimer = 0;

  // Grade 3 Hutan Misteri exploration adventure state
  private grade3Runtime: Grade3WorldRuntime | null = null;
  private grade3ExpState: Grade3ExpState | null = null;

  // Grade 4 Pulau Teka-Teki puzzle adventure state
  private grade4Runtime: Grade4WorldRuntime | null = null;
  private grade4PuzzleState: Grade4PuzzleState | null = null;
  private carriedCrystalId: string | null = null;
  private carriedCrystalLabel: string | null = null;
  private carriedCrystalMesh: THREE.Group | null = null;

  // Grade 5 Laboratorium Ilmuwan Muda state
  private grade5Runtime: Grade5WorldRuntime | null = null;
  private grade5LabState: Grade5LabState | null = null;

  // Grade 6 Kerajaan Penjaga Ilmu state
  private grade6Runtime: Grade6WorldRuntime | null = null;
  private grade6TrialState: Grade6TrialState | null = null;

  // Shared straight-road gates, signposts, park benches & Taman Bermain Ceria for Grades 2–6
  private linearExtrasRuntime: LinearRoadExtrasRuntime | null = null;
  private linearSwingBoost = 0;

  // Textures & geometries to dispose cleanly
  private disposables: Array<{ dispose: () => void }> = [];

  constructor(
    container: HTMLElement,
    config: WorldEngineConfig,
    callbacks: EngineCallbacks
  ) {
    this.container = container;
    this.config = config;
    this.grade = config.theme.grade;
    if (this.grade === 1) {
      this.grade1CompletedRegions = [...(config.grade1Context?.completedRegions ?? [])];
      this.grade1Bag = createInitialGrade1Bag(
        config.grade1Context?.subjectId ?? 'bahasa-indonesia'
      );
    } else if (this.grade === 2) {
      this.grade2SimState = loadGrade2SimState();
      this.grade1Bag = createInitialGrade1Bag(
        config.grade1Context?.subjectId ?? 'matematika'
      );
    } else if (this.grade === 3) {
      this.grade3ExpState = loadGrade3ExpState();
    } else if (this.grade === 4) {
      this.grade4PuzzleState = loadGrade4PuzzleState();
    } else if (this.grade === 5) {
      this.grade5LabState = loadGrade5LabState();
    } else if (this.grade === 6) {
      this.grade6TrialState = loadGrade6TrialState();
    }
    this.callbacks = callbacks;
    this.init();
  }

  private isBridgePassable(): boolean {
    if (this.grade === 4) {
      return Boolean(this.grade4PuzzleState?.bridgeExtended);
    }
    return true;
  }

  private getDefaultSpawn() {
    if (this.grade === 1) return { x: -112, z: 0.5, yaw: Math.PI * 0.5 };
    return { x: -118, z: getRoadCenterZ(-118, this.grade), yaw: Math.PI * 0.5 };
  }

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

  private init() {
    this.isSoftwareGl = this.detectSoftwareGl();
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';

    this.container.appendChild(this.renderer.domElement);

    // WebGL Context Loss Safety
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    // Scene & Horizon Sky Fog
    this.scene = new THREE.Scene();
    const { skyHex, fogHex, fogDensity } = this.config.theme;
    this.scene.background = new THREE.Color(skyHex);
    this.scene.fog = new THREE.FogExp2(fogHex, fogDensity);

    // Studio RoomEnvironment reflection map
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.disposables.push(envTex);
    pmrem.dispose();

    // Camera
    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.2, 420);
    this.camDist = 11.2;

    // 3-Point Outdoor Lighting Rig (Tailored per Grade 1..6 atmosphere)
    this.scene.add(this.exteriorGroup);
    this.scene.add(this.outdoorLightsGroup);
    const { hemiSkyHex, hemiGroundHex, sunColorHex, sunIntensity } = this.config.theme;
    const hemi = new THREE.HemisphereLight(hemiSkyHex, hemiGroundHex, 0.78);
    this.outdoorLightsGroup.add(hemi);

    this.sunLight = new THREE.DirectionalLight(sunColorHex, sunIntensity);
    this.sunLight.position.set(28, 42, 22);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    const d = 38;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 110;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.outdoorLightsGroup.add(this.sunLight);
    this.outdoorLightsGroup.add(this.sunLight.target);

    const rimLight = new THREE.DirectionalLight(hemiSkyHex, 0.45);
    rimLight.position.set(-25, 18, -28);
    this.outdoorLightsGroup.add(rimLight);

    // Build World Geometry & Grade-Specific Wildlife
    this.buildTerrainAndOcean();
    this.buildArchitectureAndProps();
    this.buildHero();
    this.buildNpcs();
    this.buildCollectibles();
    this.buildChapterStations();
    this.buildCreatures();
    this.buildAmbientMotes();
    this.buildSkyClouds();
    if (this.grade === 1) {
      this.buildGrade1GuideArrow();
      this.updateGrade1RegionProgress(this.grade1CompletedRegions);
    }

    // Place hero grounded at active chapter zone spawn
    const sp = this.config.chapterMission?.spawnPoint ?? this.getDefaultSpawn();
    this.playerPos.set(
      sp.x,
      getWalkableHeight(sp.x, sp.z, this.grade, this.isBridgePassable()),
      sp.z
    );
    this.playerYaw = sp.yaw;
    this.camYaw = -this.playerYaw;
    this.hero.root.position.copy(this.playerPos);
    this.hero.root.rotation.y = this.playerYaw;

    // Position camera immediately behind hero on first frame
    this.updateCamera(1);

    // Pre-compile shaders on hardware GPUs
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    sound3d.startBgm(
      this.config.theme.grade,
      this.config.grade1Context?.subjectId
    );
    this.attachEvents();
    this.clock.start();
    this.tick();
  }

  private buildTerrainAndOcean() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const grassTex = createGrassDetailTexture(maxAniso);
    this.disposables.push(grassTex);

    // 1. Vertex-colored Oblong Island Terrain Mesh (shared straight East-West layout for Grades 1–6)
    const sizeX = 340;
    const sizeZ = 190;
    const segsX = 190;
    const segsZ = 110;
    const terrainGeo = new THREE.PlaneGeometry(sizeX, sizeZ, segsX, segsZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = getRawTerrainHeight(x, z, this.grade);
      posAttr.setY(i, y);

      const nearRiver =
        this.grade === 1
          ? Math.abs(x - getGrade1RiverCenterX(z)) < getGrade1RiverHalfWidth(z) + 1.4
          : this.grade === 3
          ? Math.abs(x - getGrade3RiverCenterX(z)) < getGrade3RiverHalfWidth(z) + 1.4 ||
            (Math.abs(x + 82) < 3.4 && Math.abs(z - getRoadCenterZ(-82, 3)) < 30) ||
            Math.hypot(x - 44, z - (getRoadCenterZ(44, 3) - 21)) < 5.2 ||
            Math.hypot((x - 54) / 14, (z - 28) / 9) < 1.04
          : this.grade === 4
          ? Math.abs(x - getGrade4ChannelCenterX(z)) < getGrade4ChannelHalfWidth(z) + 1.4 ||
            Math.hypot((x - 86) / 13, (z - 25) / 8.5) < 1.04
          : this.grade === 6
          ? Math.abs(x - getRiverCenterX(z, 6)) < getRiverHalfWidth(z, 6) + 1.4 ||
            Math.hypot((x - 21) / 11, (z + 21) / 8) < 1.04 ||
            Math.hypot((x - 21) / 11, (z - 22) / 8) < 1.04
          : Math.abs(x - getRiverCenterX(z, this.grade)) < getRiverHalfWidth(z, this.grade) + 1.4;
      const boundaryFactor =
        this.grade === 1
          ? Math.hypot(x / 145, z / 64)
          : getIslandBoundaryFactor(x, z, this.grade);
      const inBeachSand =
        this.grade === 1
          ? (x >= 31 && x <= 57 && z > 10 && y < 1.35) || boundaryFactor > 0.87
          : (this.grade === 4 && x >= -128 && x <= -100 && z > 10 && y < 1.35) ||
            boundaryFactor > 0.87;
      const isOuterShore = boundaryFactor > 0.89;

      if (y < 0.05 || isOuterShore || inBeachSand) {
        // Sandy shoreline, beach cove & riverbed
        _tempColor.setHex(nearRiver ? 0xc2a378 : 0xfde68a);
      } else if (isOnRoad(x, z, this.grade)) {
        // Themed village footpath
        _tempColor.setHex(this.config.theme.roadHex);
      } else if (y > 4.2) {
        // High rocky/emerald hilltops
        _tempColor.setHex(
          y > 6.2 ? this.config.theme.peakHex : this.config.theme.hillHex
        );
      } else {
        // Lush themed grass with subtle variation
        const patch = Math.sin(x * 0.14) * Math.cos(z * 0.14) * 0.04;
        const [gr, gg, gb] = this.config.theme.grassBaseRgb;
        _tempColor.setRGB(gr + patch, gg + patch, gb);
      }

      colors[i * 3] = _tempColor.r;
      colors[i * 3 + 1] = _tempColor.g;
      colors[i * 3 + 2] = _tempColor.b;
    }

    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();
    this.disposables.push(terrainGeo);

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: grassTex,
      roughness: 0.9,
      metalness: 0.0,
    });
    this.disposables.push(terrainMat);

    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    this.exteriorGroup.add(terrainMesh);

    // 2. Expansive Ocean & River Water Surface (extends to horizon)
    const waterW = 680;
    const waterH = 460;
    const waterGeo = new THREE.PlaneGeometry(waterW, waterH, 48, 48);
    waterGeo.rotateX(-Math.PI / 2);
    this.disposables.push(waterGeo);

    const waterMat = new THREE.MeshPhysicalMaterial({
      color: this.config.theme.waterHex,
      roughness: 0.18,
      metalness: 0.05,
      transparent: true,
      opacity: 0.84,
      clearcoat: this.isSoftwareGl ? 0 : 0.8,
      clearcoatRoughness: 0.15,
    });
    this.disposables.push(waterMat);

    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.position.y = WATER_LEVEL;
    this.waterMesh.receiveShadow = true;
    this.exteriorGroup.add(this.waterMesh);
  }

  private buildArchitectureAndProps() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const woodTex = createWoodTexture('#92400e', '#5c2808', maxAniso);
    const roofTex = createRoofTileTexture(maxAniso);
    this.disposables.push(woodTex, roofTex);

    const isGrade1 = this.grade === 1;
    const isGrade2 = this.grade === 2;
    const isGrade3 = this.grade === 3;
    const isGrade4 = this.grade === 4;
    const isGrade5 = this.grade === 5;
    const isGrade6 = this.grade === 6;

    if (isGrade2) {
      // Grade 2 Desa Ceria builds its own East-West river bridge, 8 village/farm locations, enterable buildings & Taman Geometri
      const g2 = buildGrade2World(
        this.exteriorGroup,
        woodTex,
        roofTex,
        maxAniso,
        this.config.grade1Context
      );
      this.grade2Runtime = g2;
      this.disposables.push(...g2.disposables);
      this.boxColliders.push(...g2.boxColliders);
      this.circleColliders.push(...g2.circleColliders);
      this.syncGrade2Visuals();
      if (this.config.grade1Context?.savedArtworks?.length) {
        this.updateGrade1Easels(this.config.grade1Context.savedArtworks);
      }
    } else if (isGrade3) {
      // Grade 3 Hutan Misteri builds its jungle river bridge, waterfall, cave, lab & Kuil Pengetahuan
      const g3 = buildGrade3World(this.scene, woodTex, roofTex);
      this.grade3Runtime = g3;
      this.disposables.push(...g3.disposables);
      this.boxColliders.push(...g3.boxColliders);
      this.circleColliders.push(...g3.circleColliders);

      const lm = createThemedLandmark(3, woodTex, roofTex);
      const lmPos = this.config.theme.landmarkPos;
      lm.group.position.set(lmPos.x, getRawTerrainHeight(lmPos.x, lmPos.z, 3) - 0.1, lmPos.z);
      lm.group.rotation.y = lmPos.rotY;
      this.scene.add(lm.group);
      this.landmarkParts.push(...lm.animatedParts);
      this.circleColliders.push({ x: lmPos.x, z: lmPos.z, radius: lm.colliderRadius });
    } else if (isGrade4) {
      // Grade 4 Pulau Teka-Teki builds Labirin Angka, Jembatan Mekanik, Gua Kristal, Secret Doors & Istana Pengetahuan
      const g4 = buildGrade4World(
        this.scene,
        woodTex,
        roofTex,
        this.grade4PuzzleState!
      );
      this.grade4Runtime = g4;
      this.disposables.push(...g4.disposables);
      this.boxColliders.push(...g4.boxColliders);
      this.circleColliders.push(...g4.circleColliders);

      const lm = createThemedLandmark(4, woodTex, roofTex);
      const lmPos = this.config.theme.landmarkPos;
      lm.group.position.set(lmPos.x, getRawTerrainHeight(lmPos.x, lmPos.z, 4) - 0.1, lmPos.z);
      lm.group.rotation.y = lmPos.rotY;
      this.scene.add(lm.group);
      this.landmarkParts.push(...lm.animatedParts);
      this.circleColliders.push({ x: lmPos.x, z: lmPos.z, radius: lm.colliderRadius });
    } else if (isGrade5) {
      // Grade 5 Laboratorium Ilmuwan Muda: dedicated 8-station scientific island + windmill observatory
      const g5 = buildGrade5World(
        this.exteriorGroup,
        woodTex,
        roofTex,
        maxAniso,
        this.grade5LabState!
      );
      this.grade5Runtime = g5;
      this.disposables.push(...g5.disposables);
      this.boxColliders.push(...g5.boxColliders);
      this.circleColliders.push(...g5.circleColliders);

      const lm = createThemedLandmark(5, woodTex, roofTex);
      const lmPos = this.config.theme.landmarkPos;
      lm.group.position.set(lmPos.x, getRawTerrainHeight(lmPos.x, lmPos.z, 5) - 0.1, lmPos.z);
      lm.group.rotation.y = lmPos.rotY;
      this.exteriorGroup.add(lm.group);
      this.landmarkParts.push(...lm.animatedParts);
      this.circleColliders.push({ x: lmPos.x, z: lmPos.z, radius: lm.colliderRadius });
    } else if (isGrade6) {
      // Grade 6 Kerajaan Penjaga Ilmu: dedicated Solar System Orrery, Circle Monument, Royal Trials + Gapura Pendopo
      const g6 = buildGrade6World(
        this.exteriorGroup,
        woodTex,
        roofTex,
        maxAniso,
        this.grade6TrialState!
      );
      this.grade6Runtime = g6;
      this.disposables.push(...g6.disposables);
      this.boxColliders.push(...g6.boxColliders);
      this.circleColliders.push(...g6.circleColliders);

      const lm = createThemedLandmark(6, woodTex, roofTex);
      const lmPos = this.config.theme.landmarkPos;
      lm.group.position.set(lmPos.x, getRawTerrainHeight(lmPos.x, lmPos.z, 6) - 0.1, lmPos.z);
      lm.group.rotation.y = lmPos.rotY;
      this.exteriorGroup.add(lm.group);
      this.landmarkParts.push(...lm.animatedParts);
      this.circleColliders.push({ x: lmPos.x, z: lmPos.z, radius: lm.colliderRadius });
    } else {
      // Grade 1 Negeri Pelangi
      const bridgeDef = getBridgeBounds(this.grade);
      const bridge = createWoodenBridge(woodTex);
      bridge.position.set(bridgeDef.centerX, 0, bridgeDef.centerZ);
      this.exteriorGroup.add(bridge);

      const g1 = buildGrade1World(
        this.exteriorGroup,
        woodTex,
        roofTex,
        maxAniso,
        this.config.grade1Context
      );
      this.grade1Runtime = g1;
      this.disposables.push(...g1.disposables);
      this.boxColliders.push(...g1.boxColliders);
      this.circleColliders.push(...g1.circleColliders);
      if (this.config.grade1Context?.savedArtworks?.length) {
        this.updateGrade1Easels(this.config.grade1Context.savedArtworks);
      }
    }

    // Add unified BAB 1–8 road arches, directional signposts, park benches & Taman Bermain Ceria for Grades 2–6
    if (this.grade >= 2 && this.grade <= 6) {
      const linearExtras = buildLinearRoadExtras(
        this.grade as 2 | 3 | 4 | 5 | 6,
        maxAniso
      );
      this.linearExtrasRuntime = linearExtras;
      this.exteriorGroup.add(linearExtras.root);
      this.disposables.push(...linearExtras.disposables);
      this.boxColliders.push(...linearExtras.boxColliders);
      this.circleColliders.push(...linearExtras.circleColliders);
    }

    // 2C. Chapter-Specific Zone Banner Arch & Micro-Decor Props
    if (this.config.chapterMission) {
      const arch = createChapterZoneArchMesh(
        this.config.chapterMission.zoneTitle,
        this.config.chapterMission.accentHex,
        woodTex,
        maxAniso
      );
      const { x: ax, z: az, rotY } = this.config.chapterMission.archPos;
      arch.group.position.set(ax, getRawTerrainHeight(ax, az, this.grade) - 0.05, az);
      arch.group.rotation.y = rotY;
      this.scene.add(arch.group);
      this.disposables.push(...arch.textures);

      // Place chapter-specific scenic props near each active station
      this.config.chapterMission.stations.forEach((st, idx) => {
        const px = st.x + (idx % 2 === 0 ? 1.8 : -1.8);
        const pz = st.z + (idx % 2 === 0 ? -1.4 : 1.5);
        if (!isInDeepWater(px, pz, this.grade)) {
          const prop = createChapterDecorProp(
            this.config.theme.grade,
            this.config.chapterMission!.chapterNumber,
            idx
          );
          prop.position.set(px, getWalkableHeight(px, pz, this.grade) - 0.02, pz);
          this.scene.add(prop);
        }
      });
    }

    // 4. Grade-Specific Trees & Flora around island (avoiding road, river, hubs & stations)
    const pgAnchor = getPlaygroundAnchor(this.grade);
    const pgX = pgAnchor.x;
    const stationCoords = getStationCoords(this.grade);
    const treePositions: Array<{ x: number; z: number; variant: number; scale: number }> = [
      { x: -132, z: -24, variant: 0, scale: 1.1 },
      { x: -130, z: 24, variant: 1, scale: 1.05 },
      { x: -98, z: -28, variant: 1, scale: 1.05 },
      { x: -96, z: 26, variant: 0, scale: 1.0 },
      { x: -64, z: -28, variant: 0, scale: 1.1 },
      { x: -62, z: 28, variant: 1, scale: 1.05 },
      { x: -28, z: -32, variant: 1, scale: 1.1 },
      { x: -48, z: 34, variant: 0, scale: 1.0 },
      { x: 6, z: 34, variant: 1, scale: 1.05 },
      { x: -12, z: -28, variant: 0, scale: 1.15 },
      { x: 10, z: -28, variant: 1, scale: 1.1 },
      { x: 12, z: 24, variant: 0, scale: 1.05 },
      { x: 30, z: -28, variant: 1, scale: 1.0 },
      { x: 56, z: -28, variant: 0, scale: 1.05 },
      { x: 58, z: 28, variant: 1, scale: 1.0 },
      { x: 94, z: -28, variant: 0, scale: 1.1 },
      { x: 96, z: 28, variant: 1, scale: 1.05 },
      { x: 130, z: -24, variant: 0, scale: 1.15 },
      { x: 132, z: 22, variant: 1, scale: 1.05 },
    ];

    const isDecorBlocked = (x: number, z: number) => {
      if (isGrade1) {
        if (Math.abs(z) < 5.6) return true;
        const riverX = getGrade1RiverCenterX(z);
        if (Math.abs(x - riverX) < 6.2) return true;
        if (Math.hypot(x - pgX, z - 28) < 22) return true; // Taman Bermain Ceria
        if (Math.abs(x - pgX) < 5.2 && z >= 0 && z <= 32) return true; // Taman Bermain spur
        if (x > 29 && x < 58 && z > 6) return true; // Pantai cove
        for (const reg of GRADE1_OPEN_WORLD_REGIONS) {
          if (Math.hypot(x - reg.spawnX, z - reg.spawnZ) < 18.5) return true;
        }
        return false;
      }

      const roadZ = getRoadCenterZ(x, this.grade);
      if (Math.abs(z - roadZ) < 6.0) return true;
      if (getIslandBoundaryFactor(x, z, this.grade) > 0.85) return true;
      const riverX =
        this.grade === 3
          ? getGrade3RiverCenterX(z)
          : this.grade === 4
          ? getGrade4ChannelCenterX(z)
          : getRiverCenterX(z, this.grade);
      if (Math.abs(x - riverX) < (this.grade === 4 ? 8.4 : 6.4)) return true;
      if (Math.hypot(x - pgAnchor.x, z - pgAnchor.z) < 21.5) return true;
      const pgRoadZ = getRoadCenterZ(pgAnchor.x, this.grade);
      if (
        Math.abs(x - pgAnchor.x) < 5.2 &&
        z >= Math.min(pgRoadZ, pgAnchor.z) - 2 &&
        z <= Math.max(pgRoadZ, pgAnchor.z) + 2
      ) {
        return true;
      }
      if (
        stationCoords.some(
          (st) => Math.abs(x - st.x) < 14.5 && Math.abs(z - st.z) < 21.5
        )
      ) {
        return true;
      }
      if (isGrade3) {
        const wfZ = getRoadCenterZ(44, 3) - 21;
        if (Math.hypot(x - 44, z - wfZ) < 11) return true;
        if (Math.hypot((x - 54) / 15, (z - 28) / 10) < 1.05) return true;
        if (Math.abs(x + 82) < 5.5 && Math.abs(z - getRoadCenterZ(-82, 3)) < 32) return true;
      }
      if (isGrade4) {
        if (Math.abs(x + 82) < 16 && Math.abs(z - (getRoadCenterZ(-82, 4) - 14)) < 16) return true;
        if (x >= -128 && x <= -100 && z > 10) return true;
        if (Math.hypot((x - 86) / 14, (z - 25) / 9.5) < 1.05) return true;
      }
      if (isGrade6) {
        if (Math.hypot((x - 21) / 12, (z + 21) / 9) < 1.05) return true;
        if (Math.hypot((x - 21) / 12, (z - 22) / 9) < 1.05) return true;
      }
      return false;
    };

    treePositions.forEach((tp) => {
      if (isDecorBlocked(tp.x, tp.z)) return;
      if (isInDeepWater(tp.x, tp.z, this.grade) || isOnRoad(tp.x, tp.z, this.grade)) return;
      const tree = createGradeTree(this.config.theme.grade, tp.variant, tp.scale);
      tree.position.set(tp.x, getRawTerrainHeight(tp.x, tp.z, this.grade) - 0.1, tp.z);
      tree.rotation.y = (tp.x * 0.7 + tp.z * 0.3) % (Math.PI * 2);
      this.exteriorGroup.add(tree);
      this.circleColliders.push({
        x: tp.x,
        z: tp.z,
        radius: 0.62 * tp.scale,
      });
    });

    // 5. Instanced Grass Tufts & Coastal Rocks
    const tuftGeo = new THREE.ConeGeometry(0.18, 0.55, 5);
    tuftGeo.translate(0, 0.275, 0);
    const tuftMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85 });
    const tuftCount = 220;
    const grassInstances = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
    this.disposables.push(tuftGeo, tuftMat);

    let gPlaced = 0;
    for (let i = 0; i < 720 && gPlaced < tuftCount; i++) {
      const angle = i * 2.39996;
      const gx = ((i * 73) % 268) - 134;
      const gz = ((i * 41) % 96) - 48;
      const gy = getRawTerrainHeight(gx, gz, this.grade);
      if (gy < 0.25 || isOnRoad(gx, gz, this.grade) || isDecorBlocked(gx, gz)) continue;

      _dummyObj.position.set(gx, gy - 0.05, gz);
      _dummyObj.rotation.set(0, angle, 0);
      const s = 0.75 + ((i * 7) % 10) * 0.05;
      _dummyObj.scale.set(s, s, s);
      _dummyObj.updateMatrix();
      grassInstances.setMatrixAt(gPlaced, _dummyObj.matrix);

      _tempColor.setHSL(0.32 + ((i % 5) - 2) * 0.015, 0.65, 0.45 + (i % 3) * 0.05);
      grassInstances.setColorAt(gPlaced, _tempColor);
      gPlaced++;
    }
    grassInstances.count = gPlaced;
    grassInstances.instanceMatrix.needsUpdate = true;
    if (grassInstances.instanceColor) grassInstances.instanceColor.needsUpdate = true;
    grassInstances.computeBoundingSphere();
    this.exteriorGroup.add(grassInstances);

    // Coastal & Hill Boulders
    const rockGeo = new THREE.DodecahedronGeometry(0.95, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    const rockCount = 56;
    const rockInstances = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    rockInstances.castShadow = !this.isSoftwareGl;
    rockInstances.receiveShadow = true;
    this.disposables.push(rockGeo, rockMat);

    let rPlaced = 0;
    for (let i = 0; i < 240 && rPlaced < rockCount; i++) {
      const a = (i / rockCount) * Math.PI * 2 + 0.3;
      const rx = Math.cos(a) * (95 + (i % 40));
      const rz = Math.sin(a) * (42 + (i % 16));
      if (isOnRoad(rx, rz, this.grade) || isDecorBlocked(rx, rz)) continue;
      const ry = getRawTerrainHeight(rx, rz, this.grade);
      if (ry < -1.0) continue;

      const s = 0.65 + (i % 5) * 0.25;
      _dummyObj.position.set(rx, ry + s * 0.3, rz);
      _dummyObj.rotation.set(i * 0.4, i * 1.1, 0);
      _dummyObj.scale.set(s * 1.2, s * 0.85, s);
      _dummyObj.updateMatrix();
      rockInstances.setMatrixAt(rPlaced, _dummyObj.matrix);

      _tempColor.setHex(i % 2 === 0 ? 0x64748b : 0x78716c);
      rockInstances.setColorAt(rPlaced, _tempColor);
      rPlaced++;

      this.circleColliders.push({
        x: rx,
        z: rz,
        radius: s * 0.92,
        topY: ry + s * 0.78,
        climbable: s < 1.05,
      });
    }
    rockInstances.count = rPlaced;
    rockInstances.instanceMatrix.needsUpdate = true;
    if (rockInstances.instanceColor) rockInstances.instanceColor.needsUpdate = true;
    rockInstances.computeBoundingSphere();
    this.exteriorGroup.add(rockInstances);
  }

  private buildHero() {
    const grade = this.config.theme.grade;
    const g1Ctx = this.config.grade1Context;
    this.hero = createCartoonCharacter(
      getHeroColors(
        this.config.heroStyle,
        grade,
        g1Ctx?.subjectId,
        g1Ctx?.religion,
        g1Ctx?.localRegion
      ),
      {
        grade,
        hasBackpack: true,
        hasHat: false,
        heroStyle: this.config.heroStyle,
        accessory: this.config.equippedAccessory,
        grade1Subject: g1Ctx?.subjectId,
        religion: g1Ctx?.religion,
        localRegion: g1Ctx?.localRegion,
      }
    );
    this.scene.add(this.hero.root);

    // Soft radial contact shadow beneath hero feet
    const shadowTex = createContactShadowTexture();
    this.disposables.push(shadowTex);
    const shadowGeo = new THREE.PlaneGeometry(1.35, 1.35);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    this.disposables.push(shadowGeo, shadowMat);
    this.contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.scene.add(this.contactShadow);
  }

  private buildNpcs() {
    const grade = this.config.theme.grade;
    const baseList =
      this.config.chapterMission?.chapterNpcsOverrides ?? this.config.theme.npcs;
    const npcList =
      (grade === 1 || grade === 2) && !this.config.chapterMission?.chapterNpcsOverrides
        ? [
            ...baseList,
            ...(this.grade1Runtime?.openWorldNpcs ?? this.grade2Runtime?.extraNpcs ?? []),
          ]
        : baseList;
    npcList.forEach((def) => {
      const existingSeesawBuddy =
        def.id === 'g1-pg-budi'
          ? this.grade1Runtime?.playground?.seesaw?.buddyRig
          : undefined;
      const rig =
        existingSeesawBuddy ??
        createCartoonCharacter(def.colors, {
          grade,
          hasBackpack: false,
          hasHat: Boolean(def.colors.hat),
          isNpc: true,
          npcRoleStyle: def.roleStyle,
        });
      const y = getWalkableHeight(def.x, def.z, this.grade);
      if (!existingSeesawBuddy) {
        rig.root.position.set(def.x, y, def.z);
        rig.root.rotation.y = def.facingY;
        this.exteriorGroup.add(rig.root);
      }

      this.npcs.push({ def, rig });
      this.circleColliders.push({ x: def.x, z: def.z, radius: 0.55 });
    });
  }

  private buildCollectibles() {
    const hasChapterStations = Boolean(this.config.chapterMission);
    this.config.theme.collectibles.forEach((sp) => {
      // When a specific chapter mission is active, replace generic scrolls with chapter 3D stations
      if (hasChapterStations && sp.kind === 'scroll') return;
      const mesh = createCollectibleMesh(sp.kind);
      const groundY = getWalkableHeight(sp.x, sp.z, this.grade);
      const y = groundY + (sp.kind === 'scroll' ? 1.05 : 0.9);
      mesh.position.set(sp.x, y, sp.z);
      this.exteriorGroup.add(mesh);

      this.collectibles.push({
        ...sp,
        y,
        mesh,
        collected: false,
      });
    });
  }

  private buildChapterStations() {
    const mission = this.config.chapterMission;
    if (!mission) return;
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    mission.stations.forEach((st) => {
      const built = createChapterStationMesh(st, maxAniso);
      this.disposables.push(...built.textures);
      const gy = getWalkableHeight(st.x, st.z, this.grade);
      built.root.position.set(st.x, gy, st.z);
      this.exteriorGroup.add(built.root);

      const targetX = st.x + (st.targetOffsetX ?? 0);
      const targetZ = st.z + (st.targetOffsetZ ?? 0);
      if (built.targetRing) {
        const tgy = getWalkableHeight(targetX, targetZ, this.grade);
        built.targetRing.position.set(targetX, tgy + 0.08, targetZ);
        this.scene.add(built.targetRing);
      }

      this.chapterStations.push({
        def: st,
        root: built.root,
        signBoard: built.signBoard,
        indicator: built.indicator,
        activeVisual: built.activeVisual,
        targetRing: built.targetRing,
        x: st.x,
        y: gy,
        z: st.z,
        targetX,
        targetZ,
        colliderRadius: built.colliderRadius,
        completed: false,
        pushDustCooldown: 0,
      });
    });
  }

  private buildCreatures() {
    const grade = this.config.theme.grade;
    const spots =
      grade === 1
        ? [
            [-9, 10],
            [-18, -8],
            [-25, 12],
            [14, -6],
            [22, 8],
            [27, -17],
            [-6, -21],
            [4, 18],
          ]
        : [
            [-100, getRoadCenterZ(-100, grade) - 14],
            [-68, getRoadCenterZ(-68, grade) + 13],
            [-36, getRoadCenterZ(-36, grade) - 14],
            [-12, getRoadCenterZ(-12, grade) + 13],
            [36, getRoadCenterZ(36, grade) - 14],
            [56, getRoadCenterZ(56, grade) + 13],
            [80, getRoadCenterZ(80, grade) - 14],
            [106, getRoadCenterZ(106, grade) + 13],
          ];
    spots.forEach(([cx, cz], idx) => {
      if (grade >= 2 && isInDeepWater(cx, cz, grade)) return;
      const creature = createGradeCreature(grade, idx, cx, cz);
      if (grade >= 2) {
        creature.baseY = getRawTerrainHeight(cx, cz, grade);
        creature.group.position.y = creature.baseY;
      }
      this.exteriorGroup.add(creature.group);
      this.creatures.push(creature);
    });
  }

  private buildAmbientMotes() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996;
      const r = 4 + ((i * 17.3) % 44);
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 1.6 + (i % 7) * 0.85;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: this.config.theme.ambientMoteHex,
      size: this.config.theme.grade === 3 || this.config.theme.grade === 5 ? 0.34 : 0.26,
      transparent: true,
      opacity: 0.72,
    });
    this.disposables.push(geo, mat);
    this.ambientMotes = new THREE.Points(geo, mat);
    this.exteriorGroup.add(this.ambientMotes);
  }

  private buildGrade1GuideArrow() {
    const grp = new THREE.Group();
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.55, 8),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.45,
        roughness: 0.28,
      })
    );
    cone.rotation.x = Math.PI / 2;
    cone.position.z = 0.22;
    const tail = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.12, 0.35),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.35,
        roughness: 0.3,
      })
    );
    tail.position.z = -0.14;
    grp.add(cone, tail);
    this.scene.add(grp);
    this.grade1GuideArrow = grp;
  }

  public updateGrade1RegionProgress(completedRegions: string[]) {
    this.grade1CompletedRegions = [...completedRegions];
    if (this.grade !== 1 || !this.grade1Runtime?.regionGates) return;
    const prog = getGrade1RegionProgress(this.grade1CompletedRegions);
    this.grade1Runtime.regionGates.forEach((gate: Grade1RegionGateVisual) => {
      const done = prog.completedSet.has(gate.regionId);
      const unlocked = prog.unlockedSet.has(gate.regionId);
      const hex = done ? 0x10b981 : unlocked ? 0x0284c7 : 0x94a3b8;
      const orbHex = done ? 0x34d399 : unlocked ? 0xfbbf24 : 0x64748b;
      (gate.leftPillar.material as THREE.MeshStandardMaterial).color.setHex(hex);
      (gate.rightPillar.material as THREE.MeshStandardMaterial).color.setHex(hex);
      const orbMat = gate.beaconOrb.material as THREE.MeshStandardMaterial;
      orbMat.color.setHex(orbHex);
      orbMat.emissive.setHex(done ? 0x059669 : unlocked ? 0xd97706 : 0x334155);
      (gate.ringMesh.material as THREE.MeshBasicMaterial).color.setHex(hex);
    });
  }

  private buildSkyClouds() {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
    });
    const puffGeo = new THREE.SphereGeometry(1, 10, 10);
    this.disposables.push(cloudMat, puffGeo);

    for (let c = 0; c < 10; c++) {
      const cloud = new THREE.Group();
      const angle = (c / 10) * Math.PI * 2;
      const dist = 122 + (c % 3) * 20;
      cloud.position.set(
        Math.cos(angle) * dist,
        28 + (c % 4) * 5,
        Math.sin(angle) * dist
      );
      [
        [0, 0, 0, 4.2],
        [-3.2, -0.5, 0.5, 3.0],
        [3.3, -0.4, -0.4, 3.2],
      ].forEach(([px, py, pz, r]) => {
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        puff.position.set(px, py, pz);
        puff.scale.set(r * 1.3, r * 0.75, r);
        cloud.add(puff);
      });
      this.exteriorGroup.add(cloud);
    }
  }

  private spawnDustBurst(x: number, y: number, z: number, count: number, colorHex = 0xe2e8f0) {
    const geo = new THREE.SphereGeometry(0.11, 6, 6);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.75,
    });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat.clone());
      m.position.set(x + (Math.random() - 0.5) * 0.4, y + 0.12, z + (Math.random() - 0.5) * 0.4);
      this.scene.add(m);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 1.8;
      this.particles.push({
        mesh: m,
        vx: Math.cos(a) * spd,
        vy: 1.0 + Math.random() * 1.8,
        vz: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.2,
      });
    }
    geo.dispose();
    mat.dispose();
  }

  // Public Controls API for React HUD & Touch devices
  public setPaused(p: boolean) {
    this.paused = p;
    if (p) {
      this.keys = {};
      this.touchMove = { x: 0, y: 0 };
      this.touchSprint = false;
    }
  }

  public setTouchMove(x: number, y: number) {
    this.touchMove.x = THREE.MathUtils.clamp(x, -1, 1);
    this.touchMove.y = THREE.MathUtils.clamp(y, -1, 1);
  }

  public setTouchSprint(active: boolean) {
    this.touchSprint = active;
  }

  public triggerJump() {
    if (this.paused) return;
    if (this.activeSwingRide?.active) {
      this.dismountSwingRide();
      return;
    }
    if (this.activeSeesawRide?.active) {
      this.dismountSeesawRide();
      return;
    }
    if (this.activeCarouselRide?.active) {
      this.dismountCarouselRide();
      return;
    }
    if (this.activeSeat) {
      this.standUpFromSeat();
      return;
    }
    if (!this.onGround) return;
    this.playerForcedAnim = null;
    this.playerForcedTimer = 0;
    this.playerVelY = 8.4;
    this.onGround = false;
    sound3d.playJump();
    this.spawnDustBurst(this.playerPos.x, this.playerPos.y, this.playerPos.z, 5);
  }

  public triggerInteract() {
    if (this.paused) return;
    const g1Action = this.findNearestGrade1Action();
    const g2Node = this.findNearestGrade2Node();
    const g3Node = this.findNearestGrade3Node();
    const g4Node = this.findNearestGrade4Node();
    const g5Node = this.findNearestGrade5Node();
    const g6Node = this.findNearestGrade6Node();
    const nearStation = this.findNearestStation();
    const nearNpc = this.findNearestNpc();

    const dG1 = g1Action ? g1Action.dist : 999;
    const dG2 = g2Node ? Math.hypot(g2Node.x - this.playerPos.x, g2Node.z - this.playerPos.z) : 999;
    const dG3 = g3Node ? Math.hypot(g3Node.x - this.playerPos.x, g3Node.z - this.playerPos.z) : 999;
    const dG4 = g4Node ? Math.hypot(g4Node.x - this.playerPos.x, g4Node.z - this.playerPos.z) : 999;
    const dG5 = g5Node ? Math.hypot(g5Node.x - this.playerPos.x, g5Node.z - this.playerPos.z) : 999;
    const dG6 = g6Node ? Math.hypot(g6Node.x - this.playerPos.x, g6Node.z - this.playerPos.z) : 999;
    const dStation = nearStation
      ? Math.hypot(nearStation.x - this.playerPos.x, nearStation.z - this.playerPos.z)
      : 999;
    const dNpc = nearNpc
      ? Math.hypot(nearNpc.def.x - this.playerPos.x, nearNpc.def.z - this.playerPos.z)
      : 999;

    if (g1Action && dG1 <= dG2 && dG1 <= dStation && dG1 <= dNpc) {
      this.executeGrade1Action(g1Action);
      return;
    }

    if (g2Node && dG2 <= dStation && dG2 <= dNpc) {
      this.interactGrade2Node(g2Node);
      return;
    }

    if (g3Node && dG3 <= dStation && dG3 <= dNpc) {
      this.interactGrade3Node(g3Node);
      return;
    }

    if (g4Node && dG4 <= dStation && dG4 <= dNpc) {
      this.interactGrade4Node(g4Node);
      return;
    }

    if (g5Node && dG5 <= dStation && dG5 <= dNpc) {
      this.interactGrade5Node(g5Node);
      return;
    }

    if (g6Node && dG6 <= dStation && dG6 <= dNpc) {
      this.interactGrade6Node(g6Node);
      return;
    }

    if (nearStation) {
      if (dStation <= dNpc || !nearNpc) {
        if (nearStation.def.actionType === 'push') {
          this.nudgePushStation(nearStation, 1.15);
          return;
        }
        this.completeStation(nearStation);
        return;
      }
    }

    if (nearNpc) {
      sound3d.playNpcTalk();
      this.talkingNpcId = nearNpc.def.id;
      const faceNpcYaw = Math.atan2(nearNpc.def.x - this.playerPos.x, nearNpc.def.z - this.playerPos.z);
      this.playerYaw = faceNpcYaw;
      this.hero.root.rotation.y = faceNpcYaw;
      this.triggerPlayerPose('listening', 4.0);
      this.callbacks.onOpenNpc(nearNpc.def);
    }
  }

  public resetCameraBehindPlayer() {
    this.camYaw = -this.playerYaw;
    this.camPitch = 0.42;
    this.camDist = 11.2;
  }

  public teleportTo(x: number, z: number, yaw = 0) {
    this.activeSeat = null;
    this.activeSwingRide = null;
    this.activeSeesawRide = null;
    this.activeCarouselRide = null;
    this.hero.bodyGroup.rotation.x = 0;
    this.playerForcedAnim = null;
    this.playerForcedTimer = 0;
    this.slideRideAnim = null;
    if (this.activeInterior) {
      this.disposeActiveInterior();
      this.exteriorGroup.visible = true;
      this.outdoorLightsGroup.visible = true;
      this.camDist = 11.2;
      this.camPitch = 0.42;
    }
    this.playerPos.set(
      x,
      getWalkableHeight(x, z, this.grade, this.isBridgePassable()),
      z
    );
    this.playerYaw = yaw;
    this.playerVelY = 0;
    this.onGround = true;
    this.hero.root.position.copy(this.playerPos);
    this.hero.root.rotation.y = this.playerYaw;
    this.resetCameraBehindPlayer();
    this.updateCamera(1);
    this.spawnDustBurst(x, this.playerPos.y + 0.3, z, 8, 0xfbbf24);
  }

  public teleportToRegion(regionId: Grade1RegionId) {
    if (this.grade !== 1 && regionId === 'taman-bermain') {
      const pg = getPlaygroundAnchor(this.grade);
      this.teleportTo(pg.x, pg.z - 6.5, 0);
      sound3d.playScroll();
      return;
    }
    const reg = GRADE1_OPEN_WORLD_REGIONS.find((r) => r.id === regionId);
    if (!reg) return;
    if (this.grade === 1 && reg.id !== 'taman-bermain') {
      const prog = getGrade1RegionProgress(this.grade1CompletedRegions);
      if (!prog.unlockedSet.has(reg.id)) {
        sound3d.playAlertCue();
        this.callbacks.onGrade1Event?.({
          type: 'locked-region',
          regionId: reg.id,
          message: `Kawasan ${reg.name} masih terkunci! Selesaikan ${prog.nextTargetRegion.name} dulu ya.`,
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
        });
        return;
      }
    }
    this.teleportTo(reg.spawnX, reg.spawnZ, reg.yaw);
    sound3d.playScroll();
  }

  public triggerHeroPose(pose: 'jump-jack' | 'balance' | 'stretch' | 'march') {
    if (this.activeSeat) this.standUpFromSeat();
    this.playerForcedAnim = null;
    this.playerForcedTimer = 0;
    this.heroPoseKind = pose;
    this.heroPoseTimer = 2.6;
    if (this.grade1Bag) {
      this.grade1Bag.pjokPosesDone += 1;
      this.grade1Bag.activePose = pose;
    }
    sound3d.playPoseSuccess();
    this.spawnDustBurst(this.playerPos.x, this.playerPos.y + 0.6, this.playerPos.z, 10, 0xf97316);
  }

  public triggerPlayerPose(state: CharacterAnimState, durationSec = 3.0) {
    this.heroPoseKind = null;
    this.heroPoseTimer = 0;
    this.playerForcedAnim = state;
    this.playerForcedTimer = durationSec;
    if (state === 'clapping' || state === 'celebrating') {
      sound3d.playPoseSuccess();
      this.spawnDustBurst(this.playerPos.x, this.playerPos.y + 0.9, this.playerPos.z, 6, 0xfbbf24);
    } else if (state === 'praying' || state === 'raising-hand' || state === 'reading' || state === 'writing') {
      sound3d.playScroll();
    }
  }

  public sitInSeat(seat: Grade1SeatSpot) {
    this.heroPoseKind = null;
    this.heroPoseTimer = 0;
    this.activeSeat = seat;
    const seatGroundY = this.activeInterior
      ? 0
      : getWalkableHeight(seat.x, seat.z, this.grade, this.isBridgePassable());
    this.playerVelY = 0;
    this.onGround = true;

    if (seat.locationContext === 'prayer') {
      this.playerForcedAnim = 'praying';
      this.playerForcedTimer = 30;
    } else {
      this.playerForcedAnim = null;
      this.playerForcedTimer = 0;
    }

    sound3d.playLand();
    this.spawnDustBurst(seat.x, seatGroundY + 0.35, seat.z, 6, 0x38bdf8);
    this.callbacks.onGrade1Event?.({
      type: 'sit-seat',
      message:
        seat.locationContext === 'prayer'
          ? `Duduk tenang di ${seat.label}. Gunakan tombol pose untuk Berdoa atau Mendengarkan.`
          : `Duduk nyaman di ${seat.label}! Pilih pose Baca Buku, Tulis, Angkat Tangan, atau gerak WASD untuk berdiri.`,
      rewardCoins: this.grade === 2 ? 0 : 2,
      rewardScore: this.grade === 2 ? 0 : 15,
      rewardXp: this.grade === 2 ? 0 : 5,
    });
  }

  public sitInNearestSeat(): boolean {
    if (this.activeSeat) return true;
    const seats = this.activeInterior
      ? this.activeInterior.seats
      : [
          ...(this.grade1Runtime?.exteriorSeats ?? this.grade2Runtime?.exteriorSeats ?? []),
          ...(this.linearExtrasRuntime?.exteriorSeats ?? []),
        ];
    let best: Grade1SeatSpot | null = null;
    let bestD = 2.6;
    for (const s of seats) {
      const d = Math.hypot(s.x - this.playerPos.x, s.z - this.playerPos.z);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    if (best) {
      this.sitInSeat(best);
      return true;
    }
    return false;
  }

  public standUpFromSeat() {
    if (!this.activeSeat) return;
    const seat = this.activeSeat;
    this.activeSeat = null;
    this.playerForcedAnim = null;
    this.playerForcedTimer = 0;
    this.standingUpTimer = 0.28;

    // Step cleanly clear of the chair/desk without clipping inside seat or table colliders
    const stepDist = seat.style === 'cushion' ? 0.55 : 0.68;
    const stepYaw = seat.style === 'chair' && seat.hasDesk ? seat.facingYaw + Math.PI : seat.facingYaw;
    const candX = seat.x + Math.sin(stepYaw) * stepDist;
    const candZ = seat.z + Math.cos(stepYaw) * stepDist;
    const [rx, rz] = this.resolveCollisions(candX, candZ, seat.id);
    this.playerPos.x = rx;
    this.playerPos.z = rz;
    sound3d.playCoin();
    this.callbacks.onGrade1Event?.({
      type: 'stand-up',
      message: `Berdiri kembali dari ${seat.label}.`,
      rewardCoins: 0,
      rewardScore: 0,
      rewardXp: 0,
    });
  }

  public triggerNpcPose(npcId: string, state: CharacterAnimState, duration = 2.6) {
    this.npcAnimOverrides.set(npcId, { state, timer: duration });
  }

  public getActivePlaygroundRideKind(): 'swing' | 'seesaw' | 'carousel' | 'slide' | null {
    if (this.activeSeesawRide?.active) return 'seesaw';
    if (this.activeSwingRide?.active) return 'swing';
    if (this.activeCarouselRide?.active) return 'carousel';
    if (this.slideRideAnim?.active) return 'slide';
    return null;
  }

  public dismountActiveRide() {
    if (this.activeSeesawRide?.active) this.dismountSeesawRide();
    else if (this.activeSwingRide?.active) this.dismountSwingRide();
    else if (this.activeCarouselRide?.active) this.dismountCarouselRide();
  }

  public startCoopSeesaw(buddyNpcId = 'g1-pg-budi') {
    const pg = this.grade1Runtime?.playground ?? this.linearExtrasRuntime?.playground;
    if (!pg?.seesaw || this.activeInterior) return;
    this.activeSeat = null;
    this.activeSwingRide = null;
    this.activeCarouselRide = null;
    this.activeSeesawRide = {
      active: true,
      angle: -0.24,
      vel: 1.65,
      dismountCooldown: 0.45,
      coopNpcId: buddyNpcId,
    };
    this.playerForcedAnim = 'sitting';
    this.playerForcedTimer = 120;
    sound3d.playCoin();
    this.spawnDustBurst(pg.seesaw.x, pg.seesaw.y + 0.8, pg.seesaw.z, 8, 0xfacc15);
    this.callbacks.onGrade1Event?.({
      type: 'custom-interact',
      message: 'Ayo main jungkat-jungkit berdua bersama Budi! Tekan W/S untuk berjungkat, Lompat/Turun untuk selesai.',
      rewardCoins: 5,
      rewardScore: 25,
      rewardXp: 8,
    });
  }

  public startCoopSwing(buddyNpcId = 'g1-pg-nadia') {
    const pg = this.grade1Runtime?.playground ?? this.linearExtrasRuntime?.playground;
    if (!pg?.swingPos || this.activeInterior) return;
    this.activeSeat = null;
    this.activeSeesawRide = null;
    this.activeCarouselRide = null;
    this.activeSwingRide = {
      active: true,
      pumpBoost: 0.48,
      dismountCooldown: 0.45,
      coopNpcId: buddyNpcId,
    };
    if (this.grade1Runtime) this.grade1Runtime.swingBoost = 0.48;
    else this.linearSwingBoost = 0.48;
    this.playerForcedAnim = 'swinging';
    this.playerForcedTimer = 120;
    this.npcAnimOverrides.set(buddyNpcId, { state: 'clapping', timer: 12.0 });
    sound3d.playCoin();
    this.callbacks.onGrade1Event?.({
      type: 'swing',
      message: 'Nadia mengayunkanmu di Ayunan Pelangi! Tekan W untuk mengayun tinggi, Lompat/Turun untuk bergantian.',
      rewardCoins: 5,
      rewardScore: 25,
      rewardXp: 8,
    });
  }

  public startCoopSlide(buddyNpcId = 'g1-pg-tono') {
    const pg = this.grade1Runtime?.playground ?? this.linearExtrasRuntime?.playground;
    if (!pg?.slideStart || !pg?.slideEnd || this.activeInterior) return;
    this.activeSeat = null;
    this.activeSwingRide = null;
    this.activeSeesawRide = null;
    this.activeCarouselRide = null;
    this.slideRideAnim = {
      active: true,
      t: 0,
      climbStart: pg.slideClimbStart ? { ...pg.slideClimbStart } : { ...pg.slideStart },
      climbTop: pg.slideClimbTop ? { ...pg.slideClimbTop } : { ...pg.slideStart },
      start: { ...pg.slideStart },
      end: { ...pg.slideEnd },
      coopNpcId: buddyNpcId,
    };
    this.playerForcedAnim = 'climbing';
    this.playerForcedTimer = 3.0;
    this.npcAnimOverrides.set(buddyNpcId, { state: 'clapping', timer: 4.5 });
    sound3d.playJump();
    this.spawnDustBurst(pg.slideStart.x, pg.slideStart.y, pg.slideStart.z, 7, 0xfbbf24);
    this.callbacks.onGrade1Event?.({
      type: 'slide-ride',
      message: 'Tono menghitung 1-2-3! Kamu memanjat tangga dan meluncur bersama di Perosotan Ceria!',
      rewardCoins: 5,
      rewardScore: 25,
      rewardXp: 8,
    });
  }

  public triggerNpcCelebrate(npcId?: string) {
    const targetList = this.activeInterior ? this.activeInterior.npcEntries : this.npcs;
    const id =
      npcId ??
      this.talkingNpcId ??
      this.findNearestNpc()?.def.id ??
      targetList[0]?.def.id;
    if (id) {
      this.npcAnimOverrides.set(id, { state: 'celebrating', timer: 3.0 });
    }
    this.triggerPlayerPose('celebrating', 2.4);
  }

  public triggerNpcTalk(npcId: string | null) {
    this.talkingNpcId = npcId;
    if (!npcId && this.playerForcedAnim === 'listening') {
      this.playerForcedAnim = null;
      this.playerForcedTimer = 0;
    }
  }

  public openNpcById(npcId: string): boolean {
    const ext = this.npcs.find((n) => n.def.id === npcId);
    const intl = this.activeInterior?.npcEntries.find((n) => n.def.id === npcId);
    const target = ext ?? intl;
    if (!target) return false;
    this.talkingNpcId = target.def.id;
    this.callbacks.onOpenNpc(target.def);
    return true;
  }

  public resetGrade1Activities() {
    if (this.grade !== 1 || !this.grade1Runtime) return;
    const rt = this.grade1Runtime;

    if (this.activeSeat) this.standUpFromSeat();
    if (this.carriedItem) {
      this.carriedItem = null;
      this.clearCarriedAttachMesh();
    }

    rt.pickups.forEach((p) => {
      p.state = 'world';
      p.mesh.visible = true;
    });

    rt.numberSequenceDone = false;
    rt.numberPads.forEach((pad) => {
      if (pad.activated) {
        pad.activated = false;
        pad.mesh.position.y += 0.04;
        const mats = pad.mesh.material as THREE.MeshStandardMaterial[];
        if (mats[2]) {
          mats[2].emissive.setHex(0x000000);
          mats[2].emissiveIntensity = 0;
        }
      }
    });

    rt.interactiveNodes.forEach((node) => {
      if (node.category === 'trash-item') {
        node.completed = false;
        node.mesh.visible = true;
      } else if (node.category === 'plant-plot' && node.stageMeshes) {
        node.plantStage = 0;
        node.stageMeshes.forEach((m, i) => {
          m.visible = i === 0;
        });
      } else if (node.category === 'fruit-tree' && node.detachableFruits) {
        node.detachableFruits.forEach((f) => {
          f.picked = false;
          f.mesh.visible = true;
        });
      } else if (node.category === 'hurdle' || node.category === 'balance-beam') {
        node.completed = false;
      }
    });

    this.grade1TrashQueue = [];
    this.grade1Bag = createInitialGrade1Bag(
      this.config.grade1Context?.subjectId ?? 'bahasa-indonesia'
    );
    sound3d.playScroll();
    this.spawnDustBurst(this.playerPos.x, this.playerPos.y + 0.8, this.playerPos.z, 10, 0x38bdf8);
    this.callbacks.onGrade1Event?.({
      type: 'custom-interact',
      message: 'Semua aktivitas 3D (buah, tanaman, sampah, angka, dan barang) telah disegarkan untuk dimainkan lagi!',
      rewardCoins: 0,
      rewardScore: 0,
      rewardXp: 0,
      bagState: structuredClone(this.grade1Bag),
    });
  }

  private disposeActiveInterior() {
    if (!this.activeInterior) return;
    this.scene.remove(this.activeInterior.root);
    this.activeInterior.disposables.forEach((d) => d.dispose());
    this.activeInterior = null;
  }

  public enterInterior(interiorId: Grade1InteriorId, customReturn?: { x: number; z: number; yaw: number }) {
    if (this.grade < 1 || this.grade > 6) return;
    if (this.activeSeat) this.activeSeat = null;
    this.activeSwingRide = null;
    this.activeSeesawRide = null;
    this.activeCarouselRide = null;
    this.hero.bodyGroup.rotation.x = 0;
    const doorTrigger = (
      this.grade1Runtime?.doorTriggers ??
      this.grade2Runtime?.doorTriggers ??
      this.linearExtrasRuntime?.doorTriggers
    )?.find((d) => d.id === interiorId);
    if (
      this.grade === 1 &&
      interiorId !== 'sekolah-nusantara' &&
      doorTrigger?.regionId &&
      doorTrigger.regionId !== 'taman-bermain'
    ) {
      const prog = getGrade1RegionProgress(this.grade1CompletedRegions);
      if (!prog.unlockedSet.has(doorTrigger.regionId)) {
        sound3d.playAlertCue();
        this.callbacks.onGrade1Event?.({
          type: 'locked-region',
          regionId: doorTrigger.regionId,
          message: `Pintu terkunci! Selesaikan ${prog.nextTargetRegion.name} dulu untuk masuk.`,
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
        });
        return;
      }
    }
    if (customReturn) {
      this.savedExteriorPos = customReturn;
    } else if (doorTrigger) {
      this.savedExteriorPos = {
        x: doorTrigger.returnX,
        z: doorTrigger.returnZ,
        yaw: doorTrigger.returnYaw,
      };
    } else {
      this.savedExteriorPos = {
        x: this.playerPos.x,
        z: this.playerPos.z,
        yaw: this.playerYaw,
      };
    }

    this.disposeActiveInterior();
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const interior = buildGrade1InteriorRoom(
      interiorId,
      this.config.grade1Context?.religion ?? 'islam',
      this.config.grade1Context?.savedArtworks ?? [],
      maxAniso,
      (Math.min(6, Math.max(1, this.grade)) as 1 | 2 | 3 | 4 | 5 | 6)
    );
    this.activeInterior = interior;
    this.exteriorGroup.visible = false;
    this.outdoorLightsGroup.visible = false;
    this.scene.background = new THREE.Color(0x0f172a);
    this.scene.fog = null;
    this.scene.add(interior.root);

    this.playerPos.set(interior.spawnPos.x, 0, interior.spawnPos.z);
    this.playerYaw = interior.spawnPos.yaw;
    this.playerVelY = 0;
    this.onGround = true;
    this.hero.root.position.copy(this.playerPos);
    this.hero.root.rotation.y = this.playerYaw;
    this.playerForcedAnim = 'opening-door';
    this.playerForcedTimer = 0.55;
    this.camYaw = -this.playerYaw;
    this.camPitch = 0.45;
    this.camDist = 6.8;
    this.updateCamera(1);
    sound3d.playDoorTransition(true);
    this.callbacks.onGrade1Event?.({
      type: 'enter-interior',
      interiorId,
      regionId: doorTrigger?.regionId,
      message: `Masuk ke ${interior.title}! (${interior.subtitle})`,
      rewardCoins: 5,
      rewardScore: 25,
      rewardXp: 8,
    });
  }

  public goToSchoolClassroom() {
    if (!this.activeInterior || this.activeInterior.id !== 'sekolah-nusantara') {
      this.enterInterior('sekolah-nusantara');
    }
    if (this.activeInterior && this.activeInterior.id === 'sekolah-nusantara') {
      this.activeSeat = null;
      this.playerPos.set(0.15, 0, -1.25);
      this.playerYaw = Math.PI;
      this.playerVelY = 0;
      this.onGround = true;
      this.hero.root.position.copy(this.playerPos);
      this.hero.root.rotation.y = this.playerYaw;
      this.camYaw = -this.playerYaw;
      this.camPitch = 0.4;
      this.camDist = 6.2;
      this.updateCamera(1);
    }
  }

  public exitInterior() {
    if (!this.activeInterior) return;
    if (this.activeSeat) this.activeSeat = null;
    const prevTitle = this.activeInterior.title;
    const prevId = this.activeInterior.id;
    this.disposeActiveInterior();
    this.exteriorGroup.visible = true;
    this.outdoorLightsGroup.visible = true;
    this.scene.background = new THREE.Color(this.config.theme.skyHex);
    this.scene.fog = new THREE.FogExp2(this.config.theme.fogHex, this.config.theme.fogDensity);

    this.camDist = 11.2;
    this.camPitch = 0.42;
    this.teleportTo(this.savedExteriorPos.x, this.savedExteriorPos.z, this.savedExteriorPos.yaw);
    this.playerForcedAnim = 'opening-door';
    this.playerForcedTimer = 0.45;
    sound3d.playDoorTransition(false);
    this.callbacks.onGrade1Event?.({
      type: 'exit-interior',
      interiorId: prevId,
      message: `Keluar dari ${prevTitle} kembali ke dunia luar.`,
      rewardCoins: 0,
      rewardScore: 0,
      rewardXp: 0,
    });
  }

  public getGrade2SimState(): Grade2SimState | null {
    return this.grade2SimState ? structuredClone(this.grade2SimState) : null;
  }

  public applyGrade2MarketAction(
    action:
      | { kind: 'sell-crop'; crop: CropType }
      | { kind: 'sell-farm' }
      | { kind: 'buy-feed' }
      | { kind: 'buy-fertilizer' }
      | { kind: 'buy-cake' },
    playerCoins: number
  ): { ok: boolean; coinsDelta: number; scoreDelta: number; xpDelta: number; message: string; simState: Grade2SimState | null } {
    const sim = this.grade2SimState;
    if (!sim) {
      return { ok: false, coinsDelta: 0, scoreDelta: 0, xpDelta: 0, message: 'Simulasi tidak aktif.', simState: null };
    }

    if (action.kind === 'sell-crop') {
      const count = sim.cropsInBag[action.crop] ?? 0;
      if (count <= 0) {
        return { ok: false, coinsDelta: 0, scoreDelta: 0, xpDelta: 0, message: `Stok ${action.crop} di tas masih kosong.`, simState: structuredClone(sim) };
      }
      const priceEach = action.crop === 'wortel' ? 6 : action.crop === 'jagung' ? 8 : action.crop === 'kubis' ? 9 : 10;
      const earned = count * priceEach;
      sim.cropsInBag[action.crop] = 0;
      saveGrade2SimState(sim);
      sound3d.playCoin();
      const snapshot = structuredClone(sim);
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: `Terjual ${count} ${action.crop} seharga +${earned} Koin! (${count} × ${priceEach} = ${earned})`,
        rewardCoins: earned,
        rewardScore: 45,
        rewardXp: 12,
        simState: snapshot,
      });
      return {
        ok: true,
        coinsDelta: earned,
        scoreDelta: 45,
        xpDelta: 12,
        message: `Terjual ${count} ${action.crop} (+${earned} Koin)!`,
        simState: snapshot,
      };
    }

    if (action.kind === 'sell-farm') {
      if (sim.eggsAndMilk <= 0) {
        return { ok: false, coinsDelta: 0, scoreDelta: 0, xpDelta: 0, message: 'Belum ada susu/telur untuk dijual.', simState: structuredClone(sim) };
      }
      const qty = sim.eggsAndMilk;
      const earned = qty * 10;
      sim.eggsAndMilk = 0;
      saveGrade2SimState(sim);
      sound3d.playCoin();
      const snapshot = structuredClone(sim);
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: `Terjual ${qty} Susu & Telur (+${earned} Koin)!`,
        rewardCoins: earned,
        rewardScore: 50,
        rewardXp: 15,
        simState: snapshot,
      });
      return { ok: true, coinsDelta: earned, scoreDelta: 50, xpDelta: 15, message: `Terjual ${qty} produk ternak (+${earned} Koin)!`, simState: snapshot };
    }

    if (action.kind === 'buy-feed') {
      const cost = 10;
      if (playerCoins < cost) {
        return { ok: false, coinsDelta: 0, scoreDelta: 0, xpDelta: 0, message: `Koin belum cukup (perlu ${cost} Koin).`, simState: structuredClone(sim) };
      }
      sim.feedBag += 4;
      saveGrade2SimState(sim);
      sound3d.playScroll();
      const snapshot = structuredClone(sim);
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: `Membeli +4 Pakan Ternak (-${cost} Koin)!`,
        rewardCoins: -cost,
        rewardScore: 20,
        rewardXp: 8,
        simState: snapshot,
      });
      return { ok: true, coinsDelta: -cost, scoreDelta: 20, xpDelta: 8, message: 'Berhasil beli +4 Pakan Ternak!', simState: snapshot };
    }

    if (action.kind === 'buy-fertilizer') {
      const cost = 12;
      if (playerCoins < cost) {
        return { ok: false, coinsDelta: 0, scoreDelta: 0, xpDelta: 0, message: `Koin belum cukup (perlu ${cost} Koin).`, simState: structuredClone(sim) };
      }
      sim.fertilizerBag += 2;
      saveGrade2SimState(sim);
      sound3d.playScroll();
      const snapshot = structuredClone(sim);
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: `Membeli +2 Pupuk Subur (-${cost} Koin)!`,
        rewardCoins: -cost,
        rewardScore: 20,
        rewardXp: 8,
        simState: snapshot,
      });
      return { ok: true, coinsDelta: -cost, scoreDelta: 20, xpDelta: 8, message: 'Berhasil beli +2 Pupuk Subur!', simState: snapshot };
    }

    const cost = 15;
    if (playerCoins < cost) {
      return { ok: false, coinsDelta: 0, scoreDelta: 0, xpDelta: 0, message: `Koin belum cukup (perlu ${cost} Koin).`, simState: structuredClone(sim) };
    }
    sim.cakeBag += 3;
    saveGrade2SimState(sim);
    sound3d.playScroll();
    const snapshot = structuredClone(sim);
    this.callbacks.onGrade2Event?.({
      type: 'sim',
      message: `Membeli +3 Paket Kue Dapur (-${cost} Koin)!`,
      rewardCoins: -cost,
      rewardScore: 25,
      rewardXp: 10,
      simState: snapshot,
    });
    return { ok: true, coinsDelta: -cost, scoreDelta: 25, xpDelta: 10, message: 'Berhasil beli +3 Kue Dapur!', simState: snapshot };
  }

  public getGrade3ExpState(): Grade3ExpState | null {
    return this.grade3ExpState ? structuredClone(this.grade3ExpState) : null;
  }

  public markGrade3ChallengeSolved(bab: number): Grade3ExpState | null {
    const exp = this.grade3ExpState;
    if (!exp) return null;
    if (!exp.challengesSolved.includes(bab)) {
      exp.challengesSolved.push(bab);
      saveGrade3ExpState(exp);
    }
    sound3d.playMissionComplete();
    this.spawnDustBurst(
      this.playerPos.x,
      this.playerPos.y + 0.9,
      this.playerPos.z,
      12,
      0x10b981
    );
    const snapshot = structuredClone(exp);
    this.callbacks.onGrade3Event?.({
      type: 'explore',
      bab,
      message: `Tantangan Eksplorasi Wilayah ${bab} berhasil diselesaikan!`,
      rewardCoins: 20,
      rewardScore: 120,
      rewardXp: 30,
      expState: snapshot,
    });
    return snapshot;
  }

  public markGrade3KuilCompleted(): Grade3ExpState | null {
    const exp = this.grade3ExpState;
    if (!exp) return null;
    exp.kuilCompleted = true;
    saveGrade3ExpState(exp);
    return structuredClone(exp);
  }

  public getGrade4PuzzleState(): Grade4PuzzleState | null {
    return this.grade4PuzzleState ? structuredClone(this.grade4PuzzleState) : null;
  }

  public markGrade4PuzzleSolved(bab: number): Grade4PuzzleState | null {
    const puz = this.grade4PuzzleState;
    const rt = this.grade4Runtime;
    if (!puz) return null;
    if (!puz.puzzlesSolved.includes(bab)) {
      puz.puzzlesSolved.push(bab);
    }
    if (bab === 2) {
      puz.mazeSolved = true;
    } else if (bab === 3) {
      puz.bridgeExtended = true;
      if (rt) {
        rt.bridgeBarrierWall.visible = false;
        rt.bridgeBarrierCollider.minX = 999;
        rt.bridgeBarrierCollider.maxX = 999;
        rt.bridgeBarrierCollider.minZ = 999;
        rt.bridgeBarrierCollider.maxZ = 999;
      }
    } else if (bab === 4) {
      puz.patternStep = 4;
      if (rt) {
        rt.patternPillars.forEach((pp) => {
          (pp.orb.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.95;
        });
      }
    } else if (bab === 6) {
      if (!puz.doorsUnlocked.includes('door-menara')) {
        puz.doorsUnlocked.push('door-menara');
      }
      const d1 = rt?.secretDoors.find((d) => d.id === 'door-menara');
      if (d1) {
        d1.collider.minX = 999;
        d1.collider.maxX = 999;
        d1.collider.minZ = 999;
        d1.collider.maxZ = 999;
      }
    } else if (bab === 7) {
      if (!puz.doorsUnlocked.includes('door-kuil')) {
        puz.doorsUnlocked.push('door-kuil');
      }
      const d2 = rt?.secretDoors.find((d) => d.id === 'door-kuil');
      if (d2) {
        d2.collider.minX = 999;
        d2.collider.maxX = 999;
        d2.collider.minZ = 999;
        d2.collider.maxZ = 999;
      }
    }

    saveGrade4PuzzleState(puz);
    sound3d.playMissionComplete();
    this.spawnDustBurst(
      this.playerPos.x,
      this.playerPos.y + 1.0,
      this.playerPos.z,
      14,
      0x38bdf8
    );
    const snapshot = structuredClone(puz);
    this.callbacks.onGrade4Event?.({
      type: 'puzzle',
      bab,
      message:
        bab === 3
          ? 'Roda gigi berputar! Jembatan Mekanik terbentang menuju Kepulauan Timur!'
          : bab === 6 || bab === 7
          ? 'Kunci benar! Pintu Rahasia bergeser terbuka!'
          : `Teka-teki Wilayah ${bab} terpecahkan!`,
      rewardCoins: 25,
      rewardScore: 140,
      rewardXp: 35,
      puzzleState: snapshot,
      carriedCrystalLabel: this.carriedCrystalLabel,
    });
    return snapshot;
  }

  public markGrade4IstanaCompleted(): Grade4PuzzleState | null {
    const puz = this.grade4PuzzleState;
    if (!puz) return null;
    puz.istanaCompleted = true;
    saveGrade4PuzzleState(puz);
    return structuredClone(puz);
  }

  public getGrade5LabState(): Grade5LabState | null {
    return this.grade5LabState ? structuredClone(this.grade5LabState) : null;
  }

  public markGrade5ChallengeSolved(bab: number): Grade5LabState | null {
    const lab = this.grade5LabState;
    if (!lab) return null;
    if (!lab.challengesSolved.includes(bab)) {
      lab.challengesSolved.push(bab);
    }
    const beacon = this.grade5Runtime?.beaconByBab.get(bab);
    if (beacon) {
      const mat = beacon.material as THREE.MeshStandardMaterial;
      mat.color.setHex(0xfacc15);
      mat.emissive.setHex(0xd97706);
    }
    saveGrade5LabState(lab);
    sound3d.playMissionComplete();
    this.spawnDustBurst(this.playerPos.x, this.playerPos.y + 1.0, this.playerPos.z, 12, 0xfacc15);
    const snapshot = structuredClone(lab);
    this.callbacks.onGrade5Event?.({
      type: 'lab',
      bab,
      message: `Eksperimen Laboratorium Bab ${bab} berhasil diselesaikan! (+20 Koin · +30 XP)`,
      rewardCoins: 20,
      rewardScore: 120,
      rewardXp: 30,
      labState: snapshot,
    });
    return snapshot;
  }

  public markGrade5AltarCompleted(): Grade5LabState | null {
    const lab = this.grade5LabState;
    if (!lab) return null;
    lab.altarCompleted = true;
    saveGrade5LabState(lab);
    return structuredClone(lab);
  }

  public getGrade6TrialState(): Grade6TrialState | null {
    return this.grade6TrialState ? structuredClone(this.grade6TrialState) : null;
  }

  public markGrade6TrialSolved(bab: number): Grade6TrialState | null {
    const tr = this.grade6TrialState;
    if (!tr) return null;
    if (!tr.trialsSolved.includes(bab)) {
      tr.trialsSolved.push(bab);
    }
    const beacon = this.grade6Runtime?.beaconByBab.get(bab);
    if (beacon) {
      const mat = beacon.material as THREE.MeshStandardMaterial;
      mat.color.setHex(0xfacc15);
      mat.emissive.setHex(0xd97706);
    }
    saveGrade6TrialState(tr);
    sound3d.playMissionComplete();
    this.spawnDustBurst(this.playerPos.x, this.playerPos.y + 1.0, this.playerPos.z, 12, 0xfbbf24);
    const snapshot = structuredClone(tr);
    this.callbacks.onGrade6Event?.({
      type: 'trial',
      bab,
      message: `Ujian Cendekia Bab ${bab} Kerajaan Penjaga Ilmu tuntas! (+25 Koin · +35 XP)`,
      rewardCoins: 25,
      rewardScore: 140,
      rewardXp: 35,
      trialState: snapshot,
    });
    return snapshot;
  }

  public markGrade6ThroneCompleted(): Grade6TrialState | null {
    const tr = this.grade6TrialState;
    if (!tr) return null;
    tr.throneCompleted = true;
    saveGrade6TrialState(tr);
    return structuredClone(tr);
  }

  public respawnToVillage() {
    this.activeSeat = null;
    this.playerForcedAnim = null;
    this.playerForcedTimer = 0;
    const sp = this.config.chapterMission?.spawnPoint ?? this.getDefaultSpawn();
    this.playerPos.set(
      sp.x,
      getWalkableHeight(sp.x, sp.z, this.grade, this.isBridgePassable()),
      sp.z
    );
    this.playerYaw = sp.yaw;
    this.playerVelY = 0;
    this.onGround = true;
    this.resetCameraBehindPlayer();
  }

  private findNearestNpc(): ActiveNpc | null {
    let best: ActiveNpc | null = null;
    let bestDist = 3.8;
    const list: ActiveNpc[] = this.activeInterior
      ? this.activeInterior.npcEntries
      : this.npcs;
    for (const npc of list) {
      const d = Math.hypot(
        npc.def.x - this.playerPos.x,
        npc.def.z - this.playerPos.z
      );
      if (d < bestDist) {
        bestDist = d;
        best = npc;
      }
    }
    return best;
  }

  private findNearestStation(): ActiveChapterStation | null {
    if (this.activeInterior) return null;
    let best: ActiveChapterStation | null = null;
    let bestDist = 3.4;
    for (const st of this.chapterStations) {
      if (st.completed) continue;
      const d = Math.hypot(st.x - this.playerPos.x, st.z - this.playerPos.z);
      if (d < bestDist) {
        bestDist = d;
        best = st;
      }
    }
    return best;
  }

  public getGrade1BagState(): Grade1BagState | null {
    return this.grade1Bag ? structuredClone(this.grade1Bag) : null;
  }

  public applyGrade1BagMutation(
    action: {
      kind:
        | 'eat-fruit'
        | 'word-done'
        | 'color-mixed'
        | 'cube-done'
        | 'english-done'
        | 'shape-color-sorted'
        | 'sentence-built'
        | 'market-purchased'
        | 'sell-good-fruits';
    }
  ): Grade1BagState | null {
    const bag = this.grade1Bag;
    if (!bag) return null;
    if (action.kind === 'eat-fruit') {
      if (bag.goodFruits > 0) {
        bag.goodFruits -= 1;
        bag.eatenFruits += 1;
        sound3d.playCoin();
      }
    } else if (action.kind === 'sell-good-fruits') {
      if (bag.goodFruits > 0) {
        bag.goodFruits = 0;
        sound3d.playCashRegister();
      }
    } else if (action.kind === 'word-done') {
      bag.wordsAssembled += 1;
    } else if (action.kind === 'color-mixed') {
      bag.colorsMixed += 1;
    } else if (action.kind === 'cube-done') {
      bag.cubeNetInspected = true;
    } else if (action.kind === 'english-done') {
      bag.englishWordsHeard += 1;
    } else if (action.kind === 'shape-color-sorted') {
      bag.shapesColorsSorted += 1;
    } else if (action.kind === 'sentence-built') {
      bag.sentencesBuilt += 1;
    } else if (action.kind === 'market-purchased') {
      bag.marketPurchases += 1;
      sound3d.playCashRegister();
    }
    return structuredClone(bag);
  }

  public updateGrade1Easels(
    artworks: Array<{ id: string; title: string; dataUrl: string }>
  ) {
    const targets = [
      ...(this.grade1Runtime?.easelTargets ?? []),
      ...(this.grade2Runtime?.easelTargets ?? []),
      ...(this.activeInterior?.easelTargets ?? []),
    ];
    if (targets.length === 0 || artworks.length === 0) return;

    targets.forEach((easel, idx) => {
      const art = artworks[artworks.length - 1 - idx] ?? artworks[0];
      if (!art?.dataUrl) return;
      const img = new Image();
      img.onload = () => {
        if (this.disposed) return;
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        this.disposables.push(tex);
        const mat = easel.canvasMesh.material as THREE.MeshStandardMaterial;
        mat.map = tex;
        mat.needsUpdate = true;
      };
      img.src = art.dataUrl;
    });
  }

  private findNearestGrade1Action(): Grade1NearbyAction | null {
    const rt = this.grade1Runtime;
    const g2 = this.grade2Runtime;
    const lx = this.linearExtrasRuntime;
    if (!rt && !g2 && !lx) return null;

    if (this.activeSeat) {
      return {
        kind: 'stand-up',
        label: `Berdiri dari ${this.activeSeat.label}`,
        dist: 0,
        targetId: this.activeSeat.id,
      };
    }

    // 0A. Inside a 3D Interior: check Exit Door, Seats, & Interior Interactive Stations
    if (this.activeInterior) {
      const exitD = Math.hypot(
        this.activeInterior.exitDoor.x - this.playerPos.x,
        this.activeInterior.exitDoor.z - this.playerPos.z
      );
      if (exitD < this.activeInterior.exitDoor.radius) {
        return {
          kind: 'exit-door',
          label: `Keluar dari ${this.activeInterior.title}`,
          dist: exitD,
          targetId: this.activeInterior.id,
        };
      }
      let bestSeat: Grade1SeatSpot | null = null;
      let bestSeatDist = 1.95;
      for (const seat of this.activeInterior.seats) {
        const d = Math.hypot(seat.x - this.playerPos.x, seat.z - this.playerPos.z);
        if (d < bestSeatDist) {
          bestSeatDist = d;
          bestSeat = seat;
        }
      }
      let bestIntNode: Grade1InteractiveNode | null = null;
      let bestIntDist = 999;
      for (const node of this.activeInterior.stations) {
        const d = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
        if (d < node.radius && d < bestIntDist) {
          bestIntDist = d;
          bestIntNode = node;
        }
      }
      let bestIntNpcDist = 999;
      for (const npc of this.activeInterior.npcEntries) {
        const d = Math.hypot(npc.def.x - this.playerPos.x, npc.def.z - this.playerPos.z);
        if (d < 3.0 && d < bestIntNpcDist) {
          bestIntNpcDist = d;
        }
      }
      if (bestSeat && bestSeatDist <= bestIntDist && bestSeatDist <= bestIntNpcDist) {
        return {
          kind: 'sit-seat',
          label: `Duduk · ${bestSeat.label}`,
          dist: bestSeatDist,
          targetId: bestSeat.id,
        };
      }
      if (bestIntNode && bestIntDist < bestIntNpcDist) {
        return {
          kind: 'custom-node',
          label: bestIntNode.label,
          dist: bestIntDist,
          targetId: bestIntNode.id,
        };
      }
      return null;
    }

    // 0B. Exterior Door Triggers for Enterable Buildings (Grades 1–6)
    const doorList = rt?.doorTriggers ?? g2?.doorTriggers ?? lx?.doorTriggers ?? [];
    let bestDoor: Grade1DoorTrigger | null = null;
    let bestDoorDist = 999;
    for (const door of doorList) {
      const d = Math.hypot(door.entryX - this.playerPos.x, door.entryZ - this.playerPos.z);
      if (d < door.radius && d < bestDoorDist) {
        bestDoorDist = d;
        bestDoor = door;
      }
    }
    if (bestDoor) {
      return {
        kind: 'enter-door',
        label: bestDoor.label,
        dist: bestDoorDist,
        targetId: bestDoor.id,
      };
    }

    // 0C. Exterior Park Benches & Outdoor Seats (Grades 1–6)
    const extSeats = [
      ...(rt?.exteriorSeats ?? g2?.exteriorSeats ?? []),
      ...(lx?.exteriorSeats ?? []),
    ];
    let bestExtSeat: Grade1SeatSpot | null = null;
    let bestExtSeatDist = 2.05;
    for (const seat of extSeats) {
      const d = Math.hypot(seat.x - this.playerPos.x, seat.z - this.playerPos.z);
      if (d < bestExtSeatDist) {
        bestExtSeatDist = d;
        bestExtSeat = seat;
      }
    }

    // 1. Custom interactive nodes (Grade 1 9-world, Grade 2 extra stations, OR Taman Bermain nodes across Grades 2–6)
    const extCustomNodes = [
      ...(rt?.interactiveNodes ?? g2?.customNodes ?? []),
      ...(lx?.interactiveNodes ?? []),
    ];
    let bestCustom: Grade1InteractiveNode | null = null;
    let bestCustomDist = 999;
    for (const node of extCustomNodes) {
      if (node.category === 'trash-item' && node.completed) continue;
      const d = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
      if (d < node.radius && d < bestCustomDist) {
        bestCustomDist = d;
        bestCustom = node;
      }
    }
    if (bestExtSeat && bestExtSeatDist < bestCustomDist) {
      return {
        kind: 'sit-seat',
        label: `Duduk · ${bestExtSeat.label}`,
        dist: bestExtSeatDist,
        targetId: bestExtSeat.id,
      };
    }
    if (bestCustom) {
      return {
        kind: 'custom-node',
        label: bestCustom.label,
        dist: bestCustomDist,
        targetId: bestCustom.id,
      };
    }

    if (this.activeSwingRide?.active) {
      return {
        kind: 'swing',
        label: 'Ayun Lebih Tinggi! (Lompat = Turun)',
        dist: 0.1,
      };
    }

    if (this.activeSeesawRide?.active) {
      return {
        kind: 'custom-node',
        label: 'Dorong Jungkat-Jungkit! (Lompat = Turun)',
        dist: 0.1,
        targetId: 'pg-seesaw-ride',
      };
    }

    if (this.activeCarouselRide?.active) {
      return {
        kind: 'custom-node',
        label: 'Putar Lebih Cepat! (Lompat = Turun)',
        dist: 0.1,
        targetId: 'pg-carousel-ride',
      };
    }

    // 4. Playground Swing interactive boost (fallback if node not registered)
    const swingPos = rt?.swingPos ?? lx?.playground.swingPos;
    if (swingPos) {
      const dSwing = Math.hypot(
        swingPos.x - this.playerPos.x,
        swingPos.z - this.playerPos.z
      );
      if (dSwing < 3.0) {
        return {
          kind: 'swing',
          label: 'Naik Ayunan Pelangi',
          dist: dSwing,
        };
      }
    }

    if (!rt) return null;

    // 2. If carrying a Bahasa Indonesia pickup item and near its matching pedestal -> Use
    if (this.carriedItem) {
      const targetPed = rt.pedestals.find((p) => p.id === this.carriedItem!.targetZoneId);
      if (targetPed) {
        const d = Math.hypot(targetPed.x - this.playerPos.x, targetPed.z - this.playerPos.z);
        if (d < 3.2) {
          return {
            kind: 'use',
            label: `Gunakan di ${this.carriedItem.targetLabel}`,
            dist: d,
            targetId: targetPed.id,
          };
        }
      }
    }

    // 3. Nearby pickupable educational object (Bahasa Indonesia)
    let bestPickup: Grade1ActivePickup | null = null;
    let bestPickupDist = 2.6;
    for (const item of rt.pickups) {
      if (item.state !== 'world') continue;
      const d = Math.hypot(item.x - this.playerPos.x, item.z - this.playerPos.z);
      if (d < bestPickupDist) {
        bestPickupDist = d;
        bestPickup = item;
      }
    }
    if (bestPickup) {
      return {
        kind: 'pickup',
        label: this.carriedItem ? `Tukar ${bestPickup.shortLabel}` : `Ambil ${bestPickup.shortLabel}`,
        dist: bestPickupDist,
        targetId: bestPickup.id,
      };
    }

    return null;
  }

  private clearCarriedAttachMesh() {
    if (this.carriedAttachMesh) {
      this.hero.bodyGroup.remove(this.carriedAttachMesh);
      this.carriedAttachMesh = null;
    }
  }

  private pickupGrade1Item(item: Grade1ActivePickup) {
    if (item.state !== 'world') return;

    if (this.carriedItem) {
      const prev = this.carriedItem;
      prev.state = 'world';
      prev.mesh.visible = true;
      this.clearCarriedAttachMesh();
      this.carriedItem = null;
    }

    item.state = 'carried';
    item.mesh.visible = false;
    this.carriedItem = item;

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const built = createCarriedItemMesh(item.kind, item.colorHex, maxAniso);
    this.disposables.push(...built.disposables);
    built.group.position.set(0, 0.84, 0.56);
    built.group.scale.setScalar(0.95);
    this.hero.bodyGroup.add(built.group);
    this.carriedAttachMesh = built.group;

    if (this.grade1Bag) {
      this.grade1Bag.lettersFound += 1;
    }

    sound3d.playScroll();
    this.triggerPlayerPose('picking-up', 0.75);
    this.spawnDustBurst(item.x, item.y, item.z, 7, item.colorHex);
    this.callbacks.onGrade1Event?.({
      type: 'pickup',
      message: `Kamu mengambil ${item.name}! Antar & gunakan di ${item.targetLabel}.`,
      rewardCoins: 0,
      rewardScore: 10,
      rewardXp: 0,
      bagState: this.grade1Bag ? structuredClone(this.grade1Bag) : undefined,
    });
  }

  private useCarriedGrade1Item(pedestal: Grade1TargetPedestal) {
    const item = this.carriedItem;
    if (!item || item.targetZoneId !== pedestal.id) return;

    item.state = 'used';
    this.carriedItem = null;
    this.clearCarriedAttachMesh();

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const display = createCarriedItemMesh(item.kind, item.colorHex, maxAniso);
    this.disposables.push(...display.disposables);
    const existingCount = pedestal.displayAnchor.children.length;
    display.group.position.set((existingCount - 0.5) * 0.42, 0, 0);
    display.group.scale.setScalar(0.85);
    pedestal.displayAnchor.add(display.group);

    if (this.grade1Bag) {
      this.grade1Bag.wordsAssembled += 1;
    }

    sound3d.playMissionComplete();
    this.triggerPlayerPose('putting-down', 0.7);
    this.spawnDustBurst(pedestal.x, pedestal.y + 1.3, pedestal.z, 12, 0xfbbf24);
    const isBook = item.kind === 'storybook';
    this.callbacks.onGrade1Event?.({
      type: 'use',
      message: item.learnMessage,
      rewardCoins: isBook ? 20 : 15,
      rewardScore: isBook ? 100 : 80,
      rewardXp: isBook ? 25 : 20,
      completedPickupId: item.id,
      bagState: this.grade1Bag ? structuredClone(this.grade1Bag) : undefined,
    });
  }

  private dismountSwingRide() {
    if (!this.activeSwingRide) return;
    const coopId = this.activeSwingRide.coopNpcId;
    const pg = this.grade1Runtime?.playground ?? this.linearExtrasRuntime?.playground;
    this.activeSwingRide = null;
    this.playerForcedAnim = null;
    this.playerForcedTimer = 0;
    this.hero.bodyGroup.rotation.x = 0;
    if (pg?.swingPos) {
      const [rx, rz] = this.resolveCollisions(pg.swingPos.x, pg.swingPos.z + 2.3);
      this.playerPos.x = rx;
      this.playerPos.z = rz;
      this.playerPos.y = getWalkableHeight(rx, rz, this.grade, this.isBridgePassable());
    }
    this.playerVelY = 3.5;
    this.onGround = false;
    sound3d.playJump();
    if (coopId) {
      this.npcAnimOverrides.set(coopId, { state: 'celebrating', timer: 3.2 });
      this.callbacks.onGrade1Event?.({
        type: 'coop-finished',
        coopNpcId: coopId,
        message: 'Seru sekali bermain ayunan bersama Nadia! Sekarang giliran Nadia ya!',
        rewardCoins: 6,
        rewardScore: 30,
        rewardXp: 10,
      });
    }
  }

  private dismountSeesawRide() {
    if (!this.activeSeesawRide) return;
    const coopId = this.activeSeesawRide.coopNpcId ?? 'g1-pg-budi';
    const pg = this.grade1Runtime?.playground ?? this.linearExtrasRuntime?.playground;
    this.activeSeesawRide = null;
    this.playerForcedAnim = null;
    this.playerForcedTimer = 0;
    this.hero.bodyGroup.rotation.x = 0;
    if (pg?.seesaw) {
      const [rx, rz] = this.resolveCollisions(pg.seesaw.x - 1.6, pg.seesaw.z + 1.6);
      this.playerPos.x = rx;
      this.playerPos.z = rz;
      this.playerPos.y = getWalkableHeight(rx, rz, this.grade, this.isBridgePassable());
    }
    this.playerVelY = 3.2;
    this.onGround = false;
    sound3d.playJump();
    if (this.grade === 1 && coopId) {
      this.npcAnimOverrides.set(coopId, { state: 'celebrating', timer: 3.5 });
      this.callbacks.onGrade1Event?.({
        type: 'coop-finished',
        coopNpcId: coopId,
        message: 'Budi: "Seru sekali main jungkat-jungkit bersamamu! Terima kasih ya!"',
        rewardCoins: 8,
        rewardScore: 40,
        rewardXp: 12,
      });
    }
  }

  private dismountCarouselRide() {
    if (!this.activeCarouselRide) return;
    const pg = this.grade1Runtime?.playground ?? this.linearExtrasRuntime?.playground;
    this.activeCarouselRide = null;
    this.playerForcedAnim = null;
    this.playerForcedTimer = 0;
    this.hero.bodyGroup.rotation.x = 0;
    if (pg?.carousel) {
      const dx = this.playerPos.x - pg.carousel.x;
      const dz = this.playerPos.z - pg.carousel.z;
      const len = Math.hypot(dx, dz);
      const outR = pg.carousel.radius + 0.85;
      const outX = len > 0.05 ? pg.carousel.x + (dx / len) * outR : pg.carousel.x;
      const outZ = len > 0.05 ? pg.carousel.z + (dz / len) * outR : pg.carousel.z + outR;
      const [rx, rz] = this.resolveCollisions(outX, outZ);
      this.playerPos.x = rx;
      this.playerPos.z = rz;
      this.playerPos.y = getWalkableHeight(rx, rz, this.grade, this.isBridgePassable());
    }
    this.playerVelY = 3.2;
    this.onGround = false;
    sound3d.playJump();
  }

  private executeCustomGrade1Node(node: Grade1InteractiveNode) {
    if (node.classroomTool) {
      if (node.classroomTool === 'book') this.triggerPlayerPose('reading', 8.0);
      else if (node.classroomTool === 'note') this.triggerPlayerPose('writing', 8.0);
      else if (node.classroomTool === 'pray') this.triggerPlayerPose('praying', 6.0);
      else if (node.classroomTool === 'raise-hand') this.triggerPlayerPose('raising-hand', 4.5);
      sound3d.playScroll();
      this.callbacks.onGrade1Event?.({
        type: 'open-classroom-tool',
        classroomTool: node.classroomTool,
        message: node.detailText,
        rewardCoins: 2,
        rewardScore: 10,
        rewardXp: 5,
      });
      return;
    }
    const pg = this.grade1Runtime?.playground ?? this.linearExtrasRuntime?.playground;
    if (node.category === 'swing-ride' && pg) {
      if (this.activeSwingRide?.active) {
        if (this.grade1Runtime) this.grade1Runtime.swingBoost = Math.min(0.75, this.grade1Runtime.swingBoost + 0.35);
        else this.linearSwingBoost = Math.min(0.75, this.linearSwingBoost + 0.35);
        sound3d.playCoin();
        return;
      }
      this.activeSeat = null;
      this.activeSeesawRide = null;
      this.activeSwingRide = { active: true, pumpBoost: 0.45, dismountCooldown: 0.35, coopNpcId: 'g1-pg-nadia' };
      if (this.grade1Runtime) this.grade1Runtime.swingBoost = 0.45;
      else this.linearSwingBoost = 0.45;
      this.playerForcedAnim = 'swinging';
      this.playerForcedTimer = 60;
      sound3d.playCoin();
      this.callbacks.onGrade1Event?.({
        type: 'swing',
        message: 'Asyik! Duduk di Ayunan Pelangi! Tekan W/Aksi untuk berayun tinggi, Lompat untuk turun.',
        rewardCoins: 3,
        rewardScore: 15,
        rewardXp: 5,
      });
      return;
    }

    if (node.category === 'seesaw-ride' && pg?.seesaw) {
      if (this.activeSeesawRide?.active) {
        this.activeSeesawRide.vel += this.activeSeesawRide.angle > 0 ? -1.4 : 1.4;
        sound3d.playCoin();
        return;
      }
      this.activeSeat = null;
      this.activeSwingRide = null;
      this.activeSeesawRide = { active: true, angle: -0.22, vel: 1.5, dismountCooldown: 0.35, coopNpcId: 'g1-pg-budi' };
      this.playerForcedAnim = 'sitting';
      this.playerForcedTimer = 60;
      sound3d.playCoin();
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: 'Seru! Main jungkat-jungkit bersama Budi! Tekan W/S untuk berjungkat, Lompat untuk turun.',
        rewardCoins: 3,
        rewardScore: 15,
        rewardXp: 5,
      });
      return;
    }

    if (node.category === 'slide-ride' && pg?.slideStart && pg?.slideEnd) {
      this.activeSeat = null;
      this.activeSwingRide = null;
      this.activeSeesawRide = null;
      this.slideRideAnim = {
        active: true,
        t: 0,
        climbStart: pg.slideClimbStart ? { ...pg.slideClimbStart } : { ...pg.slideStart },
        climbTop: pg.slideClimbTop ? { ...pg.slideClimbTop } : { ...pg.slideStart },
        start: { ...pg.slideStart },
        end: { ...pg.slideEnd },
      };
      this.playerForcedAnim = 'climbing';
      this.playerForcedTimer = 2.8;
      sound3d.playJump();
      this.spawnDustBurst(pg.slideStart.x, pg.slideStart.y, pg.slideStart.z, 7, 0xfbbf24);
      this.callbacks.onGrade1Event?.({
        type: 'slide-ride',
        message: 'Memanjat tangga perosotan lalu meluncur seru!',
        rewardCoins: 3,
        rewardScore: 20,
        rewardXp: 5,
      });
      return;
    }

    if (node.category === 'soccer-ball' && pg?.soccerBall) {
      const ball = pg.soccerBall;
      const dx = ball.x - this.playerPos.x;
      const dz = ball.z - this.playerPos.z;
      const len = Math.max(0.01, Math.hypot(dx, dz));
      ball.vx = (dx / len) * 9.5;
      ball.vz = (dz / len) * 9.5;
      sound3d.playLand();
      this.spawnDustBurst(ball.x, ball.y, ball.z, 5, 0xffffff);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: 'Tendang bola ke gawang mini!',
        rewardCoins: 0,
        rewardScore: 0,
        rewardXp: 0,
      });
      return;
    }

    if (node.category === 'playground-minigame' && node.playgroundGameId) {
      sound3d.playScroll();
      this.callbacks.onGrade1Event?.({
        type: 'open-playground-game',
        playgroundGameId: node.playgroundGameId,
        message: node.detailText,
        rewardCoins: 0,
        rewardScore: 0,
        rewardXp: 0,
      });
      return;
    }

    if (node.category === 'carousel-ride' && pg?.carousel) {
      if (this.activeCarouselRide?.active) {
        this.activeCarouselRide.speed = Math.min(2.6, this.activeCarouselRide.speed + 0.55);
        sound3d.playCoin();
        return;
      }
      this.activeSeat = null;
      this.activeSwingRide = null;
      this.activeSeesawRide = null;
      this.activeCarouselRide = {
        active: true,
        angle: pg.carousel.spinGroup.rotation.y,
        speed: pg.carousel.speed,
        dismountCooldown: 0.35,
      };
      this.playerForcedAnim = 'riding';
      this.playerForcedTimer = 60;
      sound3d.playCoin();
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: 'Asyik! Naik Komidi Putar! Tekan W/Aksi untuk putar lebih cepat, Lompat untuk turun.',
        rewardCoins: 3,
        rewardScore: 15,
        rewardXp: 5,
      });
      return;
    }

    if (node.category === 'climb-wall' && pg?.climbingWall) {
      this.activeSeat = null;
      this.activeSwingRide = null;
      this.activeSeesawRide = null;
      this.activeCarouselRide = null;
      this.climbWallAnim = {
        active: true,
        t: 0,
        start: { ...pg.climbingWall.start },
        top: { ...pg.climbingWall.top },
      };
      this.playerForcedAnim = 'climbing';
      this.playerForcedTimer = 2.4;
      sound3d.playJump();
      this.spawnDustBurst(pg.climbingWall.start.x, pg.climbingWall.start.y + 0.3, pg.climbingWall.start.z, 7, 0xfbbf24);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: node.detailText,
        rewardCoins: 5,
        rewardScore: 25,
        rewardXp: 8,
      });
      return;
    }

    if ((node.category === 'sandbox-play' || node.category === 'block-area') && node.buildMeshes) {
      this.triggerPlayerPose('putting-down', 0.85);
      const nextStage = ((node.buildStage ?? 0) + 1) % (node.buildMeshes.length + 1);
      node.buildStage = nextStage;
      node.buildMeshes.forEach((m, idx) => {
        m.visible = idx < nextStage;
      });
      const gy0 = getWalkableHeight(node.x, node.z, this.grade);
      sound3d.playMissionComplete();
      this.spawnDustBurst(node.x, gy0 + 0.8, node.z, 10, node.category === 'sandbox-play' ? 0xfbbf24 : 0x38bdf8);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message:
          nextStage === 0
            ? `${node.label} direset! Siap menyusun ulang dengan lebih rapi!`
            : `${node.label} naik ke tingkat ${nextStage}/${node.buildMeshes.length}! (+5 Koin)`,
        rewardCoins: nextStage > 0 ? 5 : 1,
        rewardScore: nextStage > 0 ? 25 : 5,
        rewardXp: nextStage > 0 ? 8 : 2,
      });
      return;
    }

    if (node.category === 'ball-pit' && pg?.ballPit) {
      this.triggerPlayerPose('picking-up', 0.65);
      const nextBall = pg.ballPit.balls.find((b) => !b.collected);
      if (nextBall) {
        nextBall.collected = true;
        nextBall.mesh.visible = false;
        const done = pg.ballPit.balls.filter((b) => b.collected).length;
        sound3d.playCoin();
        this.spawnDustBurst(nextBall.x, nextBall.y, nextBall.z, 8, nextBall.colorHex);
        if (done === pg.ballPit.balls.length) {
          pg.ballPit.respawnTimer = 4.0;
          sound3d.playMissionComplete();
        }
        this.callbacks.onGrade1Event?.({
          type: 'pickup',
          message:
            done === pg.ballPit.balls.length
              ? `Hebat! Semua ${pg.ballPit.balls.length} item (${nextBall.colorLabel}) terkumpul! (+15 Koin)`
              : `Dapat ${nextBall.colorLabel}! (${done}/${pg.ballPit.balls.length})`,
          rewardCoins: done === pg.ballPit.balls.length ? 15 : 4,
          rewardScore: done === pg.ballPit.balls.length ? 75 : 20,
          rewardXp: done === pg.ballPit.balls.length ? 15 : 5,
        });
      }
      return;
    }

    if (node.category === 'lever-gate' && pg?.leverGates?.length) {
      const gate = pg.leverGates.find((g) => g.id === node.gateId) ?? pg.leverGates[0];
      gate.opened = !gate.opened;
      gate.leverHandle.rotation.z = gate.opened ? -0.45 : 0.45;
      if (gate.opened) {
        gate.collider.minX = 999;
        gate.collider.maxX = 999;
        gate.collider.minZ = 999;
        gate.collider.maxZ = 999;
      } else {
        gate.collider.minX = gate.x - 1.3;
        gate.collider.maxX = gate.x + 1.3;
        gate.collider.minZ = gate.z - 0.3;
        gate.collider.maxZ = gate.z + 0.3;
      }
      sound3d.playDoorTransition(gate.opened);
      this.triggerPlayerPose('opening-door', 0.6);
      this.spawnDustBurst(gate.x, getWalkableHeight(gate.x, gate.z, this.grade) + 1.0, gate.z, 10, 0xf59e0b);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: gate.opened ? node.detailText : 'Gerbang ekspedisi ditutup kembali.',
        rewardCoins: gate.opened ? 8 : 0,
        rewardScore: gate.opened ? 40 : 0,
        rewardXp: gate.opened ? 10 : 0,
      });
      return;
    }

    if (node.category === 'target-hit' && pg?.targetRings?.length) {
      const target = pg.targetRings.find((t) => node.id.endsWith(t.id.replace('g3-target-', '')));
      if (target) {
        target.hit = true;
        const tMat = target.mesh.material as THREE.MeshStandardMaterial;
        tMat.color.setHex(0x22c55e);
        tMat.emissive.setHex(0x16a34a);
        tMat.emissiveIntensity = 0.5;
        this.triggerPlayerPose('tossing-ball', 0.7);
        sound3d.playMissionComplete();
        this.spawnDustBurst(target.x, getWalkableHeight(target.x, target.z, this.grade) + 1.3, target.z, 9, 0x22c55e);
        const hitCount = pg.targetRings.filter((t) => t.hit).length;
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message:
            hitCount === pg.targetRings.length
              ? `Sempurna! Semua ${pg.targetRings.length} target sasaran tepat kena! (+15 Koin)`
              : `${node.detailText} (${hitCount}/${pg.targetRings.length})`,
          rewardCoins: hitCount === pg.targetRings.length ? 15 : 5,
          rewardScore: hitCount === pg.targetRings.length ? 70 : 25,
          rewardXp: hitCount === pg.targetRings.length ? 15 : 5,
        });
      }
      return;
    }

    if (node.category === 'sequence-pad' && pg?.sequencePads?.length) {
      const step = node.stepIndex ?? 1;
      const expected = this.sequenceProgress + 1;
      if (step === expected) {
        this.sequenceProgress = step;
        const padObj = pg.sequencePads.find((p) => p.step === step);
        if (padObj) {
          padObj.activated = true;
          (padObj.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x22c55e);
          (padObj.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.65;
        }
        sound3d.playChime(step - 1);
        this.spawnDustBurst(node.x, getWalkableHeight(node.x, node.z, this.grade) + 0.4, node.z, 8, 0x22c55e);
        const completed = this.sequenceProgress === pg.sequencePads.length;
        if (completed) {
          sound3d.playMissionComplete();
          this.sequenceProgress = 0;
          pg.sequencePads.forEach((p) => {
            p.activated = false;
          });
        }
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message: completed
            ? 'Urutan 1 → 2 → 3 Sempurna! (+18 Koin, +20 XP)'
            : `Tepat! Langkah #${step} aktif. Lanjut ke #${step + 1}!`,
          rewardCoins: completed ? 18 : 4,
          rewardScore: completed ? 90 : 20,
          rewardXp: completed ? 20 : 5,
        });
      } else {
        this.sequenceProgress = 0;
        pg.sequencePads.forEach((p) => {
          p.activated = false;
          (p.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
          (p.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
        });
        sound3d.playAlertCue();
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message: `Ups! Urutan harus 1 → 2 → 3! Mulai lagi dari Pad #1.`,
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
        });
      }
      return;
    }

    if (node.category === 'pond-fish') {
      this.triggerPlayerPose('putting-down', 0.8);
      sound3d.playWaterSplash();
      const gy0 = getWalkableHeight(node.x, node.z, this.grade);
      this.spawnDustBurst(node.x, gy0 + 0.5, node.z, 10, 0x38bdf8);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: node.detailText + ' Ikan-ikan berenang riang! (+6 Koin)',
        rewardCoins: 6,
        rewardScore: 30,
        rewardXp: 8,
      });
      return;
    }

    const bag = this.grade1Bag;
    if (!bag) return;
    if (this.grade === 1 && node.regionId && node.regionId !== 'taman-bermain') {
      const prog = getGrade1RegionProgress(this.grade1CompletedRegions);
      if (!prog.unlockedSet.has(node.regionId)) {
        sound3d.playAlertCue();
        this.callbacks.onGrade1Event?.({
          type: 'locked-region',
          regionId: node.regionId,
          message: `Pos terkunci! Selesaikan ${prog.nextTargetRegion.name} dulu ya.`,
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
        });
        return;
      }
    }
    this.grade1ActionAnimTimer = 0.55;
    const gy = getWalkableHeight(node.x, node.z, this.grade);

    if (node.category === 'fruit-tree' && node.detachableFruits) {
      this.triggerPlayerPose('picking-up', 0.75);
      const nextFruit = node.detachableFruits.find((f) => !f.picked);
      if (!nextFruit) {
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message: `Semua buah di ${node.label} sudah dipetik! Cek pohon lain atau pilah keranjang.`,
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          bagState: structuredClone(bag),
        });
        return;
      }
      nextFruit.picked = true;
      nextFruit.mesh.visible = false;
      if (nextFruit.isRotten) {
        bag.rottenFruits += 1;
      } else {
        bag.goodFruits += 1;
      }
      sound3d.playCoin();
      this.spawnDustBurst(node.x, gy + 1.8, node.z, 8, nextFruit.isRotten ? 0x92400e : 0xef4444);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: nextFruit.isRotten
          ? `Ups! Terpetik 1 buah busuk! Pisahkan ke Keranjang Buah Busuk (Tas: ${bag.goodFruits} segar, ${bag.rottenFruits} busuk).`
          : `Yey! Memetik 1 buah segar ke tas! (Buah segar di tas: ${bag.goodFruits})`,
        rewardCoins: nextFruit.isRotten ? 2 : 5,
        rewardScore: 25,
        rewardXp: 6,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'fruit-basket') {
      this.triggerPlayerPose('putting-down', 0.65);
      if (node.isRotten) {
        if (bag.rottenFruits > 0) {
          const cnt = bag.rottenFruits;
          bag.rottenFruits = 0;
          sound3d.playSortSuccess();
          this.spawnDustBurst(node.x, gy + 1.2, node.z, 10, 0xf59e0b);
          this.callbacks.onGrade1Event?.({
            type: 'custom-interact',
            message: `Bagus! Kamu memilah ${cnt} buah busuk. Sisa buah segar di tas: ${bag.goodFruits}!`,
            rewardCoins: cnt * 8,
            rewardScore: cnt * 40,
            rewardXp: cnt * 10,
            bagState: structuredClone(bag),
          });
        } else {
          this.callbacks.onGrade1Event?.({
            type: 'custom-interact',
            message: 'Tidak ada buah busuk di tasmu. Petik pohon apel/jeruk terlebih dahulu!',
            rewardCoins: 0,
            rewardScore: 0,
            rewardXp: 0,
            bagState: structuredClone(bag),
          });
        }
      } else {
        sound3d.playSortSuccess();
        this.spawnDustBurst(node.x, gy + 1.2, node.z, 8, 0x22c55e);
        this.callbacks.onGrade1Event?.({
          type: 'open-lab',
          openLabKind: 'math-orchard-cube',
          message: `Keranjang Hitung Buah: Kamu punya ${bag.goodFruits} buah segar (dimakan ${bag.eatenFruits})!`,
          rewardCoins: 4,
          rewardScore: 20,
          rewardXp: 5,
          bagState: structuredClone(bag),
        });
      }
      return;
    }

    if (node.category === 'cube-shrine') {
      this.triggerPlayerPose('observing', 1.1);
      sound3d.playScroll();
      this.callbacks.onGrade1Event?.({
        type: 'open-lab',
        openLabKind: 'math-orchard-cube',
        message: node.detailText,
        rewardCoins: 5,
        rewardScore: 25,
        rewardXp: 8,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'trash-item') {
      this.triggerPlayerPose('picking-up', 0.75);
      node.completed = true;
      node.mesh.visible = false;
      bag.trashCollected += 1;
      this.grade1TrashQueue.push(Boolean(node.isOrganic));
      sound3d.playCoin();
      this.spawnDustBurst(node.x, gy + 0.6, node.z, 7, node.isOrganic ? 0x16a34a : 0xfacc15);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: node.detailText,
        rewardCoins: 4,
        rewardScore: 20,
        rewardXp: 6,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'trash-bin-organic' || node.category === 'trash-bin-anorganic') {
      this.triggerPlayerPose('putting-down', 0.65);
      const targetOrg = node.category === 'trash-bin-organic';
      const idx = this.grade1TrashQueue.findIndex((isOrg) => isOrg === targetOrg);
      if (idx !== -1) {
        this.grade1TrashQueue.splice(idx, 1);
        bag.trashSorted += 1;
        sound3d.playSortSuccess();
        this.spawnDustBurst(node.x, gy + 1.3, node.z, 10, targetOrg ? 0x16a34a : 0xfacc15);
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message: `Tepat sekali! ${node.detailText} (+10 Koin, +15 XP)`,
          rewardCoins: 10,
          rewardScore: 50,
          rewardXp: 15,
          bagState: structuredClone(bag),
        });
      } else if (this.grade1TrashQueue.length > 0) {
        sound3d.playAlertCue();
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message: `Ups, di tasmu ada sampah ${
            this.grade1TrashQueue[0] ? 'Organik (taruh di Tong Hijau)' : 'Anorganik (taruh di Tong Kuning)'
          }!`,
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          bagState: structuredClone(bag),
        });
      } else {
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message: 'Pungut sampah yang berserakan di Kota Kebersamaan dahulu!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          bagState: structuredClone(bag),
        });
      }
      return;
    }

    if (node.category === 'water-well') {
      this.triggerPlayerPose('watering', 1.1);
      bag.hasWaterBucket = true;
      sound3d.playWaterSplash();
      this.spawnDustBurst(node.x, gy + 1.1, node.z, 8, 0x38bdf8);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: node.detailText,
        rewardCoins: 3,
        rewardScore: 15,
        rewardXp: 5,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'plant-plot' && node.stageMeshes) {
      this.triggerPlayerPose('watering', 1.15);
      const stage = node.plantStage ?? 0;
      if (stage === 0) {
        node.plantStage = 1;
        bag.seedsPlanted += 1;
        node.stageMeshes.forEach((m, i) => {
          m.visible = i === 1;
        });
        sound3d.playWaterSplash();
        this.spawnDustBurst(node.x, gy + 0.5, node.z, 8, 0x22c55e);
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message: 'Biji bertunas hijau! Ambil air sumur lalu siram lagi agar mekar menjadi bunga!',
          rewardCoins: 6,
          rewardScore: 30,
          rewardXp: 10,
          bagState: structuredClone(bag),
        });
      } else if (stage === 1) {
        node.plantStage = 2;
        bag.hasWaterBucket = false;
        bag.plantsWatered += 1;
        bag.plantsBloomed += 1;
        node.stageMeshes.forEach((m, i) => {
          m.visible = i === 2;
        });
        sound3d.playMissionComplete();
        this.spawnDustBurst(node.x, gy + 1.0, node.z, 12, 0xfacc15);
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message: `Bunga mekar sempurna! ${node.detailText} (+12 Koin, +18 XP)`,
          rewardCoins: 12,
          rewardScore: 70,
          rewardXp: 18,
          bagState: structuredClone(bag),
        });
      } else {
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message: `${node.label} sudah mekar indah! Coba siram petak tanaman lainnya.`,
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          bagState: structuredClone(bag),
        });
      }
      return;
    }

    if (node.category === 'hygiene-sink') {
      bag.handWashed = true;
      sound3d.playWaterSplash();
      this.spawnDustBurst(node.x, gy + 1.1, node.z, 9, 0x38bdf8);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: node.detailText,
        rewardCoins: 8,
        rewardScore: 40,
        rewardXp: 12,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'color-fountain') {
      this.triggerPlayerPose('clapping', 0.9);
      bag.colorsMixed += 1;
      sound3d.playMissionComplete();
      this.spawnDustBurst(node.x, gy + 1.3, node.z, 14, 0xe879f9);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: node.detailText,
        rewardCoins: 8,
        rewardScore: 40,
        rewardXp: 10,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'art-easel') {
      sound3d.playScroll();
      this.callbacks.onGrade1Event?.({
        type: 'open-lab',
        openLabKind: 'seni-studio-music',
        message: node.detailText,
        rewardCoins: 5,
        rewardScore: 20,
        rewardXp: 5,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'music-bar') {
      this.triggerPlayerPose('clapping', 0.7);
      const idx = node.noteIndex ?? 0;
      const timber = this.config.grade1Context?.subjectId === 'muatan-lokal' ? 'angklung' : 'xylophone';
      sound3d.playInstrumentNote(idx, timber);
      bag.musicNotesPlayed += 1;
      if (node.statusMesh) {
        node.statusMesh.position.y = 0.14;
        window.setTimeout(() => {
          if (!this.disposed && node.statusMesh) node.statusMesh.position.y = 0.22;
        }, 140);
      }
      this.spawnDustBurst(node.x, gy + 0.5, node.z, 5, 0xfbbf24);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: node.detailText,
        rewardCoins: 2,
        rewardScore: 15,
        rewardXp: 4,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'english-object') {
      const word = node.englishWord ?? node.label;
      sound3d.speakEnglish(word);
      const firstTime = !bag.stepsDiscovered.includes(node.id);
      if (firstTime) {
        bag.stepsDiscovered.push(node.id);
        bag.englishWordsHeard += 1;
      }
      this.spawnDustBurst(node.x, gy + 1.2, node.z, 8, 0x818cf8);
      this.callbacks.onGrade1Event?.({
        type: 'custom-interact',
        message: node.detailText,
        rewardCoins: firstTime ? 8 : 1,
        rewardScore: firstTime ? 40 : 5,
        rewardXp: firstTime ? 12 : 2,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'shape-color-pad') {
      sound3d.playScroll();
      this.callbacks.onGrade1Event?.({
        type: 'open-lab',
        openLabKind: 'shape-color-sort',
        message: node.detailText,
        rewardCoins: 4,
        rewardScore: 20,
        rewardXp: 6,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'reading-spot') {
      sound3d.playScroll();
      if (this.grade === 1 && node.id === 'int-sekolah-kalimat') {
        this.callbacks.onGrade1Event?.({
          type: 'open-classroom-lesson',
          message: 'Membuka Pelajaran Kelas 1 di Papan Tulis bersama Ibu Dewi!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          bagState: structuredClone(bag),
        });
        return;
      }
      this.callbacks.onGrade1Event?.({
        type: 'open-lab',
        openLabKind: 'sentence-builder',
        message: node.detailText,
        rewardCoins: 4,
        rewardScore: 20,
        rewardXp: 6,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'market-shop' || node.category === 'fruit-stall') {
      sound3d.playCashRegister();
      this.callbacks.onGrade1Event?.({
        type: 'open-lab',
        openLabKind: 'market-money-shop',
        message: node.detailText,
        rewardCoins: 0,
        rewardScore: 10,
        rewardXp: 4,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'pjok-coach') {
      this.triggerPlayerPose('tossing-ball', 1.2);
      sound3d.playPoseSuccess();
      this.callbacks.onGrade1Event?.({
        type: 'open-lab',
        openLabKind: 'pjok-motion-coach',
        message: node.detailText,
        rewardCoins: 4,
        rewardScore: 20,
        rewardXp: 6,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.category === 'exam-throne') {
      this.triggerPlayerPose('celebrating', 1.5);
      sound3d.playMissionComplete();
      this.callbacks.onGrade1Event?.({
        type: 'open-lab',
        openLabKind: 'combined-exam',
        message: node.detailText,
        rewardCoins: 0,
        rewardScore: 0,
        rewardXp: 0,
        bagState: structuredClone(bag),
      });
      return;
    }

    if (node.id === 'g2-st-ipas-lab') {
      this.triggerPlayerPose('observing', 1.2);
      sound3d.playScroll();
      this.callbacks.onGrade1Event?.({
        type: 'open-lab',
        openLabKind: 'ipas-nature-lab',
        message: node.detailText,
        rewardCoins: 0,
        rewardScore: 0,
        rewardXp: 5,
        bagState: structuredClone(bag),
      });
      return;
    }

    // Default: learn-spot, animal-feed, hurdle, balance-beam inspect
    this.triggerPlayerPose('observing', 1.0);
    const firstVisit = !bag.stepsDiscovered.includes(node.id);
    if (firstVisit) {
      bag.stepsDiscovered.push(node.id);
    }
    sound3d.playMissionComplete();
    this.spawnDustBurst(node.x, gy + 1.2, node.z, 10, 0xfbbf24);
    this.callbacks.onGrade1Event?.({
      type: 'custom-interact',
      message: node.detailText,
      rewardCoins: this.grade === 2 ? (firstVisit && node.id === 'g2-st-ipas-trash' ? 10 : 0) : (firstVisit ? 10 : 2),
      rewardScore: firstVisit ? 50 : 10,
      rewardXp: firstVisit ? 15 : 3,
      bagState: structuredClone(bag),
    });
  }

  private executeGrade1Action(action: Grade1NearbyAction) {
    if (action.kind === 'stand-up') {
      this.standUpFromSeat();
      return;
    }
    if (action.kind === 'sit-seat' && action.targetId) {
      const seats = this.activeInterior
        ? this.activeInterior.seats
        : [
            ...(this.grade1Runtime?.exteriorSeats ?? this.grade2Runtime?.exteriorSeats ?? []),
            ...(this.linearExtrasRuntime?.exteriorSeats ?? []),
          ];
      const seat = seats.find((s) => s.id === action.targetId);
      if (seat) this.sitInSeat(seat);
      return;
    }
    if (action.kind === 'enter-door' && action.targetId) {
      this.enterInterior(action.targetId as Grade1InteriorId);
      return;
    }
    if (action.kind === 'exit-door') {
      this.exitInterior();
      return;
    }
    if (action.kind === 'custom-node' && action.targetId) {
      const node = this.activeInterior
        ? this.activeInterior.stations.find((n) => n.id === action.targetId)
        : [
            ...(this.grade1Runtime?.interactiveNodes ?? this.grade2Runtime?.customNodes ?? []),
            ...(this.linearExtrasRuntime?.interactiveNodes ?? []),
          ].find((n) => n.id === action.targetId);
      if (node) this.executeCustomGrade1Node(node);
      return;
    }
    if (action.kind === 'swing') {
      const rt = this.grade1Runtime;
      const lx = this.linearExtrasRuntime;
      const pg = rt?.playground ?? lx?.playground;
      if (pg?.swingPos) {
        if (this.activeSwingRide?.active) {
          if (rt) rt.swingBoost = Math.min(0.75, rt.swingBoost + 0.35);
          else this.linearSwingBoost = Math.min(0.75, this.linearSwingBoost + 0.35);
          sound3d.playCoin();
          return;
        }
        this.activeSeat = null;
        this.activeSeesawRide = null;
        this.activeSwingRide = { active: true, pumpBoost: 0.45, dismountCooldown: 0.35 };
        if (rt) rt.swingBoost = 0.45;
        else this.linearSwingBoost = 0.45;
        this.playerForcedAnim = 'swinging';
        this.playerForcedTimer = 60;
        sound3d.playCoin();
        this.spawnDustBurst(
          pg.swingPos.x,
          getWalkableHeight(pg.swingPos.x, pg.swingPos.z, this.grade) + 1.0,
          pg.swingPos.z,
          6,
          0x38bdf8
        );
        this.callbacks.onGrade1Event?.({
          type: 'swing',
          message: 'Asyik! Duduk di Ayunan Pelangi! Tekan W untuk mengayun tinggi, Lompat untuk turun.',
          rewardCoins: 3,
          rewardScore: 15,
          rewardXp: 5,
        });
      }
      return;
    }
    const rt = this.grade1Runtime;
    if (!rt) return;

    if (action.kind === 'use' && action.targetId) {
      const ped = rt.pedestals.find((p) => p.id === action.targetId);
      if (ped) this.useCarriedGrade1Item(ped);
    } else if (action.kind === 'pickup' && action.targetId) {
      const item = rt.pickups.find((p) => p.id === action.targetId);
      if (item) this.pickupGrade1Item(item);
    }
  }

  private completeStation(st: ActiveChapterStation) {
    if (st.completed) return;
    st.completed = true;
    this.triggerPlayerPose(st.def.actionType === 'collect' ? 'picking-up' : 'observing', 0.8);

    if (st.def.actionType === 'collect') {
      st.root.visible = false;
      sound3d.playScroll();
      this.spawnDustBurst(st.x, st.y + 0.8, st.z, 9, 0xfbbf24);
    } else {
      // Visual state change for activated or pushed station
      sound3d.playMissionComplete();
      const indMat = st.indicator.material as THREE.MeshStandardMaterial;
      indMat.color.setHex(0x10b981);
      indMat.emissive.setHex(0x059669);
      indMat.emissiveIntensity = 0.9;
      if (st.def.modelKind === 'circuit-switch' && st.activeVisual) {
        st.activeVisual.rotation.z = 0.55;
      }
      if (st.targetRing) {
        (st.targetRing.material as THREE.MeshBasicMaterial).color.setHex(0xfbbf24);
      }
      this.spawnDustBurst(st.x, st.y + 0.9, st.z, 10, 0x34d399);
    }

    this.callbacks.onStationCompleted?.(st.def);
  }

  private nudgePushStation(st: ActiveChapterStation, stepDist: number) {
    if (st.completed) return;
    let dx = st.x - this.playerPos.x;
    let dz = st.z - this.playerPos.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.001) {
      dx = Math.sin(this.playerYaw);
      dz = Math.cos(this.playerYaw);
    } else {
      dx /= len;
      dz /= len;
    }

    const candX = THREE.MathUtils.clamp(st.x + dx * stepDist, -132, 132);
    const candZ = THREE.MathUtils.clamp(st.z + dz * stepDist, -52, 52);
    const [nextX, nextZ] = resolveColliders2D(
      candX,
      candZ,
      st.y,
      st.colliderRadius,
      this.circleColliders,
      this.boxColliders,
      undefined,
      2
    );
    const passable = this.isBridgePassable();
    if (!isInDeepWater(nextX, nextZ, this.grade, passable)) {
      st.x = nextX;
      st.z = nextZ;
      st.y = getWalkableHeight(st.x, st.z, this.grade, passable);
      st.root.position.set(st.x, st.y, st.z);
      if (st.pushDustCooldown <= 0) {
        st.pushDustCooldown = 0.22;
        sound3d.playFootstep(false);
        this.spawnDustBurst(st.x, st.y, st.z, 3, 0xd6d3d1);
      }
    }

    const distToTarget = Math.hypot(st.x - st.targetX, st.z - st.targetZ);
    if (distToTarget <= 1.45) {
      st.x = st.targetX;
      st.z = st.targetZ;
      st.y = getWalkableHeight(st.x, st.z, this.grade, passable);
      st.root.position.set(st.x, st.y, st.z);
      this.completeStation(st);
    }
  }

  // ==================== GRADE 2 DESA CERIA SIMULATION LOGIC ====================
  private syncGrade2Visuals() {
    const rt = this.grade2Runtime;
    const sim = this.grade2SimState;
    if (!rt || !sim) return;

    rt.nodes.forEach((node) => {
      if (node.kind === 'farm-plot' && node.stageMeshes) {
        const st = sim.plotStages[node.id] ?? 0;
        node.stageMeshes.forEach((m, idx) => {
          m.visible = idx === st;
        });
      } else if (node.kind === 'kitchen-share' && node.plateGroups) {
        const served = sim.portionsShared > 0;
        node.plateGroups.forEach((pg) => {
          pg.visible = served;
        });
      } else if (node.kind === 'workshop-measure' && node.statusMesh) {
        const measured = sim.measuredItems.includes(node.id);
        const mat = node.statusMesh.material as THREE.MeshStandardMaterial;
        mat.color.setHex(measured ? 0x10b981 : 0xfacc15);
        mat.emissive.setHex(measured ? 0x059669 : 0xd97706);
      }
    });
  }

  private getGrade2NodeDynamicLabel(node: Grade2InteractiveNode): string {
    const sim = this.grade2SimState;
    if (!sim) return node.label;
    if (node.kind === 'farm-plot') {
      const stage = sim.plotStages[node.id] ?? 0;
      const crop = node.cropType ?? 'wortel';
      const cname = crop.charAt(0).toUpperCase() + crop.slice(1);
      if (stage === 0) return `Tanam ${cname}`;
      if (stage === 1) return sim.fertilizerBag > 0 ? `Beri Pupuk ${cname}` : `Siram ${cname}`;
      return `Panen ${cname}`;
    }
    if (node.kind === 'animal-pen') {
      return `${node.label} (${sim.feedBag})`;
    }
    return node.label;
  }

  private findNearestGrade2Node(): Grade2InteractiveNode | null {
    const rt = this.grade2Runtime;
    if (!rt || this.activeInterior) return null;
    let best: Grade2InteractiveNode | null = null;
    let bestDist = 999;
    for (const node of rt.nodes) {
      const d = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
      if (d < node.radius && d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  private interactGrade2Node(node: Grade2InteractiveNode) {
    const sim = this.grade2SimState;
    const rt = this.grade2Runtime;
    if (!sim || !rt) return;

    this.grade2ActionAnimTimer = 0.55;
    const gy = getWalkableHeight(node.x, node.z, 2);

    if (node.kind === 'house-number') {
      const n = node.houseNumber ?? 15;
      const puluhan = Math.floor(n / 10) * 10;
      const satuan = n % 10;
      const firstVisit = !sim.housesVisited.includes(node.id);
      if (firstVisit) sim.housesVisited.push(node.id);
      saveGrade2SimState(sim);
      sound3d.playCoin();
      this.spawnDustBurst(node.x, gy + 0.8, node.z, 8, 0x10b981);
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: `Rumah No. ${n}: ${puluhan} (puluhan) + ${satuan} (satuan)! (${sim.housesVisited.length}/4 rumah dicek)`,
        rewardCoins: firstVisit ? 12 : 2,
        rewardScore: firstVisit ? 60 : 10,
        rewardXp: firstVisit ? 15 : 4,
        simState: structuredClone(sim),
      });
      return;
    }

    if (node.kind === 'farm-plot') {
      const crop = node.cropType ?? 'wortel';
      const cname = crop.charAt(0).toUpperCase() + crop.slice(1);
      const stage = sim.plotStages[node.id] ?? 0;

      if (stage === 0) {
        sim.plotStages[node.id] = 1;
        node.growTimer = 0;
        this.syncGrade2Visuals();
        saveGrade2SimState(sim);
        sound3d.playCoin();
        this.spawnDustBurst(node.x, gy + 0.4, node.z, 7, 0x22c55e);
        this.callbacks.onGrade2Event?.({
          type: 'sim',
          message: `Menanam bibit ${cname}! Tunggu beberapa detik atau siram agar siap panen.`,
          rewardCoins: 2,
          rewardScore: 15,
          rewardXp: 5,
          simState: structuredClone(sim),
        });
      } else if (stage === 1) {
        if (sim.fertilizerBag > 0) {
          sim.fertilizerBag -= 1;
          sim.plotStages[node.id] = 2;
          node.growTimer = 0;
          this.syncGrade2Visuals();
          saveGrade2SimState(sim);
          sound3d.playScroll();
          this.spawnDustBurst(node.x, gy + 0.6, node.z, 10, 0x4ade80);
          this.callbacks.onGrade2Event?.({
            type: 'sim',
            message: `${cname} dipupuk dan langsung tumbuh subur siap panen!`,
            rewardCoins: 0,
            rewardScore: 15,
            rewardXp: 5,
            simState: structuredClone(sim),
          });
        } else {
          node.growTimer = (node.growTimer ?? 0) + 2.5;
          if (node.growTimer >= 4.5) {
            sim.plotStages[node.id] = 2;
            node.growTimer = 0;
            this.syncGrade2Visuals();
            saveGrade2SimState(sim);
            sound3d.playScroll();
            this.callbacks.onGrade2Event?.({
              type: 'sim',
              message: `${cname} segar siap dipanen sekarang!`,
              rewardCoins: 0,
              rewardScore: 10,
              rewardXp: 5,
              simState: structuredClone(sim),
            });
          } else {
            sound3d.playCoin();
            this.spawnDustBurst(node.x, gy + 0.4, node.z, 6, 0x38bdf8);
            this.callbacks.onGrade2Event?.({
              type: 'sim',
              message: `Menyiram tanaman ${cname}... hampir matang!`,
              rewardCoins: 0,
              rewardScore: 5,
              rewardXp: 2,
              simState: structuredClone(sim),
            });
          }
        }
      } else {
        const yieldQty = 3;
        sim.cropsInBag[crop] = (sim.cropsInBag[crop] ?? 0) + yieldQty;
        sim.totalHarvested += yieldQty;
        sim.plotStages[node.id] = 0;
        node.growTimer = 0;
        this.syncGrade2Visuals();
        saveGrade2SimState(sim);
        sound3d.playMissionComplete();
        this.spawnDustBurst(node.x, gy + 0.6, node.z, 12, 0xfbbf24);
        this.callbacks.onGrade2Event?.({
          type: 'sim',
          message: `Panen +${yieldQty} ${cname}! Total panen: ${sim.totalHarvested}. Jual di Pasar atau simpan di Gudang!`,
          rewardCoins: 8,
          rewardScore: 60,
          rewardXp: 15,
          simState: structuredClone(sim),
        });
      }
      return;
    }

    if (node.kind === 'place-value-table') {
      const total =
        sim.cropsInBag.wortel +
        sim.cropsInBag.jagung +
        sim.cropsInBag.kubis +
        sim.cropsInBag.tomat;
      if (total === 0) {
        sound3d.playCoin();
        this.callbacks.onGrade2Event?.({
          type: 'sim',
          message: 'Keranjang panen masih kosong. Panen sayur di kebun terlebih dahulu lalu hitung nilai tempatnya!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          simState: structuredClone(sim),
        });
        return;
      }
      const puluhan = Math.floor(total / 10);
      const satuan = total % 10;
      sound3d.playMissionComplete();
      this.spawnDustBurst(node.x, gy + 0.8, node.z, 9, 0x16a34a);
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: `Hasil panen di tas = ${total} sayur (${puluhan} ikatan puluhan + ${satuan} satuan)!`,
        rewardCoins: 10,
        rewardScore: 55,
        rewardXp: 15,
        simState: structuredClone(sim),
      });
      return;
    }

    if (node.kind === 'market-stall') {
      sound3d.playNpcTalk();
      this.callbacks.onGrade2Event?.({
        type: 'open-market',
        message: 'Selamat datang di Pasar Tradisional Desa Ceria!',
        rewardCoins: 0,
        rewardScore: 0,
        rewardXp: 0,
        simState: structuredClone(sim),
      });
      return;
    }

    if (node.kind === 'gudang-store') {
      const bagTotal =
        sim.cropsInBag.wortel +
        sim.cropsInBag.jagung +
        sim.cropsInBag.kubis +
        sim.cropsInBag.tomat;
      if (bagTotal > 0) {
        const before = sim.cropsStoredInGudang;
        sim.cropsStoredInGudang += bagTotal;
        sim.cropsInBag = { wortel: 0, jagung: 0, kubis: 0, tomat: 0 };
        saveGrade2SimState(sim);
        sound3d.playMissionComplete();
        this.spawnDustBurst(node.x, gy + 0.8, node.z, 10, 0xd97706);
        this.callbacks.onGrade2Event?.({
          type: 'sim',
          message: `Menyimpan +${bagTotal} sayur ke Gudang (${before} + ${bagTotal} = ${sim.cropsStoredInGudang} stok)!`,
          rewardCoins: bagTotal * 4,
          rewardScore: 65,
          rewardXp: 16,
          simState: structuredClone(sim),
        });
      } else {
        const taken = Math.min(3, sim.cropsStoredInGudang);
        const sisa = sim.cropsStoredInGudang - taken;
        sound3d.playCoin();
        this.callbacks.onGrade2Event?.({
          type: 'sim',
          message: `Stok Gudang: ${sim.cropsStoredInGudang} sayur. Jika diambil ${taken} untuk dapur: ${sim.cropsStoredInGudang} - ${taken} = ${sisa}!`,
          rewardCoins: 4,
          rewardScore: 25,
          rewardXp: 8,
          simState: structuredClone(sim),
        });
      }
      return;
    }

    if (node.kind === 'hay-feed') {
      sim.feedBag = Math.min(15, sim.feedBag + 3);
      saveGrade2SimState(sim);
      sound3d.playScroll();
      this.spawnDustBurst(node.x, gy + 0.6, node.z, 8, 0xfacc15);
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: `Mengambil +3 rumput pakan gratis! Pakan di tas sekarang: ${sim.feedBag}.`,
        rewardCoins: 0,
        rewardScore: 15,
        rewardXp: 5,
        simState: structuredClone(sim),
      });
      return;
    }

    if (node.kind === 'animal-pen') {
      if (sim.feedBag <= 0) {
        sound3d.playCoin();
        this.callbacks.onGrade2Event?.({
          type: 'sim',
          message: 'Pakan di tas habis! Ambil rumput di Tumpukan Pakan sebelah kandang atau beli di Pasar.',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          simState: structuredClone(sim),
        });
        return;
      }
      const kind = node.animalKind ?? 'sapi';
      sim.feedBag -= 1;
      sim.animalsFedCount += 1;
      sim.eggsAndMilk += 2;
      rt.animals.forEach((a) => {
        if (a.kind === kind) a.happyTimer = 2.4;
      });
      saveGrade2SimState(sim);
      sound3d.playMissionComplete();
      this.spawnDustBurst(node.x, gy + 0.8, node.z, 10, 0x8b5cf6);
      const countText =
        kind === 'ayam'
          ? '3 ayam × 2 butir = 6 telur segar'
          : kind === 'sapi'
          ? '2 sapi × 2 botol = 4 botol susu'
          : '2 kambing × 2 mangkuk = 4 porsi rumput';
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: `Memberi makan ${kind}! (${countText} · +2 Susu/Telur di tas)`,
        rewardCoins: 10,
        rewardScore: 65,
        rewardXp: 15,
        simState: structuredClone(sim),
      });
      return;
    }

    if (node.kind === 'kitchen-share') {
      const usedBought = sim.cakeBag > 0;
      if (usedBought) {
        sim.cakeBag -= 1;
      }
      sim.portionsShared += 12;
      this.syncGrade2Visuals();
      saveGrade2SimState(sim);
      sound3d.playMissionComplete();
      this.spawnDustBurst(node.x, gy + 0.8, node.z, 12, 0xec4899);
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: '12 kue dibagikan sama rata ke 3 meja warga → 12 : 3 = 4 kue per meja!',
        rewardCoins: 12,
        rewardScore: 75,
        rewardXp: 18,
        simState: structuredClone(sim),
      });
      return;
    }

    if (node.kind === 'workshop-measure') {
      const firstMeasure = !sim.measuredItems.includes(node.id);
      if (firstMeasure) sim.measuredItems.push(node.id);
      this.syncGrade2Visuals();
      saveGrade2SimState(sim);
      sound3d.playMissionComplete();
      this.spawnDustBurst(node.x, gy + 0.9, node.z, 10, 0x0284c7);
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: `${node.measureAnswer ?? node.label} (${sim.measuredItems.length}/3 benda diukur)`,
        rewardCoins: firstMeasure ? 14 : 3,
        rewardScore: firstMeasure ? 75 : 15,
        rewardXp: firstMeasure ? 18 : 5,
        simState: structuredClone(sim),
      });
      return;
    }

    if (node.kind === 'shape-pedestal') {
      const firstInspect = !sim.shapesInspected.includes(node.id);
      if (firstInspect) sim.shapesInspected.push(node.id);
      saveGrade2SimState(sim);
      sound3d.playMissionComplete();
      this.spawnDustBurst(node.x, gy + 1.4, node.z, 12, 0x4f46e5);
      this.callbacks.onGrade2Event?.({
        type: 'sim',
        message: `${node.shapeInfo ?? node.label} (${sim.shapesInspected.length}/3 bangun diamati)`,
        rewardCoins: firstInspect ? 14 : 3,
        rewardScore: firstInspect ? 75 : 15,
        rewardXp: firstInspect ? 18 : 5,
        simState: structuredClone(sim),
      });
    }
  }

  // ==================== GRADE 3 HUTAN MISTERI EXPLORATION LOGIC ====================
  private findNearestGrade3Node(): Grade3InteractiveNode | null {
    const rt = this.grade3Runtime;
    if (!rt) return null;
    let best: Grade3InteractiveNode | null = null;
    let bestDist = 3.0;
    for (const node of rt.nodes) {
      const d = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  private interactGrade3Node(node: Grade3InteractiveNode) {
    const exp = this.grade3ExpState;
    if (!exp) return;

    const gy = getWalkableHeight(node.x, node.z, 3, true);
    let rewardCoins = 0;
    let rewardScore = 0;
    let rewardXp = 0;

    if (node.kind === 'clue-scroll' && !exp.cluesFound.includes(node.id)) {
      exp.cluesFound.push(node.id);
      rewardCoins = 8;
      rewardScore = 40;
      rewardXp = 12;
    } else if (
      (node.kind === 'specimen-pod' || node.kind === 'lab-scanner') &&
      !exp.specimensObserved.includes(node.id)
    ) {
      exp.specimensObserved.push(node.id);
      rewardCoins = 8;
      rewardScore = 45;
      rewardXp = 12;
    } else if (node.kind === 'hidden-relic' && !exp.relicsFound.includes(node.id)) {
      exp.relicsFound.push(node.id);
      rewardCoins = 12;
      rewardScore = 60;
      rewardXp = 15;
    }

    if (node.statusMesh) {
      node.statusMesh.scale.setScalar(1.25);
    }

    saveGrade3ExpState(exp);
    sound3d.playScroll();
    this.spawnDustBurst(node.x, gy + 0.9, node.z, 9, 0x34d399);

    const snapshot = structuredClone(exp);
    if (node.kind === 'kuil-altar' && exp.challengesSolved.includes(8)) {
      this.callbacks.onGrade3Event?.({
        type: 'open-kuil-exam',
        bab: 8,
        message: 'Altar Kuil Pengetahuan siap! Mulai Ujian Akhir Kelas 3!',
        rewardCoins,
        rewardScore,
        rewardXp,
        expState: snapshot,
      });
      return;
    }

    this.callbacks.onGrade3Event?.({
      type: 'open-challenge',
      bab: node.bab,
      message: node.message,
      rewardCoins,
      rewardScore,
      rewardXp,
      expState: snapshot,
    });
  }

  // ==================== GRADE 4 PULAU TEKA-TEKI PUZZLE LOGIC ====================
  private findNearestGrade4Node(): Grade4InteractiveNode | null {
    const rt = this.grade4Runtime;
    const puz = this.grade4PuzzleState;
    if (!rt || !puz) return null;

    let best: Grade4InteractiveNode | null = null;
    let bestDist = 3.0;
    for (const node of rt.nodes) {
      if (node.kind === 'crystal-pickup') {
        if (
          node.crystalId &&
          (this.carriedCrystalId === node.crystalId ||
            puz.placedCrystals.includes(node.crystalId))
        ) {
          continue;
        }
      }
      if (node.kind === 'crystal-pedestal' && node.crystalId) {
        if (puz.placedCrystals.includes(node.crystalId)) {
          continue;
        }
      }
      const d = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  private clearCarriedCrystalMesh() {
    if (this.carriedCrystalMesh) {
      this.hero.bodyGroup.remove(this.carriedCrystalMesh);
      this.carriedCrystalMesh = null;
    }
  }

  private interactGrade4Node(node: Grade4InteractiveNode) {
    const puz = this.grade4PuzzleState;
    const rt = this.grade4Runtime;
    if (!puz || !rt) return;

    const gy = getWalkableHeight(node.x, node.z, 4, this.isBridgePassable());

    if (node.kind === 'maze-clue') {
      const firstTime = !puz.mazeClues.includes(node.id);
      if (firstTime) {
        puz.mazeClues.push(node.id);
        saveGrade4PuzzleState(puz);
      }
      sound3d.playChime(puz.mazeClues.length);
      this.spawnDustBurst(node.x, gy + 0.9, node.z, 8, 0x38bdf8);
      this.callbacks.onGrade4Event?.({
        type: 'puzzle',
        bab: 2,
        message: `${node.label} dicatat! (${puz.mazeClues.length}/3 batu petunjuk labirin ditemukan)`,
        rewardCoins: firstTime ? 6 : 0,
        rewardScore: firstTime ? 35 : 0,
        rewardXp: firstTime ? 10 : 0,
        puzzleState: structuredClone(puz),
        carriedCrystalLabel: this.carriedCrystalLabel,
      });
      return;
    }

    if (node.kind === 'maze-exit') {
      sound3d.playScroll();
      this.callbacks.onGrade4Event?.({
        type: 'open-puzzle',
        bab: 2,
        message: 'Kamu mencapai pusat Labirin Angka! Pecahkan pola gerbangnya!',
        rewardCoins: 0,
        rewardScore: 0,
        rewardXp: 0,
        puzzleState: structuredClone(puz),
        carriedCrystalLabel: this.carriedCrystalLabel,
      });
      return;
    }

    if (node.kind === 'bridge-lever') {
      if (puz.bridgeExtended) {
        sound3d.playCoin();
        this.callbacks.onGrade4Event?.({
          type: 'puzzle',
          bab: 3,
          message: 'Jembatan Mekanik sudah terbentang menuju Kepulauan Timur!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: this.carriedCrystalLabel,
        });
      } else {
        sound3d.playScroll();
        this.callbacks.onGrade4Event?.({
          type: 'open-puzzle',
          bab: 3,
          message: 'Tuas Jembatan Mekanik membutuhkan hitungan torsi yang tepat!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: this.carriedCrystalLabel,
        });
      }
      return;
    }

    if (node.kind === 'pattern-pillar') {
      if (puz.puzzlesSolved.includes(4)) {
        sound3d.playCoin();
        this.callbacks.onGrade4Event?.({
          type: 'puzzle',
          bab: 4,
          message: 'Semua pilar pola 3 → 4 → 5 → 6 sisi sudah aktif!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: this.carriedCrystalLabel,
        });
        return;
      }

      const expectedOrder = [3, 4, 5, 6];
      const expectedSides = expectedOrder[puz.patternStep] ?? 3;
      if (node.polygonSides === expectedSides) {
        puz.patternStep += 1;
        const pillar = rt.patternPillars.find((pp) => pp.sides === node.polygonSides);
        if (pillar) {
          (pillar.orb.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.95;
        }
        saveGrade4PuzzleState(puz);
        sound3d.playChime(puz.patternStep - 1);
        this.spawnDustBurst(node.x, gy + 1.2, node.z, 10, 0x10b981);

        if (puz.patternStep >= 4) {
          this.markGrade4PuzzleSolved(4);
        } else {
          this.callbacks.onGrade4Event?.({
            type: 'puzzle',
            bab: 4,
            message: `Tepat! ${node.label} aktif (${puz.patternStep}/4). Lanjut ke pilar ${expectedOrder[puz.patternStep]} sisi!`,
            rewardCoins: 5,
            rewardScore: 25,
            rewardXp: 8,
            puzzleState: structuredClone(puz),
            carriedCrystalLabel: this.carriedCrystalLabel,
          });
        }
      } else {
        puz.patternStep = 0;
        rt.patternPillars.forEach((pp) => {
          (pp.orb.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2;
        });
        saveGrade4PuzzleState(puz);
        sound3d.playCoin();
        this.callbacks.onGrade4Event?.({
          type: 'puzzle',
          bab: 4,
          message: 'Urutan salah! Aktifkan pilar dari sisi tersedikit: Segitiga (3) → Persegi (4) → Segilima (5) → Segienam (6)!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: this.carriedCrystalLabel,
        });
      }
      return;
    }

    if (node.kind === 'crystal-pickup' && node.crystalId) {
      const crystal = rt.crystals.find((c) => c.id === node.crystalId);
      if (!crystal) return;

      // Return previously carried crystal to its world spot if swapping
      if (this.carriedCrystalId && this.carriedCrystalId !== crystal.id) {
        const prev = rt.crystals.find((c) => c.id === this.carriedCrystalId);
        if (prev) {
          prev.orbMesh.visible = true;
        }
        this.clearCarriedCrystalMesh();
      }

      crystal.orbMesh.visible = false;
      this.carriedCrystalId = crystal.id;
      this.carriedCrystalLabel = crystal.label;
      this.carriedCrystalMesh = createCarriedCrystalMesh(crystal.colorHex);
      this.carriedCrystalMesh.position.set(0, 1.08, 0.56);
      this.hero.bodyGroup.add(this.carriedCrystalMesh);

      sound3d.playScroll();
      this.spawnDustBurst(node.x, gy + 0.9, node.z, 9, crystal.colorHex);
      this.callbacks.onGrade4Event?.({
        type: 'puzzle',
        bab: 5,
        message: `Membawa ${crystal.label}! Bawa ke alas bercahaya sesuai warnanya di Gua Kristal.`,
        rewardCoins: 3,
        rewardScore: 20,
        rewardXp: 6,
        puzzleState: structuredClone(puz),
        carriedCrystalLabel: this.carriedCrystalLabel,
      });
      return;
    }

    if (node.kind === 'crystal-pedestal' && node.crystalId) {
      const crystal = rt.crystals.find((c) => c.id === node.crystalId);
      if (!crystal) return;

      if (this.carriedCrystalId !== crystal.id) {
        sound3d.playCoin();
        this.callbacks.onGrade4Event?.({
          type: 'puzzle',
          bab: 5,
          message: this.carriedCrystalId
            ? `Alas ini khusus untuk ${crystal.label}! Cari alas yang warnanya cocok dengan kristal di tanganmu.`
            : `Ambil ${crystal.label} di pintu Gua Kristal lalu bawa ke alas ini!`,
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: this.carriedCrystalLabel,
        });
        return;
      }

      const pedGy = getRawTerrainHeight(crystal.pedestalX, crystal.pedestalZ, 4);
      crystal.orbMesh.position.set(crystal.pedestalX, pedGy + 1.25, crystal.pedestalZ);
      crystal.orbMesh.visible = true;
      this.clearCarriedCrystalMesh();
      this.carriedCrystalId = null;
      this.carriedCrystalLabel = null;

      if (!puz.placedCrystals.includes(crystal.id)) {
        puz.placedCrystals.push(crystal.id);
      }
      saveGrade4PuzzleState(puz);
      sound3d.playMissionComplete();
      this.spawnDustBurst(crystal.pedestalX, pedGy + 1.1, crystal.pedestalZ, 12, crystal.colorHex);

      if (puz.placedCrystals.length >= 3 && !puz.puzzlesSolved.includes(5)) {
        this.callbacks.onGrade4Event?.({
          type: 'open-puzzle',
          bab: 5,
          message: 'Semua 3 Kristal Pecahan terpasang! Pecahkan Resonansi Pecahan Gua Kristal!',
          rewardCoins: 15,
          rewardScore: 75,
          rewardXp: 20,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: null,
        });
      } else {
        this.callbacks.onGrade4Event?.({
          type: 'puzzle',
          bab: 5,
          message: `${crystal.label} terpasang di alas! (${puz.placedCrystals.length}/3 kristal)`,
          rewardCoins: 10,
          rewardScore: 50,
          rewardXp: 15,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: null,
        });
      }
      return;
    }

    if (node.kind === 'secret-door') {
      if (node.doorId && puz.doorsUnlocked.includes(node.doorId)) {
        sound3d.playCoin();
        this.callbacks.onGrade4Event?.({
          type: 'puzzle',
          bab: node.bab,
          message: 'Pintu Rahasia sudah terbuka! Masuk dan amati ruang di dalamnya!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: this.carriedCrystalLabel,
        });
      } else {
        sound3d.playScroll();
        this.callbacks.onGrade4Event?.({
          type: 'open-puzzle',
          bab: node.bab,
          message: 'Pintu Rahasia terkunci oleh segel logika!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: this.carriedCrystalLabel,
        });
      }
      return;
    }

    if (node.kind === 'puzzle-shrine') {
      sound3d.playScroll();
      this.callbacks.onGrade4Event?.({
        type: 'open-puzzle',
        bab: 1,
        message: 'Kompas Pelabuhan Pulau Utama menunggu kalibrasi!',
        rewardCoins: 0,
        rewardScore: 0,
        rewardXp: 0,
        puzzleState: structuredClone(puz),
        carriedCrystalLabel: this.carriedCrystalLabel,
      });
      return;
    }

    if (node.kind === 'istana-gate') {
      sound3d.playScroll();
      if (!puz.puzzlesSolved.includes(8)) {
        this.callbacks.onGrade4Event?.({
          type: 'open-puzzle',
          bab: 8,
          message: 'Selesaikan teka-teki Gerbang Kehormatan sebelum Ujian Akhir Kelas 4!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: this.carriedCrystalLabel,
        });
      } else {
        this.callbacks.onGrade4Event?.({
          type: 'open-istana-exam',
          bab: 8,
          message: 'Selamat datang di Istana Pengetahuan! Mulai Ujian Akhir Kelas 4!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          puzzleState: structuredClone(puz),
          carriedCrystalLabel: this.carriedCrystalLabel,
        });
      }
    }
  }

  // ==================== GRADE 5 LABORATORIUM & GRADE 6 KERAJAAN LOGIC ====================
  private findNearestGrade5Node(): Grade5InteractiveNode | null {
    const rt = this.grade5Runtime;
    if (!rt) return null;
    let best: Grade5InteractiveNode | null = null;
    let bestDist = 3.8;
    for (const node of rt.nodes) {
      const d = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  private interactGrade5Node(node: Grade5InteractiveNode) {
    const lab = this.grade5LabState;
    if (!lab) return;
    sound3d.playScroll();
    if (node.kind === 'exam-altar' && lab.challengesSolved.includes(8)) {
      this.callbacks.onGrade5Event?.({
        type: 'open-grade5-exam',
        bab: 8,
        message: 'Altar Ilmuwan Muda terbuka! Mulai Ujian Akhir Kelas 5!',
        rewardCoins: 0,
        rewardScore: 0,
        rewardXp: 0,
        labState: structuredClone(lab),
      });
      return;
    }
    this.callbacks.onGrade5Event?.({
      type: 'open-lab-challenge',
      bab: node.bab,
      message: `Membuka ${node.label}...`,
      rewardCoins: 0,
      rewardScore: 0,
      rewardXp: 0,
      labState: structuredClone(lab),
    });
  }

  private findNearestGrade6Node(): Grade6InteractiveNode | null {
    const rt = this.grade6Runtime;
    if (!rt) return null;
    let best: Grade6InteractiveNode | null = null;
    let bestDist = 3.8;
    for (const node of rt.nodes) {
      const d = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  private interactGrade6Node(node: Grade6InteractiveNode) {
    const tr = this.grade6TrialState;
    if (!tr) return;
    sound3d.playScroll();
    if (node.kind === 'crown-throne' && tr.trialsSolved.includes(8)) {
      this.callbacks.onGrade6Event?.({
        type: 'open-grade6-exam',
        bab: 8,
        message: 'Singgasana Penjaga Ilmu terbuka! Mulai Ujian Akhir Kelas 6!',
        rewardCoins: 0,
        rewardScore: 0,
        rewardXp: 0,
        trialState: structuredClone(tr),
      });
      return;
    }
    this.callbacks.onGrade6Event?.({
      type: 'open-trial',
      bab: node.bab,
      message: `Membuka ${node.label}...`,
      rewardCoins: 0,
      rewardScore: 0,
      rewardXp: 0,
      trialState: structuredClone(tr),
    });
  }

  private pushOutBox(
    x: number,
    z: number,
    box: BoxCollider,
    playerRadius: number
  ): [number, number] {
    return pushOutBox2D(x, z, box, playerRadius);
  }

  private resolveCollisions(
    nx: number,
    nz: number,
    ignoreSeatId?: string
  ): [number, number] {
    let x = nx;
    let z = nz;
    const playerRadius = 0.45;
    const skipSeat = ignoreSeatId ?? this.activeSeat?.id;

    // 0. If inside a real 3D Building Interior, clamp cleanly to interior walls & furniture
    if (this.activeInterior) {
      const b = this.activeInterior.roomBounds;
      [x, z] = resolveColliders2D(
        x,
        z,
        this.playerPos.y,
        playerRadius,
        this.activeInterior.circleColliders,
        this.activeInterior.boxColliders,
        skipSeat,
        3
      );
      return [
        THREE.MathUtils.clamp(x, b.minX, b.maxX),
        THREE.MathUtils.clamp(z, b.minZ, b.maxZ),
      ];
    }

    for (let pass = 0; pass < 3; pass++) {
      // 1. Keep player on each grade's distinct walkable island boundary
      if (this.grade === 1) {
        if (!isOnGrade1Pier(x, z, this.grade)) {
          const ellip = Math.hypot(x / 138, z / 56);
          if (ellip > 1) {
            x /= ellip;
            z /= ellip;
          }
        }
      } else {
        [x, z] = clampToIslandBoundary(x, z, this.grade, this.isBridgePassable());
      }

      // 2 & 3. Height-aware solid circle & box colliders (blocks walls/rocks/desks, allows stepping onto climbables)
      [x, z] = resolveColliders2D(
        x,
        z,
        this.playerPos.y,
        playerRadius,
        this.circleColliders,
        this.boxColliders,
        skipSeat,
        1
      );
    }

    // 4. Bridge side-rail containment when walking over the central East–West bridge
    if (isOnBridge(this.playerPos.x, this.playerPos.z, this.grade, this.isBridgePassable())) {
      const bridgeDef = getBridgeBounds(this.grade);
      if (Math.abs(x - bridgeDef.centerX) < bridgeDef.halfWidthX - 0.5) {
        z = THREE.MathUtils.clamp(
          z,
          bridgeDef.centerZ - bridgeDef.halfLengthZ + 0.45,
          bridgeDef.centerZ + bridgeDef.halfLengthZ - 0.45
        );
      }
    }

    return [x, z];
  }

  private updatePlayer(dt: number, elapsed: number) {
    let moveX = this.touchMove.x;
    let moveZ = this.touchMove.y;

    if (!this.paused) {
      if (this.keys['KeyW'] || this.keys['ArrowUp']) moveZ -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) moveZ += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;
    }

    const inputLen = Math.hypot(moveX, moveZ);
    const hasMove = inputLen > 0.05 && !this.paused;
    const isSprinting =
      hasMove &&
      (this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.touchSprint);

    // If seated and player starts moving, stand up smoothly first
    if (this.activeSeat && hasMove) {
      this.standUpFromSeat();
    }

    // Tick pose & turn timers
    if (this.standingUpTimer > 0) {
      this.standingUpTimer = Math.max(0, this.standingUpTimer - dt);
    }
    if (this.turningTimer > 0) {
      this.turningTimer = Math.max(0, this.turningTimer - dt);
    }
    if (this.playerForcedTimer > 0) {
      this.playerForcedTimer = Math.max(0, this.playerForcedTimer - dt);
      if (this.playerForcedTimer === 0) {
        this.playerForcedAnim = null;
      }
    }
    if (hasMove && this.playerForcedAnim && this.playerForcedAnim !== 'picking-up' && this.playerForcedAnim !== 'opening-door') {
      this.playerForcedAnim = null;
      this.playerForcedTimer = 0;
    }

    // Camera-relative planar movement direction
    _forward.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw)).normalize();
    _right.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw)).normalize();

    _moveDir.set(0, 0, 0);
    if (hasMove) {
      const nx = moveX / Math.max(1, inputLen);
      const nz = moveZ / Math.max(1, inputLen);
      _moveDir.addScaledVector(_right, nx);
      _moveDir.addScaledVector(_forward, -nz);
      _moveDir.normalize();
    }

    // Speed (slightly slower if wading in river water off the bridge)
    const bridgePassable = this.isBridgePassable();
    const inRiverWater =
      !isOnBridge(this.playerPos.x, this.playerPos.z, this.grade, bridgePassable) &&
      getRawTerrainHeight(this.playerPos.x, this.playerPos.z, this.grade) < WATER_LEVEL + 0.05;

    const baseSpeed = isSprinting ? 10.2 : 5.8;
    const moveSpeed = inRiverWater ? baseSpeed * 0.65 : baseSpeed;

    // Slide ride 3-stage climb -> deck -> chute animation override
    const pgActive = this.grade1Runtime?.playground ?? this.linearExtrasRuntime?.playground;
    if (this.slideRideAnim?.active) {
      this.slideRideAnim.t = Math.min(1, this.slideRideAnim.t + dt * 0.42);
      const k = this.slideRideAnim.t;
      const cs = this.slideRideAnim.climbStart;
      const ct = this.slideRideAnim.climbTop;
      const s = this.slideRideAnim.start;
      const e = this.slideRideAnim.end;
      if (k < 0.38) {
        const ck = k / 0.38;
        this.playerForcedAnim = 'climbing';
        this.playerPos.set(
          THREE.MathUtils.lerp(cs.x, ct.x, ck),
          THREE.MathUtils.lerp(cs.y, ct.y, ck),
          THREE.MathUtils.lerp(cs.z, ct.z, ck)
        );
        this.playerYaw = Math.atan2(ct.x - cs.x, ct.z - cs.z);
        this.hero.bodyGroup.rotation.x = 0;
      } else if (k < 0.48) {
        const dk = (k - 0.38) / 0.1;
        this.playerForcedAnim = 'sitting';
        this.playerPos.set(
          THREE.MathUtils.lerp(ct.x, s.x, dk),
          THREE.MathUtils.lerp(ct.y, s.y, dk),
          THREE.MathUtils.lerp(ct.z, s.z, dk)
        );
        this.playerYaw = Math.atan2(e.x - s.x, e.z - s.z);
      } else {
        const sk = (k - 0.48) / 0.52;
        this.playerForcedAnim = 'sliding';
        this.playerPos.set(
          THREE.MathUtils.lerp(s.x, e.x, sk),
          THREE.MathUtils.lerp(s.y, e.y, sk),
          THREE.MathUtils.lerp(s.z, e.z, sk)
        );
        this.playerYaw = Math.atan2(e.x - s.x, e.z - s.z);
      }
      this.onGround = k >= 1;
      if (k >= 1) {
        const coopId = this.slideRideAnim.coopNpcId;
        this.slideRideAnim = null;
        this.playerForcedAnim = 'celebrating';
        this.playerForcedTimer = 0.75;
        this.spawnDustBurst(e.x, e.y + 0.2, e.z, 8, 0x38bdf8);
        sound3d.playPoseSuccess();
        if (coopId) {
          this.npcAnimOverrides.set(coopId, { state: 'celebrating', timer: 3.0 });
          this.callbacks.onGrade1Event?.({
            type: 'coop-finished',
            coopNpcId: coopId,
            message: 'Tono: "Wah keren sekali meluncurnya! Sekarang giliranku ya!"',
            rewardCoins: 6,
            rewardScore: 30,
            rewardXp: 10,
          });
        }
      }
    } else if (this.activeSwingRide?.active && pgActive?.swingPivot && pgActive?.swingPos) {
      if (this.activeSwingRide.dismountCooldown > 0) {
        this.activeSwingRide.dismountCooldown = Math.max(0, this.activeSwingRide.dismountCooldown - dt);
      }
      if (hasMove && moveZ < -0.15) {
        if (this.grade1Runtime) this.grade1Runtime.swingBoost = Math.min(0.75, this.grade1Runtime.swingBoost + dt * 0.65);
        else this.linearSwingBoost = Math.min(0.75, this.linearSwingBoost + dt * 0.65);
      }
      if (hasMove && (Math.abs(moveX) > 0.65 || moveZ > 0.75) && this.activeSwingRide.dismountCooldown <= 0) {
        this.dismountSwingRide();
      } else {
        let swingBoost = 0;
        if (this.grade1Runtime) {
          this.grade1Runtime.swingBoost = Math.max(0, this.grade1Runtime.swingBoost - dt * 0.18);
          swingBoost = this.grade1Runtime.swingBoost;
        } else {
          this.linearSwingBoost = Math.max(0, this.linearSwingBoost - dt * 0.18);
          swingBoost = this.linearSwingBoost;
        }
        const rotX = Math.sin(elapsed * 2.1) * (0.28 + swingBoost);
        pgActive.swingPivot.rotation.x = rotX;
        pgActive.swingPivot.updateMatrixWorld(true);
        if (pgActive.swingSeat) {
          pgActive.swingSeat.getWorldPosition(_tmpVecA);
          this.playerPos.set(_tmpVecA.x, _tmpVecA.y - 0.36, _tmpVecA.z);
        } else {
          const swX = pgActive.swingPos.x;
          const swZ = pgActive.swingPos.z;
          const swBaseY = getWalkableHeight(swX, swZ, this.grade, bridgePassable);
          const localSeatY = 2.85 - Math.cos(rotX) * 2.02;
          const localSeatZ = -Math.sin(rotX) * 2.02;
          this.playerPos.set(swX, swBaseY + localSeatY - 0.36, swZ + localSeatZ);
        }
        this.playerYaw = 0;
        this.playerForcedAnim = 'swinging';
        this.onGround = false;
      }
    } else if (this.activeSeesawRide?.active && pgActive?.seesaw) {
      if (this.activeSeesawRide.dismountCooldown > 0) {
        this.activeSeesawRide.dismountCooldown = Math.max(0, this.activeSeesawRide.dismountCooldown - dt);
      }
      if (hasMove && (Math.abs(moveX) > 0.7 || Math.abs(moveZ) > 0.75) && this.activeSeesawRide.dismountCooldown <= 0) {
        this.dismountSeesawRide();
      } else {
        const ss = pgActive.seesaw;
        // Spring harmonic + player pump input
        const pump = moveZ < -0.15 ? -2.2 : moveZ > 0.15 ? 2.2 : 0;
        this.activeSeesawRide.vel += (-this.activeSeesawRide.angle * 5.2 + pump) * dt;
        this.activeSeesawRide.vel *= Math.exp(-0.85 * dt);
        this.activeSeesawRide.angle = THREE.MathUtils.clamp(
          this.activeSeesawRide.angle + this.activeSeesawRide.vel * dt,
          -0.36,
          0.36
        );
        const tilt = this.activeSeesawRide.angle;
        if (pgActive.seesawBeam) {
          pgActive.seesawBeam.rotation.z = tilt;
          pgActive.seesawBeam.updateMatrixWorld(true);
        }
        if (ss.seatLAnchor) {
          ss.seatLAnchor.getWorldPosition(_tmpVecA);
          this.playerPos.set(_tmpVecA.x, _tmpVecA.y - 0.42, _tmpVecA.z);
        } else {
          const seatOffsetX = ss.seatLOffsetX;
          const worldX = ss.x + Math.cos(tilt) * seatOffsetX;
          const worldY = ss.y + 0.68 + Math.sin(tilt) * seatOffsetX + 0.17;
          this.playerPos.set(worldX, worldY - 0.42, ss.z);
        }
        if (ss.buddyRig) {
          if (ss.seatRAnchor) {
            ss.seatRAnchor.getWorldPosition(_tmpVecB);
            ss.buddyRig.root.position.set(_tmpVecB.x, _tmpVecB.y - 0.42, _tmpVecB.z);
          } else {
            const bWorldX = ss.x + Math.cos(tilt) * ss.seatROffsetX;
            const bWorldY = ss.y + 0.68 + Math.sin(tilt) * ss.seatROffsetX + 0.17;
            ss.buddyRig.root.position.set(bWorldX, bWorldY - 0.42, ss.z);
          }
          ss.buddyRig.root.rotation.y = -Math.PI * 0.5;
          applyCharacterPose(ss.buddyRig, {
            state: 'sitting',
            elapsed,
            dt,
            isSeated: true,
            seatStyle: 'bench',
            seatTopY: 0.42,
            heroScale: this.grade === 1 ? 0.85 : 1,
          });
        }
        this.playerYaw = Math.PI * 0.5;
        this.playerForcedAnim = 'sitting';
        this.onGround = false;
      }
    } else if (this.climbWallAnim?.active) {
      this.climbWallAnim.t = Math.min(1, this.climbWallAnim.t + dt * 0.52);
      const ck = this.climbWallAnim.t;
      const cs = this.climbWallAnim.start;
      const ct = this.climbWallAnim.top;
      this.playerForcedAnim = 'climbing';
      this.playerPos.set(
        THREE.MathUtils.lerp(cs.x, ct.x, ck),
        THREE.MathUtils.lerp(cs.y, ct.y, ck),
        THREE.MathUtils.lerp(cs.z, ct.z, ck)
      );
      this.playerYaw = Math.atan2(ct.x - cs.x, ct.z - cs.z);
      this.onGround = ck >= 1;
      if (ck >= 1) {
        this.climbWallAnim = null;
        this.playerForcedAnim = 'celebrating';
        this.playerForcedTimer = 0.8;
        this.spawnDustBurst(ct.x, ct.y + 0.3, ct.z, 10, 0xfacc15);
        sound3d.playPoseSuccess();
      }
    } else if (this.activeCarouselRide?.active && pgActive?.carousel) {
      if (this.activeCarouselRide.dismountCooldown > 0) {
        this.activeCarouselRide.dismountCooldown = Math.max(0, this.activeCarouselRide.dismountCooldown - dt);
      }
      if (hasMove && moveZ < -0.15) {
        this.activeCarouselRide.speed = Math.min(2.6, this.activeCarouselRide.speed + dt * 1.1);
      } else {
        this.activeCarouselRide.speed = THREE.MathUtils.damp(this.activeCarouselRide.speed, pgActive.carousel.speed, 1.5, dt);
      }
      if (hasMove && (Math.abs(moveX) > 0.65 || moveZ > 0.75) && this.activeCarouselRide.dismountCooldown <= 0) {
        this.dismountCarouselRide();
      } else {
        const car = pgActive.carousel;
        this.activeCarouselRide.angle += this.activeCarouselRide.speed * dt;
        car.spinGroup.rotation.y = this.activeCarouselRide.angle;
        car.spinGroup.updateMatrixWorld(true);
        if (car.seatAnchor) {
          car.seatAnchor.getWorldPosition(_tmpVecA);
          car.seatAnchor.getWorldQuaternion(_tmpQuat);
          _tmpEuler.setFromQuaternion(_tmpQuat, 'YXZ');
          this.playerPos.set(_tmpVecA.x, _tmpVecA.y - 0.42, _tmpVecA.z);
          this.playerYaw = _tmpEuler.y;
        } else {
          const px = car.x + Math.cos(this.activeCarouselRide.angle) * car.seatRadius;
          const pz = car.z - Math.sin(this.activeCarouselRide.angle) * car.seatRadius;
          this.playerPos.set(px, car.y + 0.37, pz);
          this.playerYaw = Math.PI + this.activeCarouselRide.angle;
        }
        this.playerForcedAnim = 'riding';
        this.onGround = false;
      }
    } else if (this.activeSeat) {
      const seatGroundY = this.activeInterior
        ? 0
        : getWalkableHeight(this.activeSeat.x, this.activeSeat.z, this.grade, bridgePassable);
      const sitAlpha = 1 - Math.exp(-16 * dt);
      this.playerPos.x += (this.activeSeat.x - this.playerPos.x) * sitAlpha;
      this.playerPos.y += (seatGroundY - this.playerPos.y) * sitAlpha;
      this.playerPos.z += (this.activeSeat.z - this.playerPos.z) * sitAlpha;
      let seatDiff = this.activeSeat.facingYaw - this.playerYaw;
      while (seatDiff > Math.PI) seatDiff -= Math.PI * 2;
      while (seatDiff < -Math.PI) seatDiff += Math.PI * 2;
      this.playerYaw += seatDiff * (1 - Math.exp(-14 * dt));
    } else if (hasMove) {
      if (
        this.playerForcedAnim &&
        (this.playerForcedAnim === 'reading' ||
          this.playerForcedAnim === 'writing' ||
          this.playerForcedAnim === 'raising-hand' ||
          this.playerForcedAnim === 'praying' ||
          this.playerForcedAnim === 'listening')
      ) {
        this.playerForcedAnim = null;
        this.playerForcedTimer = 0;
      }
      const targetX = this.playerPos.x + _moveDir.x * moveSpeed * dt;
      const targetZ = this.playerPos.z + _moveDir.z * moveSpeed * dt;
      const [rx, rz] = this.resolveCollisions(targetX, targetZ);
      this.playerPos.x = rx;
      this.playerPos.z = rz;

      // Smoothly rotate hero toward movement direction
      const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) > 0.65) {
        this.turningTimer = 0.22;
      }
      this.playerYaw += diff * (1 - Math.exp(-14 * dt));

      // Gentle auto camera follow behind player when strafing/turning without mouse drag
      if (!this.isDragging && Math.abs(moveX) > 0.2) {
        this.camYaw -= moveX * 0.75 * dt;
      }
    }

    // Vertical Gravity & Ground Snap (including climbable rocks, stairs, platforms & moving platforms)
    let groundY = this.activeInterior
      ? 0
      : getWalkableHeight(this.playerPos.x, this.playerPos.z, this.grade, bridgePassable);
    const activeCircles = this.activeInterior ? this.activeInterior.circleColliders : this.circleColliders;
    const activeBoxes = this.activeInterior ? this.activeInterior.boxColliders : this.boxColliders;
    groundY = getClimbableSurfaceY(
      this.playerPos.x,
      this.playerPos.z,
      this.playerPos.y,
      groundY,
      activeCircles,
      activeBoxes
    );
    if (!this.activeInterior && pgActive?.movingPlatforms?.length) {
      for (const mp of pgActive.movingPlatforms) {
        if (
          Math.abs(this.playerPos.x - mp.mesh.position.x) <= mp.halfW + 0.25 &&
          Math.abs(this.playerPos.z - mp.mesh.position.z) <= mp.halfD + 0.25 &&
          this.playerPos.y >= mp.topY - 0.55
        ) {
          groundY = Math.max(groundY, mp.topY);
        }
      }
    }
    const ridingPlaygroundProp = Boolean(
      this.slideRideAnim?.active ||
        this.climbWallAnim?.active ||
        this.activeSwingRide?.active ||
        this.activeSeesawRide?.active ||
        this.activeCarouselRide?.active
    );
    if (!ridingPlaygroundProp) {
      if (!this.activeSeat && this.onGround && this.playerPos.y > groundY + 0.08) {
        this.onGround = false;
      }
      if (!this.activeSeat && (!this.onGround || this.playerPos.y > groundY + 0.02)) {
        this.playerVelY -= 22.0 * dt;
        this.playerPos.y += this.playerVelY * dt;
        if (this.playerPos.y <= groundY) {
          this.playerPos.y = groundY;
          if (this.playerVelY < -3.5) {
            this.landSquash = 1.0;
            sound3d.playLand();
            this.spawnDustBurst(this.playerPos.x, groundY, this.playerPos.z, 4);
          }
          this.playerVelY = 0;
          this.onGround = true;
        }
      } else {
        this.playerPos.y = groundY;
      }
    }

    // Track bridge crossing milestone
    if (isOnBridge(this.playerPos.x, this.playerPos.z, this.grade, bridgePassable) && !this.bridgeCrossed) {
      this.bridgeCrossed = true;
    }

    // Apply hero transform
    this.hero.root.position.copy(this.playerPos);
    this.hero.root.rotation.y = this.playerYaw;

    // Contact shadow sticks to ground beneath hero even while jumping
    this.contactShadow.position.set(this.playerPos.x, groundY + 0.03, this.playerPos.z);
    const heightAboveGround = Math.max(0, this.playerPos.y - groundY);
    const shadowScale = Math.max(0.45, 1 - heightAboveGround * 0.16);
    this.contactShadow.scale.setScalar(shadowScale);

    // Unified Character Animation State Machine (smooth damped joints, knees, elbows, held props)
    this.landSquash = THREE.MathUtils.damp(this.landSquash, 0, 12, dt);
    const sy = 1 - this.landSquash * 0.16;
    const sxz = 1 + this.landSquash * 0.1;
    this.hero.bodyGroup.scale.set(sxz, sy, sxz);

    const gStyle = this.hero.gradeStyle;

    if (hasMove && this.onGround && !this.activeSeat) {
      this.footstepTimer += dt;
      const stepInterval = isSprinting ? 0.25 : 0.39;
      if (this.footstepTimer >= stepInterval) {
        this.footstepTimer = 0;
        sound3d.playFootstep(isSprinting);
        if (isSprinting) {
          this.spawnDustBurst(this.playerPos.x, groundY, this.playerPos.z, 2, 0xd6d3d1);
        }
      }
    }

    if (this.grade2ActionAnimTimer > 0) {
      this.grade2ActionAnimTimer = Math.max(0, this.grade2ActionAnimTimer - dt);
    }
    if (this.grade1ActionAnimTimer > 0) {
      this.grade1ActionAnimTimer = Math.max(0, this.grade1ActionAnimTimer - dt);
    }

    const locomotionState: CharacterAnimState = this.activeSeat
      ? 'sitting'
      : this.standingUpTimer > 0
      ? 'standing-up'
      : !this.onGround
      ? 'jumping'
      : hasMove
      ? isSprinting
        ? 'running'
        : this.turningTimer > 0
        ? 'turning'
        : 'walking'
      : 'idle';

    const effectiveAnimState: CharacterAnimState = this.activeSeat
      ? this.playerForcedAnim ?? 'sitting'
      : this.activeSwingRide?.active
      ? 'swinging'
      : this.activeCarouselRide?.active
      ? 'riding'
      : this.activeSeesawRide?.active
      ? 'sitting'
      : hasMove && !this.playerForcedAnim
      ? locomotionState
      : this.playerForcedAnim ?? locomotionState;

    this.playerAnimState = effectiveAnimState;

    applyCharacterPose(this.hero, {
      state: effectiveAnimState,
      elapsed,
      dt,
      speed: hasMove ? moveSpeed : 0,
      isSprinting,
      isSeated:
        Boolean(this.activeSeat) ||
        Boolean(this.activeSwingRide?.active) ||
        Boolean(this.activeSeesawRide?.active) ||
        Boolean(this.activeCarouselRide?.active),
      seatStyle: this.activeSeat?.style ?? 'bench',
      seatTopY: this.activeSeat?.seatTopY ?? 0.42,
      carryingBasket: Boolean(this.carriedItem) || Boolean(this.carriedCrystalId),
      religion: this.config.grade1Context?.religion,
      heroScale: this.grade === 1 ? 0.85 : 1,
      bodyPitchOffset:
        this.activeSwingRide?.active && pgActive?.swingPivot
          ? pgActive.swingPivot.rotation.x * 0.85
          : 0,
    });

    // PJOK special 3D pose overlays when standing still
    if (this.heroPoseTimer > 0 && this.heroPoseKind && !hasMove && !this.activeSeat) {
      this.heroPoseTimer = Math.max(0, this.heroPoseTimer - dt);
      const t = elapsed * 8;
      if (this.heroPoseKind === 'jump-jack') {
        this.hero.leftArm.rotation.x = -Math.PI * 0.72 + Math.sin(t) * 0.45;
        this.hero.rightArm.rotation.x = -Math.PI * 0.72 + Math.sin(t) * 0.45;
        this.hero.leftLeg.rotation.x = Math.sin(t) * 0.25;
        this.hero.rightLeg.rotation.x = -Math.sin(t) * 0.25;
        this.hero.bodyGroup.position.y = Math.abs(Math.sin(t)) * 0.28;
      } else if (this.heroPoseKind === 'balance') {
        this.hero.leftArm.rotation.z = -1.1;
        this.hero.rightArm.rotation.z = 1.1;
        this.hero.rightLeg.rotation.x = 0.75;
        this.hero.leftLeg.rotation.x = 0;
        this.hero.bodyGroup.position.y = 0.05;
      } else if (this.heroPoseKind === 'stretch') {
        this.hero.leftArm.rotation.x = -2.4;
        this.hero.rightArm.rotation.x = -2.4;
        this.hero.leftLeg.rotation.x = 0;
        this.hero.rightLeg.rotation.x = 0;
        this.hero.bodyGroup.position.y = 0.08 + Math.sin(elapsed * 4) * 0.05;
      } else {
        this.hero.leftLeg.rotation.x = Math.sin(t * 1.2) * 0.75;
        this.hero.rightLeg.rotation.x = -Math.sin(t * 1.2) * 0.75;
        this.hero.leftArm.rotation.x = -Math.sin(t * 1.2) * 0.65;
        this.hero.rightArm.rotation.x = Math.sin(t * 1.2) * 0.65;
        this.hero.bodyGroup.position.y = Math.abs(Math.cos(t * 1.2)) * 0.08;
      }
      if (this.heroPoseTimer === 0) {
        this.heroPoseKind = null;
      }
    }

    // Animate Grade-specific Extra Gear (G4 Scarf, G5 Radar Dish, G6 Royal Cape)
    if (this.hero.extraParts.length > 0) {
      const gear = this.hero.extraParts[0];
      if (gStyle === 4) {
        gear.rotation.x = (hasMove ? (isSprinting ? -0.65 : -0.45) : -0.25) + Math.sin(elapsed * 8) * 0.12;
      } else if (gStyle === 5) {
        gear.rotation.y += dt * (hasMove ? 4.2 : 1.8);
      } else if (gStyle === 6) {
        gear.rotation.x = (hasMove ? (isSprinting ? 0.72 : 0.45) : 0.12) + Math.sin(elapsed * 7) * 0.08;
      }
    }

    // Dynamic FOV widening when sprinting
    const targetFov = isSprinting ? 62 : 56;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    // Update motion status for HUD
    const motionState: PlayerMotionState = !this.onGround
      ? 'Melompat'
      : isSprinting
      ? 'Berlari'
      : hasMove
      ? 'Berjalan'
      : 'Diam';

    // Check collectibles proximity (only when outside)
    if (!this.activeInterior) {
      for (const item of this.collectibles) {
        if (item.collected) continue;
        const d = Math.hypot(item.x - this.playerPos.x, item.z - this.playerPos.z);
        const dy = Math.abs(item.y - (this.playerPos.y + 0.9));
        if (d < 1.35 && dy < 2.2) {
          item.collected = true;
          item.mesh.visible = false;
          if (item.kind === 'scroll') sound3d.playScroll();
          else sound3d.playCoin();
          this.spawnDustBurst(item.x, item.y, item.z, 7, 0xfbbf24);
          this.callbacks.onCollectItem({
            id: item.id,
            kind: item.kind,
            valueCoins: item.valueCoins,
            valueScore: item.valueScore,
          });
        }
      }
    }

    // Check active chapter 3D stations (collect, push physics, activate)
    for (const st of this.chapterStations) {
      if (st.pushDustCooldown > 0) st.pushDustCooldown -= dt;
      if (st.completed) continue;

      const d = Math.hypot(st.x - this.playerPos.x, st.z - this.playerPos.z);
      const dy = Math.abs(st.y - this.playerPos.y);
      if (st.def.actionType === 'collect' && d < 1.65 && dy < 2.5) {
        this.completeStation(st);
      } else if (st.def.actionType === 'push' && d < st.colliderRadius + 0.6 && dy < 2.2) {
        if (hasMove) {
          this.nudgePushStation(st, 3.8 * dt);
        }
        // Keep player from overlapping push crate core
        const dx = this.playerPos.x - st.x;
        const dz = this.playerPos.z - st.z;
        const dist = Math.hypot(dx, dz);
        const minSep = st.colliderRadius + 0.45;
        if (dist < minSep && dist > 0.001) {
          this.playerPos.x = st.x + (dx / dist) * minSep;
          this.playerPos.z = st.z + (dz / dist) * minSep;
        }
      }
    }

    // Shared Taman Bermain trampoline bounce, obstacle course & golden stars
    const activePlayground =
      this.grade1Runtime?.playground ?? this.linearExtrasRuntime?.playground;
    if (!this.activeInterior && activePlayground?.trampoline) {
      if (this.trampolineCooldown > 0) this.trampolineCooldown -= dt;
      const tr = activePlayground.trampoline;
      const dTramp = Math.hypot(tr.x - this.playerPos.x, tr.z - this.playerPos.z);
      if (
        dTramp < tr.radius &&
        this.playerPos.y <= groundY + 0.65 &&
        this.trampolineCooldown <= 0
      ) {
        this.playerVelY = 12.6;
        this.onGround = false;
        this.trampolineCooldown = 0.65;
        tr.bounceAnim = 1;
        sound3d.playJump();
        this.spawnDustBurst(this.playerPos.x, groundY + 0.3, this.playerPos.z, 10, 0x38bdf8);
        if (!this.trampolineNoticed) {
          this.trampolineNoticed = true;
          this.callbacks.onGrade1Event?.({
            type: 'trampoline',
            message: 'Boing! Kamu melompat tinggi di Trampolin Pelangi!',
            rewardCoins: this.grade === 2 ? 0 : 5,
            rewardScore: this.grade === 2 ? 0 : 30,
            rewardXp: 5,
          });
        }
      }
    }

    if (!this.activeInterior && activePlayground?.obstacles?.length) {
      const obstacles = activePlayground.obstacles;
      for (const obs of obstacles) {
        if (obs.completed) continue;
        const dObs = Math.hypot(obs.x - this.playerPos.x, obs.z - this.playerPos.z);
        const passed =
          obs.kind === 'hurdle'
            ? dObs < obs.radius && !this.onGround && this.playerPos.y > groundY + 0.2
            : obs.kind === 'balance-beam'
            ? dObs < obs.radius && hasMove
            : dObs < obs.radius;
        if (passed) {
          obs.completed = true;
          (obs.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x16a34a);
          (obs.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.45;
          sound3d.playCoin();
          this.spawnDustBurst(obs.x, groundY + 0.5, obs.z, 7, 0x22c55e);
          const doneCount = obstacles.filter((o) => o.completed).length;
          if (doneCount === obstacles.length) {
            this.playgroundObstacleResetTimer = 4.0;
            sound3d.playMissionComplete();
            this.callbacks.onGrade1Event?.({
              type: 'custom-interact',
              message:
                this.grade === 2
                  ? 'Hebat! Semua rintangan lintasan lompat taman berhasil ditaklukkan!'
                  : 'Hebat! Semua rintangan lintasan lompat taman berhasil ditaklukkan! (+15 Koin, +20 XP)',
              rewardCoins: this.grade === 2 ? 0 : 15,
              rewardScore: this.grade === 2 ? 0 : 80,
              rewardXp: 20,
            });
          } else {
            this.callbacks.onGrade1Event?.({
              type: 'custom-interact',
              message: `${obs.label} terlewati! (${doneCount}/${obstacles.length})`,
              rewardCoins: this.grade === 2 ? 0 : 3,
              rewardScore: this.grade === 2 ? 0 : 15,
              rewardXp: 3,
            });
          }
        }
      }
    }

    if (!this.activeInterior && activePlayground?.playgroundStars?.length) {
      const stars = activePlayground.playgroundStars;
      for (const st of stars) {
        if (st.collected) continue;
        const dStar = Math.hypot(st.x - this.playerPos.x, st.z - this.playerPos.z);
        if (dStar < 1.35) {
          st.collected = true;
          st.mesh.visible = false;
          sound3d.playCoin();
          this.spawnDustBurst(st.x, st.y, st.z, 8, 0xfacc15);
          const count = stars.filter((s) => s.collected).length;
          if (count === stars.length) {
            this.playgroundStarRespawnTimer = 4.0;
            sound3d.playMissionComplete();
            this.callbacks.onGrade1Event?.({
              type: 'pickup',
              message: `Luar biasa! Semua ${stars.length} Bintang Taman terkumpul! (+20 Koin, +25 XP)`,
              rewardCoins: 20,
              rewardScore: 100,
              rewardXp: 25,
            });
          } else {
            this.callbacks.onGrade1Event?.({
              type: 'pickup',
              message: `Dapat Bintang Taman ke-${count}/${stars.length}! (+4 Koin)`,
              rewardCoins: 4,
              rewardScore: 20,
              rewardXp: 4,
            });
          }
        }
      }
    }

    // Tunnel pass-through & Ball Pit walk-in collection
    if (!this.activeInterior && activePlayground?.tunnel) {
      const tun = activePlayground.tunnel;
      if (tun.cooldown > 0) tun.cooldown = Math.max(0, tun.cooldown - dt);
      const dTun = Math.hypot(tun.x - this.playerPos.x, tun.z - this.playerPos.z);
      if (dTun < tun.radius && tun.cooldown <= 0) {
        tun.cooldown = 4.5;
        sound3d.playChime(2);
        this.spawnDustBurst(tun.x, groundY + 0.8, tun.z, 8, 0xec4899);
        this.callbacks.onGrade1Event?.({
          type: 'custom-interact',
          message:
            this.grade === 2
              ? 'Seru! Kamu melewati Terowongan Pelangi Taman Bermain!'
              : 'Seru! Kamu melewati Terowongan Pelangi Taman Bermain! (+4 Koin)',
          rewardCoins: this.grade === 2 ? 0 : 4,
          rewardScore: this.grade === 2 ? 0 : 20,
          rewardXp: 5,
        });
      }
    }
    if (!this.activeInterior && activePlayground?.ballPit) {
      const pit = activePlayground.ballPit;
      for (const b of pit.balls) {
        if (b.collected) continue;
        if (Math.hypot(b.x - this.playerPos.x, b.z - this.playerPos.z) < 0.95) {
          b.collected = true;
          b.mesh.visible = false;
          sound3d.playCoin();
          this.spawnDustBurst(b.x, b.y, b.z, 8, b.colorHex);
          const done = pit.balls.filter((it) => it.collected).length;
          if (done === pit.balls.length) {
            pit.respawnTimer = 4.0;
            sound3d.playMissionComplete();
          }
          this.callbacks.onGrade1Event?.({
            type: 'pickup',
            message:
              done === pit.balls.length
                ? `Hebat! Semua ${pit.balls.length} item (${b.colorLabel}) terkumpul!`
                : `Dapat ${b.colorLabel}! (${done}/${pit.balls.length})`,
            rewardCoins: this.grade === 2 ? 0 : done === pit.balls.length ? 15 : 4,
            rewardScore: this.grade === 2 ? 0 : done === pit.balls.length ? 75 : 20,
            rewardXp: done === pit.balls.length ? 15 : 5,
          });
        }
      }
    }

    // Grade 1 interactive 9 subject worlds & Ambil-Gunakan proximity checks
    if (this.grade1Runtime && !this.activeInterior) {
      const rt = this.grade1Runtime;
      if (this.grade1StepNoteCooldown > 0) this.grade1StepNoteCooldown -= dt;

      // Taman Angka 1–5 stepping pads
      if (this.onGround && rt.numberPads.length > 0) {
        for (const pad of rt.numberPads) {
          if (pad.activated) continue;
          const dPad = Math.hypot(pad.x - this.playerPos.x, pad.z - this.playerPos.z);
          if (dPad < 0.85) {
            pad.activated = true;
            const mats = pad.mesh.material as THREE.MeshStandardMaterial[];
            if (mats[2]) {
              mats[2].emissive.setHex(0xfbbf24);
              mats[2].emissiveIntensity = 0.35;
            }
            pad.mesh.position.y -= 0.04;
            sound3d.playChime(pad.num - 1);
            this.spawnDustBurst(pad.x, groundY + 0.25, pad.z, 6, 0xfbbf24);
            const litCount = rt.numberPads.filter((p) => p.activated).length;
            if (litCount === rt.numberPads.length && !rt.numberSequenceDone) {
              rt.numberSequenceDone = true;
              sound3d.playMissionComplete();
              this.callbacks.onGrade1Event?.({
                type: 'number-sequence',
                message: 'Luar biasa! Semua angka 1 sampai 5 menyala di Taman Angka! (+15 Koin, +20 XP)',
                rewardCoins: 15,
                rewardScore: 100,
                rewardXp: 20,
                numberPadCount: litCount,
              });
            } else {
              this.callbacks.onGrade1Event?.({
                type: 'number-pad',
                message: `Angka ${pad.num}! (${litCount}/5 ubin angka menyala)`,
                rewardCoins: 2,
                rewardScore: 15,
                rewardXp: 3,
                numberPadCount: litCount,
              });
            }
          }
        }
      }

      // Effortless auto-pickup when empty-handed & auto-use right at matching pedestal
      if (!this.carriedItem) {
        for (const item of rt.pickups) {
          if (item.state !== 'world') continue;
          const dItem = Math.hypot(item.x - this.playerPos.x, item.z - this.playerPos.z);
          if (dItem < 1.25 && Math.abs(item.y - (this.playerPos.y + 0.8)) < 2.2) {
            this.pickupGrade1Item(item);
            break;
          }
        }
      } else {
        const targetPed = rt.pedestals.find(
          (p) => p.id === this.carriedItem!.targetZoneId
        );
        if (targetPed) {
          const dPed = Math.hypot(
            targetPed.x - this.playerPos.x,
            targetPed.z - this.playerPos.z
          );
          if (dPed < 1.45) {
            this.useCarriedGrade1Item(targetPed);
          }
        }
      }

      // Custom World Real-Time Mechanics (PJOK Hurdles/Beam, Seni Xylophone step, IPAS Safe Zone & Wolf)
      const bag = this.grade1Bag;
      if (bag) {
        // 1. Safe zones detection
        let inSafe = false;
        for (const sz of rt.safeZones) {
          if (Math.hypot(sz.x - this.playerPos.x, sz.z - this.playerPos.z) < sz.radius) {
            inSafe = true;
            break;
          }
        }
        bag.inSafeZone = inSafe;

        // 2. IPAS safe child-friendly predator wolf patrol / mild chase
        let anyChasing = false;
        for (const pred of rt.predators) {
          if (pred.cooldown > 0) pred.cooldown = Math.max(0, pred.cooldown - dt);
          const dPlayer = Math.hypot(this.playerPos.x - pred.x, this.playerPos.z - pred.z);

          if (!inSafe && pred.cooldown <= 0 && dPlayer < 9.5) {
            if (!pred.chasing) {
              pred.chasing = true;
              sound3d.playAlertCue();
              this.callbacks.onGrade1Event?.({
                type: 'predator-alert',
                message: 'Awas serigala hutan mendekat! Larilah masuk ke Lingkaran Hijau Zona Aman!',
                rewardCoins: 0,
                rewardScore: 0,
                rewardXp: 0,
                bagState: structuredClone(bag),
              });
            }
          } else if (inSafe || dPlayer > 12.5 || pred.cooldown > 0) {
            pred.chasing = false;
          }

          if (pred.chasing) {
            anyChasing = true;
            const dx = this.playerPos.x - pred.x;
            const dz = this.playerPos.z - pred.z;
            const dist = Math.max(0.01, Math.hypot(dx, dz));
            const chaseSpeed = 3.1;
            pred.x += (dx / dist) * chaseSpeed * dt;
            pred.z += (dz / dist) * chaseSpeed * dt;
            pred.yaw = Math.atan2(dx, dz);

            // Gentle kid-friendly nudge if predator reaches hero (zero game over / zero lost progress)
            if (dist < 1.65) {
              pred.cooldown = 4.5;
              pred.chasing = false;
              const safeX = rt.safeZones[0]?.x ?? -107;
              const safeZ = rt.safeZones[0]?.z ?? 12.9;
              this.playerPos.x = THREE.MathUtils.lerp(this.playerPos.x, safeX, 0.35);
              this.playerPos.z = THREE.MathUtils.lerp(this.playerPos.z, safeZ, 0.35);
              sound3d.playAlertCue();
              this.spawnDustBurst(this.playerPos.x, groundY + 0.4, this.playerPos.z, 8, 0x22c55e);
              this.callbacks.onGrade1Event?.({
                type: 'predator-alert',
                message: 'Ups! Hampir tersentuh serigala — berlindung di Zona Aman hijau ya!',
                rewardCoins: 0,
                rewardScore: 0,
                rewardXp: 0,
                bagState: structuredClone(bag),
              });
            }
          } else {
            // Return gently toward forest patrol circle
            const pX = pred.homeX + Math.cos(elapsed * 0.55) * 3.2;
            const pZ = pred.homeZ + Math.sin(elapsed * 0.55) * 2.2;
            const dx = pX - pred.x;
            const dz = pZ - pred.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.25) {
              pred.x += (dx / dist) * 1.9 * dt;
              pred.z += (dz / dist) * 1.9 * dt;
              pred.yaw = Math.atan2(dx, dz);
            }
          }

          const py = getWalkableHeight(pred.x, pred.z, 1);
          pred.group.position.set(pred.x, py, pred.z);
          pred.group.rotation.y = pred.yaw;
          const stride = Math.sin(elapsed * (pred.chasing ? 14 : 6)) * 0.55;
          if (pred.legParts[0]) pred.legParts[0].rotation.x = stride;
          if (pred.legParts[1]) pred.legParts[1].rotation.x = -stride;
          if (pred.legParts[2]) pred.legParts[2].rotation.x = -stride;
          if (pred.legParts[3]) pred.legParts[3].rotation.x = stride;
        }
        bag.chasedByPredator = anyChasing;

        // 3. PJOK Hurdles & Balance Beam + Seni Xylophone step-play
        for (const node of rt.interactiveNodes) {
          if (node.category === 'hurdle' && !node.completed) {
            const dH = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
            if (dH < 1.35 && !this.onGround && this.playerPos.y > groundY + 0.28) {
              node.completed = true;
              bag.hurdlesJumped += 1;
              if (node.statusMesh) {
                (node.statusMesh.material as THREE.MeshStandardMaterial).color.setHex(0xfacc15);
              }
              sound3d.playCoin();
              this.spawnDustBurst(node.x, groundY + 0.8, node.z, 8, 0xfacc15);
              this.callbacks.onGrade1Event?.({
                type: 'custom-interact',
                message: `Hebat! Lompatan gawang ke-${bag.hurdlesJumped} berhasil! (+8 Koin, +12 XP)`,
                rewardCoins: 8,
                rewardScore: 40,
                rewardXp: 12,
                bagState: structuredClone(bag),
              });
            }
          } else if (node.category === 'balance-beam' && !node.completed) {
            const dB = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
            if (dB < 2.1 && hasMove) {
              this.grade1BalanceTimer += dt;
              if (this.grade1BalanceTimer >= 0.7) {
                node.completed = true;
                bag.balanceSuccess = true;
                if (node.statusMesh) {
                  (node.statusMesh.material as THREE.MeshStandardMaterial).color.setHex(0x10b981);
                }
                sound3d.playMissionComplete();
                this.spawnDustBurst(node.x, groundY + 0.8, node.z, 10, 0x10b981);
                this.callbacks.onGrade1Event?.({
                  type: 'custom-interact',
                  message: 'Keren! Kamu menjaga keseimbangan di Titian Seimbang! (+12 Koin, +18 XP)',
                  rewardCoins: 12,
                  rewardScore: 60,
                  rewardXp: 18,
                  bagState: structuredClone(bag),
                });
              }
            }
          } else if (
            node.category === 'music-bar' &&
            this.grade1StepNoteCooldown <= 0 &&
            this.onGround
          ) {
            const dM = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
            if (dM < 0.72) {
              this.grade1StepNoteCooldown = 0.28;
              const idx = node.noteIndex ?? 0;
              sound3d.playInstrumentNote(
                idx,
                this.config.grade1Context?.subjectId === 'muatan-lokal' ? 'angklung' : 'xylophone'
              );
              bag.musicNotesPlayed += 1;
              if (node.statusMesh) {
                node.statusMesh.position.y = 0.14;
                window.setTimeout(() => {
                  if (!this.disposed && node.statusMesh) node.statusMesh.position.y = 0.22;
                }, 140);
              }
            }
          }
        }
      }
    }

    // Throttled HUD state emission
    this.hudThrottle += dt;
    const nearbyNpc = this.findNearestNpc()?.def ?? null;
    const nearbyStation = this.findNearestStation()?.def ?? null;
    const nearbyGrade1Action = this.findNearestGrade1Action();
    const g1Key = nearbyGrade1Action
      ? `${nearbyGrade1Action.kind}:${nearbyGrade1Action.targetId ?? ''}`
      : null;
    const g2Node = this.findNearestGrade2Node();
    const nearbyGrade2Node: Grade2NearbyAction | null = g2Node
      ? {
          id: g2Node.id,
          kind: g2Node.kind,
          label: this.getGrade2NodeDynamicLabel(g2Node),
          dist: Math.hypot(g2Node.x - this.playerPos.x, g2Node.z - this.playerPos.z),
        }
      : null;
    const g2Key = nearbyGrade2Node ? `${nearbyGrade2Node.id}:${nearbyGrade2Node.label}` : null;
    const g3Node = this.findNearestGrade3Node();
    const nearbyGrade3Node: Grade3NearbyAction | null = g3Node
      ? {
          id: g3Node.id,
          kind: g3Node.kind,
          bab: g3Node.bab,
          label: g3Node.label,
          dist: Math.hypot(g3Node.x - this.playerPos.x, g3Node.z - this.playerPos.z),
        }
      : null;
    const g3Key = nearbyGrade3Node ? nearbyGrade3Node.id : null;

    const g4Node = this.findNearestGrade4Node();
    const nearbyGrade4Node: Grade4NearbyAction | null = g4Node
      ? {
          id: g4Node.id,
          kind: g4Node.kind,
          bab: g4Node.bab,
          label: g4Node.label,
          dist: Math.hypot(g4Node.x - this.playerPos.x, g4Node.z - this.playerPos.z),
        }
      : null;
    const g4Key = nearbyGrade4Node
      ? `${nearbyGrade4Node.id}:${this.carriedCrystalId ?? ''}`
      : null;

    const g5Node = this.findNearestGrade5Node();
    const nearbyGrade5Node: Grade5NearbyAction | null = g5Node
      ? {
          id: g5Node.id,
          kind: g5Node.kind,
          bab: g5Node.bab,
          label: g5Node.label,
          dist: Math.hypot(g5Node.x - this.playerPos.x, g5Node.z - this.playerPos.z),
        }
      : null;
    const g5Key = nearbyGrade5Node ? nearbyGrade5Node.id : null;

    const g6Node = this.findNearestGrade6Node();
    const nearbyGrade6Node: Grade6NearbyAction | null = g6Node
      ? {
          id: g6Node.id,
          kind: g6Node.kind,
          bab: g6Node.bab,
          label: g6Node.label,
          dist: Math.hypot(g6Node.x - this.playerPos.x, g6Node.z - this.playerPos.z),
        }
      : null;
    const g6Key = nearbyGrade6Node ? nearbyGrade6Node.id : null;

    const carriedHud: Grade1HudCarried | null = this.carriedItem
      ? {
          id: this.carriedItem.id,
          name: this.carriedItem.name,
          shortLabel: this.carriedItem.shortLabel,
          targetZoneId: this.carriedItem.targetZoneId,
          targetLabel: this.carriedItem.targetLabel,
        }
      : null;

    // Grade 2 step-play music bars, PJOK hurdles & balance beam
    if (this.grade2Runtime && !this.activeInterior && this.grade1Bag) {
      if (this.grade1StepNoteCooldown > 0) this.grade1StepNoteCooldown -= dt;
      const g2Bag = this.grade1Bag;
      for (const node of this.grade2Runtime.customNodes) {
        if (node.category === 'hurdle' && !node.completed) {
          const dH = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
          if (dH < 1.35 && !this.onGround && this.playerPos.y > groundY + 0.28) {
            node.completed = true;
            g2Bag.hurdlesJumped += 1;
            if (node.statusMesh) {
              (node.statusMesh.material as THREE.MeshStandardMaterial).color.setHex(0xfacc15);
            }
            sound3d.playCoin();
            this.spawnDustBurst(node.x, groundY + 0.8, node.z, 8, 0xfacc15);
            this.callbacks.onGrade1Event?.({
              type: 'custom-interact',
              message: `Lompatan gawang PJOK ke-${g2Bag.hurdlesJumped} berhasil! (+8 Koin, +12 XP)`,
              rewardCoins: 8,
              rewardScore: 40,
              rewardXp: 12,
              bagState: structuredClone(g2Bag),
            });
          }
        } else if (node.category === 'balance-beam' && !node.completed) {
          const dB = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
          if (dB < 2.1 && hasMove) {
            this.grade1BalanceTimer += dt;
            if (this.grade1BalanceTimer >= 0.7) {
              node.completed = true;
              g2Bag.balanceSuccess = true;
              if (node.statusMesh) {
                (node.statusMesh.material as THREE.MeshStandardMaterial).color.setHex(0x10b981);
              }
              sound3d.playMissionComplete();
              this.spawnDustBurst(node.x, groundY + 0.8, node.z, 10, 0x10b981);
              this.callbacks.onGrade1Event?.({
                type: 'custom-interact',
                message: 'Hebat! Kamu menjaga keseimbangan di Balok Titian! (+12 Koin, +18 XP)',
                rewardCoins: 12,
                rewardScore: 60,
                rewardXp: 18,
                bagState: structuredClone(g2Bag),
              });
            }
          }
        } else if (
          node.category === 'music-bar' &&
          this.grade1StepNoteCooldown <= 0 &&
          this.onGround
        ) {
          const dM = Math.hypot(node.x - this.playerPos.x, node.z - this.playerPos.z);
          if (dM < 0.72) {
            this.grade1StepNoteCooldown = 0.28;
            const idx = node.noteIndex ?? 0;
            sound3d.playInstrumentNote(
              idx,
              this.config.grade1Context?.subjectId === 'muatan-lokal' ? 'angklung' : 'xylophone'
            );
            g2Bag.musicNotesPlayed += 1;
            if (node.statusMesh) {
              node.statusMesh.position.y = groundY + 0.08;
              window.setTimeout(() => {
                if (!this.disposed && node.statusMesh) node.statusMesh.position.y = groundY + 0.11;
              }, 140);
            }
          }
        }
      }
    }

    // Track current Grade 1 & Grade 2 open-world region & next target compass
    let currentRegionId: Grade1RegionId | undefined;
    let currentRegionName: string | undefined;
    let nextTargetRegionId: Grade1RegionId | undefined;
    let nextTargetRegionName: string | undefined;
    let nextTargetDist: number | undefined;
    let nextTargetAngle: number | undefined;
    if (this.grade === 1) {
      const checkX = this.activeInterior ? this.savedExteriorPos.x : this.playerPos.x;
      const checkZ = this.activeInterior ? this.savedExteriorPos.z : this.playerPos.z;
      const reg = findGrade1RegionAt(checkX, checkZ);
      currentRegionId = reg.id;
      currentRegionName = reg.name;
      const g1Prog = getGrade1RegionProgress(this.grade1CompletedRegions);
      const targetReg = g1Prog.nextTargetRegion;
      nextTargetRegionId = targetReg.id;
      nextTargetRegionName = g1Prog.allCompleted
        ? 'Semua 7 Kawasan Tuntas!'
        : targetReg.name;
      nextTargetDist = Math.round(
        Math.hypot(targetReg.spawnX - checkX, targetReg.spawnZ - checkZ)
      );
      const worldBearing = Math.atan2(targetReg.spawnX - checkX, targetReg.spawnZ - checkZ);
      nextTargetAngle = worldBearing - this.camYaw + Math.PI;
      if (!this.discoveredRegionIds.has(reg.id)) {
        this.discoveredRegionIds.add(reg.id);
        this.callbacks.onGrade1Event?.({
          type: 'discover-region',
          regionId: reg.id,
          message: `Tiba di ${reg.name}! ${reg.subtitle}`,
          rewardCoins: 10,
          rewardScore: 50,
          rewardXp: 15,
        });
      }
    } else if (this.grade === 2) {
      const checkX = this.activeInterior ? this.savedExteriorPos.x : this.playerPos.x;
      const checkZ = this.activeInterior ? this.savedExteriorPos.z : this.playerPos.z;
      const pg = getPlaygroundAnchor(2);
      if (Math.hypot(checkX - pg.x, checkZ - pg.z) < 20) {
        currentRegionId = 'taman-bermain';
        currentRegionName = 'Taman Bermain Ceria';
      } else {
        const reg2 = findGrade2RegionAt(checkX, checkZ);
        currentRegionId = reg2.id as unknown as Grade1RegionId;
        currentRegionName = reg2.name;
        if (!this.discoveredRegionIds.has(reg2.id as unknown as Grade1RegionId)) {
          this.discoveredRegionIds.add(reg2.id as unknown as Grade1RegionId);
          this.callbacks.onGrade1Event?.({
            type: 'discover-region',
            regionId: reg2.id as unknown as Grade1RegionId,
            message: `Menjelajahi Kawasan Kelas 2: ${reg2.name}! (${reg2.subtitle})`,
            rewardCoins: 0,
            rewardScore: 0,
            rewardXp: 10,
          });
        }
      }
    } else if (this.grade >= 3 && this.grade <= 6) {
      const checkX = this.playerPos.x;
      const checkZ = this.playerPos.z;
      const pg = getPlaygroundAnchor(this.grade);
      if (Math.hypot(checkX - pg.x, checkZ - pg.z) < 20) {
        currentRegionId = 'taman-bermain';
        currentRegionName = 'Taman Bermain Ceria';
      } else {
        const locs =
          this.grade === 3
            ? GRADE3_LOCATIONS
            : this.grade === 4
            ? GRADE4_LOCATIONS
            : this.grade === 5
            ? GRADE5_LOCATIONS
            : GRADE6_LOCATIONS;
        let closest = locs[0];
        let bestD = Infinity;
        for (const loc of locs) {
          const d = Math.hypot(checkX - loc.x, checkZ - loc.z);
          if (d < bestD) {
            bestD = d;
            closest = loc;
          }
        }
        currentRegionName = closest.name;
        currentRegionId = `bab-${closest.bab}` as unknown as Grade1RegionId;
      }
    }

    const currentSeatId = this.activeSeat?.id ?? null;
    const currentRideKind = this.getActivePlaygroundRideKind();
    if (
      this.hudThrottle > 0.1 ||
      motionState !== this.lastMotion ||
      (nearbyNpc?.id ?? null) !== this.lastNearbyNpcId ||
      (nearbyStation?.id ?? null) !== this.lastNearbyStationId ||
      g1Key !== this.lastNearbyG1ActionKey ||
      g2Key !== this.lastNearbyG2NodeKey ||
      g3Key !== this.lastNearbyG3NodeKey ||
      g4Key !== this.lastNearbyG4NodeKey ||
      g5Key !== this.lastNearbyG5NodeKey ||
      g6Key !== this.lastNearbyG6NodeKey ||
      (carriedHud?.id ?? null) !== this.lastCarriedId ||
      (currentRegionId ?? null) !== this.lastRegionId ||
      currentSeatId !== this.lastSeatedId ||
      this.playerAnimState !== this.lastForcedPose ||
      currentRideKind !== this.lastRideKind
    ) {
      this.hudThrottle = 0;
      this.lastMotion = motionState;
      this.lastNearbyNpcId = nearbyNpc?.id ?? null;
      this.lastNearbyStationId = nearbyStation?.id ?? null;
      this.lastNearbyG1ActionKey = g1Key;
      this.lastNearbyG2NodeKey = g2Key;
      this.lastNearbyG3NodeKey = g3Key;
      this.lastNearbyG4NodeKey = g4Key;
      this.lastNearbyG5NodeKey = g5Key;
      this.lastNearbyG6NodeKey = g6Key;
      this.lastCarriedId = carriedHud?.id ?? null;
      this.lastRegionId = currentRegionId ?? null;
      this.lastSeatedId = currentSeatId;
      this.lastForcedPose = this.playerAnimState;
      this.lastRideKind = currentRideKind;
      this.callbacks.onHudTick({
        motionState,
        nearbyNpc,
        nearbyStation,
        crossedBridge: this.bridgeCrossed,
        playerPos: {
          x: this.playerPos.x,
          y: this.playerPos.y,
          z: this.playerPos.z,
        },
        carriedItem: carriedHud,
        nearbyGrade1Action,
        grade1Bag: this.grade1Bag ? structuredClone(this.grade1Bag) : null,
        nearbyGrade2Node,
        nearbyGrade3Node,
        nearbyGrade4Node,
        nearbyGrade5Node,
        nearbyGrade6Node,
        carriedCrystalLabel: this.carriedCrystalLabel,
        currentRegionId,
        currentRegionName,
        nextTargetRegionId,
        nextTargetRegionName,
        nextTargetDist,
        nextTargetAngle,
        activeInteriorId: this.activeInterior?.id ?? null,
        activeInteriorName: this.activeInterior?.title ?? null,
        isSeated: Boolean(this.activeSeat),
        activeSeatLabel: this.activeSeat?.label ?? null,
        activeSeatContext: this.activeSeat?.locationContext ?? null,
        activePoseState: this.playerAnimState,
        activeRideKind: currentRideKind,
      });
    }
  }

  private updateCamera(dt: number) {
    _camTarget.set(
      this.playerPos.x,
      this.playerPos.y + 1.45,
      this.playerPos.z
    );

    const horizDist = Math.cos(this.camPitch) * this.camDist;
    const vertDist = Math.sin(this.camPitch) * this.camDist;

    _desiredCamPos.set(
      _camTarget.x + Math.sin(this.camYaw) * horizDist,
      _camTarget.y + vertDist,
      _camTarget.z + Math.cos(this.camYaw) * horizDist
    );

    if (this.activeInterior) {
      const b = this.activeInterior.roomBounds;
      _desiredCamPos.x = THREE.MathUtils.clamp(_desiredCamPos.x, b.minX + 0.35, b.maxX - 0.35);
      _desiredCamPos.z = THREE.MathUtils.clamp(_desiredCamPos.z, b.minZ + 0.35, b.maxZ - 0.45);
      _desiredCamPos.y = THREE.MathUtils.clamp(_desiredCamPos.y, 1.3, 4.35);
    } else {
      // Keep camera smoothly above terrain surface
      const camGround = getWalkableHeight(
        _desiredCamPos.x,
        _desiredCamPos.z,
        this.grade,
        this.isBridgePassable()
      );
      if (_desiredCamPos.y < camGround + 1.1) {
        _desiredCamPos.y = camGround + 1.1;
      }
    }

    if (dt >= 1) {
      this.camera.position.copy(_desiredCamPos);
    } else {
      const alpha = 1 - Math.exp(-10 * dt);
      this.camera.position.lerp(_desiredCamPos, alpha);
    }
    this.camera.lookAt(_camTarget);

    // Move directional sun shadow frustum with player
    this.sunLight.position.set(
      this.playerPos.x + 26,
      this.playerPos.y + 38,
      this.playerPos.z + 20
    );
    this.sunLight.target.position.copy(this.playerPos);
  }

  private updateEnvironment(dt: number, elapsed: number) {
    // Gentle water shimmer
    this.waterMesh.position.y = WATER_LEVEL + Math.sin(elapsed * 1.4) * 0.04;

    // Animate world-specific landmark elements (wind turbine, lighthouse beacon, crystals/orbs)
    for (let i = 0; i < this.landmarkParts.length; i++) {
      const part = this.landmarkParts[i];
      if (this.config.theme.grade === 5) {
        part.rotation.z -= dt * 1.8;
      } else {
        part.rotation.y += dt * 1.4;
      }
    }

    // Spin & float collectibles
    for (let i = 0; i < this.collectibles.length; i++) {
      const item = this.collectibles[i];
      if (item.collected) continue;
      item.mesh.rotation.y += dt * (item.kind === 'coin' ? 2.6 : 1.6);
      item.mesh.position.y = item.y + Math.sin(elapsed * 2.6 + i) * 0.14;
    }

    // Animate chapter 3D stations & orient readable signboards toward camera
    for (let i = 0; i < this.chapterStations.length; i++) {
      const st = this.chapterStations[i];
      if (!st.root.visible) continue;
      st.signBoard.lookAt(this.camera.position);
      st.indicator.rotation.y += dt * (st.completed ? 3.2 : 1.8);
      st.indicator.position.y = 2.95 + Math.sin(elapsed * 3.0 + i) * 0.1;

      if (st.activeVisual) {
        if (st.def.modelKind === 'planet-orb' || st.def.modelKind === 'royal-gate-lock') {
          st.activeVisual.rotation.y += dt * (st.completed ? 2.4 : 0.9);
        } else if (st.def.modelKind === 'organ-pod') {
          st.activeVisual.rotation.y += dt * 1.1;
          st.activeVisual.position.y = 0.95 + Math.sin(elapsed * 2.5 + i) * 0.08;
        }
      }
    }

    // Tick NPC animation override timers
    for (const [npcId, ov] of this.npcAnimOverrides) {
      ov.timer -= dt;
      if (ov.timer <= 0) {
        this.npcAnimOverrides.delete(npcId);
      }
    }

    // Animate exterior NPCs (greeting, talking, prayer/idle poses, face nearby player)
    const activeRel = this.config.grade1Context?.religion;
    for (let i = 0; i < this.npcs.length; i++) {
      const npc = this.npcs[i];
      if (npc.def.id === 'g1-pg-budi' && this.activeSeesawRide?.active) {
        continue;
      }
      if (npc.rig.indicator) {
        npc.rig.indicator.rotation.y += dt * 2.2;
        npc.rig.indicator.position.y = 2.45 + Math.sin(elapsed * 3.0 + i) * 0.1;
      }

      const dist = Math.hypot(
        npc.def.x - this.playerPos.x,
        npc.def.z - this.playerPos.z
      );
      const targetYaw =
        dist < 5.5
          ? Math.atan2(this.playerPos.x - npc.def.x, this.playerPos.z - npc.def.z)
          : npc.def.facingY;

      let diff = targetYaw - npc.rig.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      npc.rig.root.rotation.y += diff * (1 - Math.exp(-6 * dt));

      const ov = this.npcAnimOverrides.get(npc.def.id);
      const isCoopSwingBuddy = Boolean(this.activeSwingRide?.active && this.activeSwingRide.coopNpcId === npc.def.id);
      const npcState: CharacterAnimState = ov
        ? ov.state
        : isCoopSwingBuddy
        ? 'clapping'
        : this.talkingNpcId === npc.def.id
        ? 'talking'
        : dist < 4.5
        ? 'greet'
        : npc.def.roleStyle?.startsWith('agama-') && Math.sin(elapsed * 0.4 + i) > 0.65
        ? 'praying'
        : 'idle';

      applyCharacterPose(npc.rig, {
        state: npcState,
        elapsed,
        dt,
        religion: activeRel,
        phaseOffset: i * 1.7,
      });
    }

    // Animate wildlife / companions per grade
    updateCreatures(this.creatures, dt, elapsed);

    // Animate active interior stations, living classroom patrol & seated NPCs when indoors
    if (this.activeInterior) {
      this.activeInterior.npcEntries.forEach((npc, i) => {
        if (npc.rig.indicator) {
          npc.rig.indicator.rotation.y += dt * 2.2;
          npc.rig.indicator.position.y = 2.45 + Math.sin(elapsed * 3.0 + i) * 0.1;
        }

        const dist = Math.hypot(npc.def.x - this.playerPos.x, npc.def.z - this.playerPos.z);
        const ov = this.npcAnimOverrides.get(npc.def.id);
        let npcState: CharacterAnimState = ov
          ? ov.state
          : this.talkingNpcId === npc.def.id
          ? 'talking'
          : npc.animMode ?? 'idle';

        if (npc.patrolWaypoints && npc.patrolWaypoints.length > 0 && !ov && this.talkingNpcId !== npc.def.id) {
          const wpIdx = npc.patrolIdx ?? 0;
          const wp = npc.patrolWaypoints[wpIdx];
          const wdx = wp.x - npc.rig.root.position.x;
          const wdz = wp.z - npc.rig.root.position.z;
          const wDist = Math.hypot(wdx, wdz);
          if (wDist > 0.12) {
            const step = Math.min(wDist, 1.35 * dt);
            npc.rig.root.position.x += (wdx / wDist) * step;
            npc.rig.root.position.z += (wdz / wDist) * step;
            npc.def.x = npc.rig.root.position.x;
            npc.def.z = npc.rig.root.position.z;
            if (npc.circleCollider) {
              npc.circleCollider.x = npc.def.x;
              npc.circleCollider.z = npc.def.z;
            }
            const walkYaw = Math.atan2(wdx, wdz);
            let yDiff = walkYaw - npc.rig.root.rotation.y;
            while (yDiff > Math.PI) yDiff -= Math.PI * 2;
            while (yDiff < -Math.PI) yDiff += Math.PI * 2;
            npc.rig.root.rotation.y += yDiff * (1 - Math.exp(-8 * dt));
            npcState = 'walking';
          } else {
            npc.patrolHoldTimer = (npc.patrolHoldTimer ?? wp.holdSec ?? 3.5) - dt;
            const faceTarget =
              dist < 3.6
                ? Math.atan2(this.playerPos.x - npc.def.x, this.playerPos.z - npc.def.z)
                : wp.facingY ?? npc.def.facingY;
            let fDiff = faceTarget - npc.rig.root.rotation.y;
            while (fDiff > Math.PI) fDiff -= Math.PI * 2;
            while (fDiff < -Math.PI) fDiff += Math.PI * 2;
            npc.rig.root.rotation.y += fDiff * (1 - Math.exp(-6 * dt));
            npcState = dist < 3.4 ? 'greet' : wp.anim;
            if (npc.patrolHoldTimer <= 0) {
              const nextIdx = (wpIdx + 1) % npc.patrolWaypoints.length;
              npc.patrolIdx = nextIdx;
              npc.patrolHoldTimer = npc.patrolWaypoints[nextIdx].holdSec ?? 3.5;
            }
          }
        } else {
          const targetYaw =
            !npc.isSeated && dist < 5.5
              ? Math.atan2(this.playerPos.x - npc.def.x, this.playerPos.z - npc.def.z)
              : npc.def.facingY;
          let diff = targetYaw - npc.rig.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          npc.rig.root.rotation.y += diff * (1 - Math.exp(-6 * dt));

          if (npc.isSeated && this.playerAnimState === 'clapping' && !ov) {
            npcState = 'clapping';
          } else if (!npc.isSeated && dist < 4.2 && !ov && this.talkingNpcId !== npc.def.id) {
            npcState = 'greet';
          }
        }

        applyCharacterPose(npc.rig, {
          state: npcState,
          elapsed,
          dt,
          isSeated: npc.isSeated,
          seatStyle: npc.seatStyle,
          seatTopY: npc.seatTopY,
          religion: activeRel,
          phaseOffset: i * 1.7,
        });
      });
      this.activeInterior.stations.forEach((st, i) => {
        if (st.statusMesh) {
          st.statusMesh.rotation.y += dt * 1.9;
          st.statusMesh.position.y = 1.65 + Math.sin(elapsed * 2.6 + i) * 0.08;
        }
      });
    }

    // Animate shared Taman Bermain rides, soccer ball & interactive booth orbs across Grades 1–6
    const sharedPlayground =
      this.grade1Runtime?.playground ?? this.linearExtrasRuntime?.playground;
    if (sharedPlayground && !this.activeInterior) {
      let swingBoost = 0;
      if (this.grade1Runtime) {
        this.grade1Runtime.swingBoost = Math.max(0, this.grade1Runtime.swingBoost - dt * 0.18);
        swingBoost = this.grade1Runtime.swingBoost;
      } else {
        this.linearSwingBoost = Math.max(0, this.linearSwingBoost - dt * 0.18);
        swingBoost = this.linearSwingBoost;
      }
      if (sharedPlayground.swingPivot && !this.activeSwingRide?.active) {
        sharedPlayground.swingPivot.rotation.x = Math.sin(elapsed * 2.1) * (0.28 + swingBoost);
      }
      if (sharedPlayground.seesawBeam && !this.activeSeesawRide?.active) {
        const tilt = Math.sin(elapsed * 1.6) * 0.22;
        sharedPlayground.seesawBeam.rotation.z = tilt;
        const ss = sharedPlayground.seesaw;
        const bRig = ss?.buddyRig;
        if (ss && bRig) {
          bRig.root.position.set(ss.buddyStandingPos.x, ss.buddyStandingPos.y, ss.buddyStandingPos.z);
          if (!ss.buddyNpcId) {
            bRig.root.rotation.y = -Math.PI * 0.5;
            applyCharacterPose(bRig, {
              state: 'greet',
              elapsed,
              dt,
              heroScale: this.grade === 1 ? 0.85 : 1,
            });
          }
        }
      }
      if (sharedPlayground.playgroundStars?.length) {
        if (this.playgroundStarRespawnTimer > 0) {
          this.playgroundStarRespawnTimer = Math.max(0, this.playgroundStarRespawnTimer - dt);
          if (this.playgroundStarRespawnTimer === 0) {
            sharedPlayground.playgroundStars.forEach((st) => {
              st.collected = false;
              st.mesh.visible = true;
            });
          }
        }
        sharedPlayground.playgroundStars.forEach((st, idx) => {
          if (st.collected) return;
          st.mesh.rotation.y += dt * 2.2;
          st.mesh.position.y = st.y + Math.sin(elapsed * 3.0 + idx) * 0.16;
        });
      }
      if (this.playgroundObstacleResetTimer > 0 && sharedPlayground.obstacles?.length) {
        this.playgroundObstacleResetTimer = Math.max(0, this.playgroundObstacleResetTimer - dt);
        if (this.playgroundObstacleResetTimer === 0) {
          sharedPlayground.obstacles.forEach((obs) => {
            obs.completed = false;
            (obs.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
            (obs.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
          });
        }
      }
      if (sharedPlayground.trampoline) {
        const baseY = this.grade === 1 ? 0.34 : 0.44;
        if (sharedPlayground.trampoline.bounceAnim > 0) {
          sharedPlayground.trampoline.bounceAnim = Math.max(
            0,
            sharedPlayground.trampoline.bounceAnim - dt * 3.5
          );
          sharedPlayground.trampoline.padMesh.position.y =
            baseY - Math.sin(sharedPlayground.trampoline.bounceAnim * Math.PI) * 0.1;
        } else {
          sharedPlayground.trampoline.padMesh.position.y = baseY;
        }
      }
      if (sharedPlayground.soccerBall) {
        const ball = sharedPlayground.soccerBall;
        const nodesList =
          this.grade1Runtime?.interactiveNodes ?? this.linearExtrasRuntime?.interactiveNodes ?? [];
        const ballNode = nodesList.find((n) => n.id === 'pg-soccer-ball');
        const pgAnchor = getPlaygroundAnchor(this.grade);
        const minBallX = pgAnchor.x - 8.5;
        const maxBallX = pgAnchor.x + 14.5;
        const minBallZ = pgAnchor.z - 6.0;
        const maxBallZ = pgAnchor.z + 12.0;
        if (ball.goalCooldown > 0) {
          ball.goalCooldown = Math.max(0, ball.goalCooldown - dt);
          if (ball.goalCooldown === 0) {
            ball.x = ball.homeX;
            ball.z = ball.homeZ;
            ball.vx = 0;
            ball.vz = 0;
          }
        } else {
          const dBall = Math.hypot(ball.x - this.playerPos.x, ball.z - this.playerPos.z);
          if (dBall < 0.85 && Math.hypot(ball.vx, ball.vz) < 2.2) {
            const dx = ball.x - this.playerPos.x;
            const dz = ball.z - this.playerPos.z;
            const len = Math.max(0.01, Math.hypot(dx, dz));
            ball.vx = (dx / len) * 8.2;
            ball.vz = (dz / len) * 8.2;
            sound3d.playLand();
          }
          ball.x += ball.vx * dt;
          ball.z += ball.vz * dt;
          ball.vx *= Math.exp(-2.4 * dt);
          ball.vz *= Math.exp(-2.4 * dt);
          if (ball.x < minBallX) {
            ball.x = minBallX;
            ball.vx = Math.abs(ball.vx) * 0.7;
          } else if (ball.x > maxBallX) {
            ball.x = maxBallX;
            ball.vx = -Math.abs(ball.vx) * 0.7;
          }
          if (ball.z < minBallZ) {
            ball.z = minBallZ;
            ball.vz = Math.abs(ball.vz) * 0.7;
          } else if (ball.z > maxBallZ) {
            ball.z = maxBallZ;
            ball.vz = -Math.abs(ball.vz) * 0.7;
          }
          if (
            ball.z >= ball.goalCenterZ - 0.35 &&
            ball.z <= ball.goalCenterZ + 1.4 &&
            Math.abs(ball.x - ball.goalCenterX) < ball.goalHalfWidth
          ) {
            ball.goalCooldown = 1.6;
            ball.vx = 0;
            ball.vz = 0;
            sound3d.playMissionComplete();
            this.spawnDustBurst(ball.x, ball.y + 0.4, ball.z, 12, 0xfbbf24);
            this.callbacks.onGrade1Event?.({
              type: 'goal',
              message: 'GOOOL! Tendangan hebat di Lapangan Bola Taman Bermain!',
              rewardCoins: 0,
              rewardScore: 0,
              rewardXp: 0,
            });
          }
        }
        ball.y = getWalkableHeight(ball.x, ball.z, this.grade) + 0.34;
        ball.mesh.position.set(ball.x, ball.y, ball.z);
        ball.mesh.rotation.x += ball.vz * dt * 2.2;
        ball.mesh.rotation.z -= ball.vx * dt * 2.2;
        if (ballNode) {
          ballNode.x = ball.x;
          ballNode.z = ball.z;
        }
      }
      if (sharedPlayground.carousel && !this.activeCarouselRide?.active) {
        const car = sharedPlayground.carousel;
        car.spinGroup.rotation.y += car.speed * dt;
      }
      if (sharedPlayground.ballPit) {
        const pit = sharedPlayground.ballPit;
        if (pit.respawnTimer > 0) {
          pit.respawnTimer = Math.max(0, pit.respawnTimer - dt);
          if (pit.respawnTimer === 0) {
            pit.balls.forEach((b) => {
              b.collected = false;
              b.mesh.visible = true;
            });
          }
        }
        pit.balls.forEach((b, idx) => {
          if (!b.collected) b.mesh.position.y = b.y + Math.sin(elapsed * 3.2 + idx) * 0.08;
        });
      }
      if (sharedPlayground.pondFish?.length) {
        sharedPlayground.pondFish.forEach((fish) => {
          const ang = elapsed * fish.speed + fish.phase;
          const fx = fish.centerX + Math.cos(ang) * fish.radius;
          const fz = fish.centerZ + Math.sin(ang) * fish.radius;
          fish.mesh.position.set(fx, fish.centerY, fz);
          fish.mesh.rotation.y = -ang;
        });
      }
      if (sharedPlayground.leverGates?.length) {
        sharedPlayground.leverGates.forEach((gate) => {
          const targetY = gate.opened ? gate.openY : gate.closedY;
          gate.doorLeaf.position.y = THREE.MathUtils.damp(gate.doorLeaf.position.y, targetY, 6, dt);
        });
      }
      if (sharedPlayground.movingPlatforms?.length) {
        sharedPlayground.movingPlatforms.forEach((mp) => {
          const prevX = mp.mesh.position.x;
          const prevZ = mp.mesh.position.z;
          const offset = Math.sin(elapsed * mp.speed + mp.phase);
          const nextX = mp.baseX + offset * mp.ampX;
          const nextZ = mp.baseZ + offset * mp.ampZ;
          mp.mesh.position.set(nextX, mp.baseY, nextZ);
          if (
            Math.abs(this.playerPos.x - nextX) <= mp.halfW + 0.25 &&
            Math.abs(this.playerPos.z - nextZ) <= mp.halfD + 0.25 &&
            this.playerPos.y >= mp.topY - 0.55
          ) {
            this.playerPos.x += nextX - prevX;
            this.playerPos.z += nextZ - prevZ;
          }
        });
      }
    }

    if (this.linearExtrasRuntime && !this.activeInterior) {
      for (const door of this.linearExtrasRuntime.doorTriggers) {
        if (!door.doorLeafGroup) continue;
        const dDoor = Math.hypot(door.entryX - this.playerPos.x, door.entryZ - this.playerPos.z);
        const targetOpenRot = dDoor < 4.6 ? -1.35 : 0;
        door.doorLeafGroup.rotation.y = THREE.MathUtils.lerp(
          door.doorLeafGroup.rotation.y,
          targetOpenRot,
          Math.min(1, 8 * dt)
        );
      }
      const lxNodes = this.linearExtrasRuntime.interactiveNodes;
      for (let i = 0; i < lxNodes.length; i++) {
        const node = lxNodes[i];
        if (node.statusMesh) {
          node.statusMesh.rotation.y += dt * 1.9;
          node.statusMesh.position.y = 1.65 + Math.sin(elapsed * 2.6 + i) * 0.08;
        }
      }
    }

    // Animate Grade 1 pickup bobbing, hinged exterior doors & pedestal beacons
    if (this.grade1Runtime && !this.activeInterior) {
      const rt = this.grade1Runtime;
      for (let i = 0; i < rt.doorTriggers.length; i++) {
        const door = rt.doorTriggers[i];
        if (!door.doorLeafGroup) continue;
        const dDoor = Math.hypot(door.entryX - this.playerPos.x, door.entryZ - this.playerPos.z);
        const targetOpenRot = dDoor < 4.6 ? -1.35 : 0;
        door.doorLeafGroup.rotation.y = THREE.MathUtils.lerp(
          door.doorLeafGroup.rotation.y,
          targetOpenRot,
          Math.min(1, 8 * dt)
        );
      }

      for (let i = 0; i < rt.pickups.length; i++) {
        const p = rt.pickups[i];
        if (p.state !== 'world') continue;
        p.mesh.rotation.y += dt * 1.6;
        p.mesh.position.y = p.y + Math.sin(elapsed * 2.8 + i) * 0.14;
      }

      for (let i = 0; i < rt.pedestals.length; i++) {
        const ped = rt.pedestals[i];
        const isTarget = this.carriedItem?.targetZoneId === ped.id;
        const pulse = isTarget ? 1.25 + Math.sin(elapsed * 6) * 0.2 : 1.0;
        ped.beaconRing.scale.setScalar(pulse);
        const rMat = ped.beaconRing.material as THREE.MeshBasicMaterial;
        rMat.opacity = isTarget ? 0.92 : 0.45;
        ped.displayAnchor.rotation.y += dt * 0.9;
      }

      for (let i = 0; i < rt.interactiveNodes.length; i++) {
        const node = rt.interactiveNodes[i];
        if (node.statusMesh && node.category !== 'music-bar' && node.category !== 'hurdle' && node.category !== 'balance-beam') {
          node.statusMesh.rotation.y += dt * 1.9;
          node.statusMesh.position.y = 1.85 + Math.sin(elapsed * 2.6 + i) * 0.1;
        }
      }

      for (let i = 0; i < rt.safeZones.length; i++) {
        const sz = rt.safeZones[i];
        sz.ringMesh.scale.setScalar(1 + Math.sin(elapsed * 3 + i) * 0.03);
      }

      // 3D Floating Destination Compass Arrow for Grade 1
      if (this.grade1GuideArrow) {
        const prog = getGrade1RegionProgress(this.grade1CompletedRegions);
        const target = prog.nextTargetRegion;
        const distToTarget = Math.hypot(
          target.spawnX - this.playerPos.x,
          target.spawnZ - this.playerPos.z
        );
        const showArrow = !prog.allCompleted && distToTarget > 6.5;
        this.grade1GuideArrow.visible = showArrow;
        if (showArrow) {
          this.grade1GuideArrow.position.set(
            this.playerPos.x,
            this.playerPos.y + 2.35 + Math.sin(elapsed * 3.5) * 0.1,
            this.playerPos.z
          );
          this.grade1GuideArrow.rotation.y = Math.atan2(
            target.spawnX - this.playerPos.x,
            target.spawnZ - this.playerPos.z
          );
        }
      }
    } else if (this.grade1GuideArrow) {
      this.grade1GuideArrow.visible = false;
    }

    // Animate Grade 2 hinged exterior doors & custom station orbs
    if (this.grade2Runtime && !this.activeInterior) {
      const g2 = this.grade2Runtime;
      for (let i = 0; i < g2.doorTriggers.length; i++) {
        const door = g2.doorTriggers[i];
        if (!door.doorLeafGroup) continue;
        const dDoor = Math.hypot(door.entryX - this.playerPos.x, door.entryZ - this.playerPos.z);
        const targetOpenRot = dDoor < 4.6 ? -1.35 : 0;
        door.doorLeafGroup.rotation.y = THREE.MathUtils.lerp(
          door.doorLeafGroup.rotation.y,
          targetOpenRot,
          Math.min(1, 8 * dt)
        );
      }
      for (let i = 0; i < g2.customNodes.length; i++) {
        const node = g2.customNodes[i];
        if (node.statusMesh && node.category !== 'music-bar' && node.category !== 'hurdle' && node.category !== 'balance-beam') {
          node.statusMesh.rotation.y += dt * 1.9;
          node.statusMesh.position.y = 1.65 + Math.sin(elapsed * 2.6 + i) * 0.08;
        }
      }
    }

    // Animate Grade 2 Desa Ceria: crop growth, farm animals & 3D geometry sculptures
    if (this.grade2Runtime && this.grade2SimState) {
      const rt = this.grade2Runtime;
      const sim = this.grade2SimState;
      let anyPlotMatured = false;

      for (const node of rt.nodes) {
        if (node.kind === 'farm-plot' && sim.plotStages[node.id] === 1) {
          node.growTimer = (node.growTimer ?? 0) + dt;
          if (node.growTimer >= 4.8) {
            sim.plotStages[node.id] = 2;
            node.growTimer = 0;
            anyPlotMatured = true;
          }
        } else if (node.kind === 'workshop-measure' && node.statusMesh) {
          node.statusMesh.rotation.y += dt * 1.8;
        } else if (node.kind === 'shape-pedestal' && node.statusMesh) {
          node.statusMesh.rotation.y += dt * 0.85;
          node.statusMesh.position.y = 1.68 + Math.sin(elapsed * 2.2 + node.x) * 0.08;
        }
      }

      if (anyPlotMatured) {
        this.syncGrade2Visuals();
        saveGrade2SimState(sim);
        this.callbacks.onGrade2Event?.({
          type: 'sim',
          message: 'Tanaman sayur di kebun sudah matang dan siap dipanen!',
          rewardCoins: 0,
          rewardScore: 0,
          rewardXp: 0,
          simState: structuredClone(sim),
        });
      }

      for (const animal of rt.animals) {
        const baseY = getRawTerrainHeight(animal.homeX, animal.homeZ, 2);
        if (animal.happyTimer > 0) {
          animal.happyTimer = Math.max(0, animal.happyTimer - dt);
          animal.group.position.x = animal.homeX;
          animal.group.position.z = animal.homeZ;
          animal.group.position.y = baseY + Math.abs(Math.sin(elapsed * 9 + animal.phase)) * 0.36;
          animal.group.rotation.y += dt * 3.5;
        } else {
          const wander = Math.sin(elapsed * 0.85 + animal.phase) * 0.42;
          animal.group.position.x = animal.homeX + wander;
          animal.group.position.z = animal.homeZ + Math.cos(elapsed * 0.65 + animal.phase) * 0.28;
          animal.group.position.y =
            baseY +
            (animal.kind === 'ayam'
              ? Math.abs(Math.sin(elapsed * 4.5 + animal.phase)) * 0.07
              : Math.sin(elapsed * 2.1 + animal.phase) * 0.02);
          animal.group.rotation.y = Math.sin(elapsed * 0.5 + animal.phase) * 0.8;
        }
      }
    }

    // Animate Grade 3 Hutan Misteri waterfall cascade, glowing forest mushrooms & exploration orbs
    if (this.grade3Runtime) {
      const rt = this.grade3Runtime;
      rt.waterfallBands.forEach((band, idx) => {
        const baseY = 3.2 - idx * 0.55;
        band.position.y = baseY - ((elapsed * 2.4 + idx * 0.35) % 1.1);
      });
      rt.glowingMushrooms.forEach((cap, idx) => {
        cap.scale.setScalar(0.95 + Math.sin(elapsed * 2.6 + idx) * 0.08);
      });
      rt.nodes.forEach((node, idx) => {
        if (node.statusMesh) {
          node.statusMesh.rotation.y += dt * 1.9;
          const gy = getRawTerrainHeight(node.x, node.z, 3);
          node.statusMesh.position.y = gy + 1.25 + Math.sin(elapsed * 2.8 + idx) * 0.1;
        }
      });
    }

    // Animate Grade 4 Pulau Teka-Teki drawbridge, gears, secret doors, crystals & carried gem
    if (this.grade4Runtime && this.grade4PuzzleState) {
      const rt = this.grade4Runtime;
      const puz = this.grade4PuzzleState;

      const targetDeckRot = puz.bridgeExtended ? 0 : 0.72;
      rt.bridgeDeckGroup.rotation.z = THREE.MathUtils.damp(
        rt.bridgeDeckGroup.rotation.z,
        targetDeckRot,
        5.5,
        dt
      );
      rt.bridgeGears.forEach((gear, idx) => {
        gear.rotation.z += dt * (puz.bridgeExtended ? 1.8 : 0.25) * (idx % 2 === 0 ? 1 : -1);
      });

      rt.secretDoors.forEach((door) => {
        const isUnlocked = puz.doorsUnlocked.includes(door.id);
        const targetY = isUnlocked ? door.openY : door.closedY;
        door.doorLeaf.position.y = THREE.MathUtils.damp(
          door.doorLeaf.position.y,
          targetY,
          5.0,
          dt
        );
      });

      rt.crystals.forEach((c, idx) => {
        if (c.orbMesh.visible) {
          c.orbMesh.rotation.y += dt * 2.1;
          const placed = puz.placedCrystals.includes(c.id);
          const gy = getRawTerrainHeight(
            placed ? c.pedestalX : c.x,
            placed ? c.pedestalZ : c.z,
            4
          );
          c.orbMesh.position.y =
            gy + (placed ? 1.25 : 0.85) + Math.sin(elapsed * 3.0 + idx) * 0.1;
        }
      });

      rt.nodes.forEach((n, idx) => {
        if (n.mesh && n.kind !== 'crystal-pickup') {
          n.mesh.rotation.y += dt * 1.6;
          if (n.kind === 'maze-clue' || n.kind === 'maze-exit') {
            const gy = getRawTerrainHeight(n.x, n.z, 4);
            n.mesh.position.y = gy + 1.42 + Math.sin(elapsed * 2.6 + idx) * 0.08;
          }
        }
      });

      if (this.carriedCrystalMesh) {
        this.carriedCrystalMesh.rotation.y += dt * 2.8;
      }
    }

    // Animate Grade 5 wind turbine rotors & scientific observatory beacons
    if (this.grade5Runtime) {
      const rt = this.grade5Runtime;
      rt.rotorParts.forEach((rp) => {
        rp.rotation.z -= dt * 2.4;
      });
      rt.orbitParts.forEach((op, idx) => {
        op.rotation.y += dt * (1.4 + (idx % 3) * 0.4);
      });
    }

    // Animate Grade 6 Solar System Planetarium orbits & royal beacons
    if (this.grade6Runtime) {
      const rt = this.grade6Runtime;
      rt.planetPivots.forEach((pp) => {
        if (pp.speed > 0) {
          pp.pivot.rotation.y += dt * pp.speed;
        }
      });
      rt.beaconByBab.forEach((mesh) => {
        mesh.rotation.y += dt * 1.9;
      });
    }

    // Subtle floating atmospheric motes
    if (this.ambientMotes) {
      this.ambientMotes.rotation.y += dt * 0.035;
      this.ambientMotes.position.y = Math.sin(elapsed * 0.7) * 0.25;
    }

    // Update dust/sparkle particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
      } else {
        p.vy -= 4.5 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const t = 1 - p.life / p.maxLife;
        p.mesh.scale.setScalar(t);
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = t * 0.75;
      }
    }
  }

  private tick = () => {
    if (this.disposed) return;

    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.getElapsedTime();

    this.updatePlayer(dt, elapsed);
    this.updateCamera(dt);
    this.updateEnvironment(dt, elapsed);

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  // DOM Event Handlers
  private onKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) &&
      !this.paused
    ) {
      e.preventDefault();
    }
    if (e.code === 'Space' && !e.repeat) {
      this.triggerJump();
    }
    if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat) {
      this.triggerInteract();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onWindowBlur = () => {
    this.keys = {};
    this.isDragging = false;
    this.cameraPointerId = null;
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.cameraPointerId !== null) return;
    this.isDragging = true;
    this.cameraPointerId = e.pointerId;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.isDragging || e.pointerId !== this.cameraPointerId) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    this.camYaw -= dx * 0.0065;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.005, 0.14, 1.15);
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerId !== this.cameraPointerId) return;
    this.isDragging = false;
    this.cameraPointerId = null;
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.camDist = THREE.MathUtils.clamp(this.camDist + e.deltaY * 0.008, 5.5, 16.5);
  };

  private onResize = () => {
    if (!this.container || this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost?.(true);
  };

  private handleContextRestored = () => {
    this.callbacks.onContextLost?.(false);
  };

  private attachEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('resize', this.onResize);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    dom.addEventListener('wheel', this.onWheel, { passive: false });
  }

  public dispose() {
    this.disposed = true;
    sound3d.stopBgm();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('resize', this.onResize);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    dom.removeEventListener('wheel', this.onWheel);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.disposeActiveInterior();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });

    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
