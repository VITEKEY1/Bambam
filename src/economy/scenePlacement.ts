import {
  AdArtifactId,
  AdCollectionState,
  FarmEstateThemeId,
  FarmGameState,
  FarmSceneLayoutState,
  PlaceableSceneItemId,
  ScenePosition,
  SceneZoneId,
} from '../types/game';
import { getEquippedLandmarkIds } from './adCollection';
import { getEquippedDecorationIds } from './farmerProfile';

export const UNIFIED_STAGE_VIEWBOX = {
  width: 1600,
  height: 1120,
  panoramaHeightPct: 80.3571, // 900 / 1120 (exact 16:9 upper panorama inside 16:11.2 stage)
} as const;

export interface FixedSceneSlot {
  x: number;
  y: number;
  scale: number;
  zoneId: SceneZoneId;
}

export interface YardAnimalAnchor {
  x: number;
  y: number;
  scale: number;
  facing: 'left' | 'right';
}

export interface ThemeSceneLayoutProfile {
  estateId: FarmEstateThemeId;
  label: string;
  signAnchor: {
    leftPct: number;
    bottomPct: number;
  };
  slots: Record<PlaceableSceneItemId, FixedSceneSlot>;
  animalAnchors: ReadonlyArray<YardAnimalAnchor>;
}

export interface PlaceableSceneItemMeta {
  id: PlaceableSceneItemId;
  name: string;
  source: 'artifact' | 'cosmetic';
  defaultZone: SceneZoneId;
  defaultPos: ScenePosition;
  footprint: {
    rx: number;
    ry: number;
  };
  baseSize: 'landmark' | 'prop';
  widthPct: number;
}

export interface PlacedSceneItem {
  itemId: PlaceableSceneItemId;
  meta: PlaceableSceneItemMeta;
  position: ScenePosition;
  zoneId: SceneZoneId;
  zIndex: number;
  scale: number;
  widthPct: number;
}

export const PLACEABLE_SCENE_ITEMS: Record<PlaceableSceneItemId, PlaceableSceneItemMeta> = {
  artifact_stone_fountain: {
    id: 'artifact_stone_fountain',
    name: 'Taş Avlu Çeşmesi',
    source: 'artifact',
    defaultZone: 'courtyard',
    defaultPos: { x: 26, y: 69 },
    footprint: { rx: 6.2, ry: 5.2 },
    baseSize: 'landmark',
    widthPct: 8.6,
  },
  artifact_red_tractor: {
    id: 'artifact_red_tractor',
    name: 'Klasik Kırmızı Traktör',
    source: 'artifact',
    defaultZone: 'road_yard',
    defaultPos: { x: 56, y: 88 },
    footprint: { rx: 6.8, ry: 5.0 },
    baseSize: 'landmark',
    widthPct: 9.2,
  },
  artifact_wooden_windmill: {
    id: 'artifact_wooden_windmill',
    name: 'Ahşap Değirmen',
    source: 'artifact',
    defaultZone: 'garden_meadow',
    defaultPos: { x: 88, y: 55 },
    footprint: { rx: 6.2, ry: 5.6 },
    baseSize: 'landmark',
    widthPct: 8.2,
  },
  artifact_flower_wheelbarrow: {
    id: 'artifact_flower_wheelbarrow',
    name: 'Çiçekli Bahçıvan El Arabası',
    source: 'artifact',
    defaultZone: 'courtyard',
    defaultPos: { x: 11, y: 77 },
    footprint: { rx: 4.5, ry: 4.0 },
    baseSize: 'prop',
    widthPct: 6.2,
  },
  artifact_hay_wagon: {
    id: 'artifact_hay_wagon',
    name: 'Saman Yüklü Hasat Arabası',
    source: 'artifact',
    defaultZone: 'road_yard',
    defaultPos: { x: 43, y: 74 },
    footprint: { rx: 6.8, ry: 5.0 },
    baseSize: 'landmark',
    widthPct: 9.2,
  },
  artifact_courtyard_gazebo: {
    id: 'artifact_courtyard_gazebo',
    name: 'Avlu Çardağı ve Şenlik Işıkları',
    source: 'artifact',
    defaultZone: 'garden_meadow',
    defaultPos: { x: 71, y: 69 },
    footprint: { rx: 6.8, ry: 5.2 },
    baseSize: 'landmark',
    widthPct: 9.5,
  },
  artifact_watermill_cottage: {
    id: 'artifact_watermill_cottage',
    name: 'Su Değirmeni Kulübesi',
    source: 'artifact',
    defaultZone: 'garden_meadow',
    defaultPos: { x: 88, y: 72 },
    footprint: { rx: 6.8, ry: 5.2 },
    baseSize: 'landmark',
    widthPct: 9.4,
  },
  artifact_turquoise_pickup: {
    id: 'artifact_turquoise_pickup',
    name: 'Antika Turkuaz Çiftlik Kamyoneti',
    source: 'artifact',
    defaultZone: 'road_yard',
    defaultPos: { x: 72, y: 90 },
    footprint: { rx: 6.8, ry: 5.0 },
    baseSize: 'landmark',
    widthPct: 9.4,
  },
  artifact_flower_greenhouse: {
    id: 'artifact_flower_greenhouse',
    name: 'Camlı Çiçek Serası',
    source: 'artifact',
    defaultZone: 'courtyard',
    defaultPos: { x: 13, y: 58 },
    footprint: { rx: 6.6, ry: 5.2 },
    baseSize: 'landmark',
    widthPct: 9.4,
  },
  artifact_rooster_pumpkin_statue: {
    id: 'artifact_rooster_pumpkin_statue',
    name: 'Altın Horoz ve Bostan Heykeli Seti',
    source: 'artifact',
    defaultZone: 'courtyard',
    defaultPos: { x: 35, y: 57 },
    footprint: { rx: 4.5, ry: 4.0 },
    baseSize: 'prop',
    widthPct: 6.4,
  },
  artifact_wooden_bridge_well: {
    id: 'artifact_wooden_bridge_well',
    name: 'Ahşap Dere Köprüsü ve Taş Kuyu',
    source: 'artifact',
    defaultZone: 'garden_meadow',
    defaultPos: { x: 88, y: 88 },
    footprint: { rx: 6.8, ry: 5.0 },
    baseSize: 'landmark',
    widthPct: 9.4,
  },
  decor_flowers: {
    id: 'decor_flowers',
    name: 'Çiçekli Çit Süsü',
    source: 'cosmetic',
    defaultZone: 'courtyard',
    defaultPos: { x: 29, y: 86 },
    footprint: { rx: 4.4, ry: 3.8 },
    baseSize: 'prop',
    widthPct: 6.0,
  },
  decor_windmill: {
    id: 'decor_windmill',
    name: 'Rüzgar Gülü',
    source: 'cosmetic',
    defaultZone: 'garden_meadow',
    defaultPos: { x: 73, y: 50 },
    footprint: { rx: 4.2, ry: 3.8 },
    baseSize: 'prop',
    widthPct: 5.8,
  },
  decor_lantern: {
    id: 'decor_lantern',
    name: 'Taş Fener Süsü',
    source: 'cosmetic',
    defaultZone: 'road_yard',
    defaultPos: { x: 48, y: 51 },
    footprint: { rx: 4.0, ry: 3.8 },
    baseSize: 'prop',
    widthPct: 5.4,
  },
};

export const PLACEABLE_SCENE_ITEM_IDS = Object.keys(
  PLACEABLE_SCENE_ITEMS,
) as PlaceableSceneItemId[];

export const VALID_PLACEABLE_SCENE_ITEM_SET = new Set<PlaceableSceneItemId>(
  PLACEABLE_SCENE_ITEM_IDS,
);

export const THEME_SCENE_PROFILES: Record<FarmEstateThemeId, ThemeSceneLayoutProfile> = {
  classic: {
    estateId: 'classic',
    label: 'Klasik Çiftlik',
    signAnchor: { leftPct: 2.2, bottomPct: 2.6 },
    slots: {
      artifact_flower_greenhouse: { x: 13, y: 58, scale: 0.94, zoneId: 'courtyard' },
      artifact_rooster_pumpkin_statue: { x: 35, y: 57, scale: 0.92, zoneId: 'courtyard' },
      decor_lantern: { x: 48, y: 51, scale: 0.9, zoneId: 'road_yard' },
      decor_windmill: { x: 73, y: 50, scale: 0.9, zoneId: 'garden_meadow' },
      artifact_wooden_windmill: { x: 88, y: 55, scale: 0.94, zoneId: 'garden_meadow' },
      artifact_stone_fountain: { x: 26, y: 69, scale: 0.98, zoneId: 'courtyard' },
      artifact_courtyard_gazebo: { x: 71, y: 69, scale: 0.98, zoneId: 'garden_meadow' },
      artifact_watermill_cottage: { x: 88, y: 72, scale: 0.98, zoneId: 'garden_meadow' },
      artifact_flower_wheelbarrow: { x: 11, y: 77, scale: 0.96, zoneId: 'courtyard' },
      artifact_hay_wagon: { x: 43, y: 74, scale: 0.98, zoneId: 'road_yard' },
      decor_flowers: { x: 29, y: 86, scale: 0.98, zoneId: 'courtyard' },
      artifact_red_tractor: { x: 56, y: 88, scale: 1.04, zoneId: 'road_yard' },
      artifact_turquoise_pickup: { x: 72, y: 90, scale: 1.04, zoneId: 'road_yard' },
      artifact_wooden_bridge_well: { x: 88, y: 88, scale: 1.02, zoneId: 'garden_meadow' },
    },
    animalAnchors: [
      { x: 56, y: 61, scale: 0.96, facing: 'left' },
      { x: 63, y: 56, scale: 0.92, facing: 'right' },
      { x: 36, y: 63, scale: 0.94, facing: 'right' },
      { x: 61, y: 72, scale: 0.98, facing: 'left' },
      { x: 75, y: 57, scale: 0.92, facing: 'left' },
      { x: 54, y: 73, scale: 0.98, facing: 'left' },
      { x: 80, y: 61, scale: 0.92, facing: 'left' },
      { x: 68, y: 61, scale: 0.94, facing: 'left' },
      { x: 52, y: 56, scale: 0.92, facing: 'right' },
      { x: 77, y: 66, scale: 0.94, facing: 'left' },
      { x: 65, y: 77, scale: 1.0, facing: 'right' },
      { x: 58, y: 77, scale: 1.0, facing: 'right' },
    ],
  },

  artifact_bereket_manor: {
    estateId: 'artifact_bereket_manor',
    label: 'Bereket Konağı',
    signAnchor: { leftPct: 2.2, bottomPct: 2.6 },
    slots: {
      artifact_stone_fountain: { x: 43, y: 59, scale: 0.92, zoneId: 'road_yard' },
      decor_lantern: { x: 57, y: 55, scale: 0.88, zoneId: 'road_yard' },
      artifact_wooden_windmill: { x: 91, y: 56, scale: 0.9, zoneId: 'garden_meadow' },
      decor_windmill: { x: 62, y: 68, scale: 0.9, zoneId: 'garden_meadow' },
      artifact_rooster_pumpkin_statue: { x: 34, y: 71, scale: 0.92, zoneId: 'courtyard' },
      artifact_flower_greenhouse: { x: 13, y: 76, scale: 0.96, zoneId: 'courtyard' },
      artifact_watermill_cottage: { x: 88, y: 73, scale: 0.96, zoneId: 'garden_meadow' },
      artifact_hay_wagon: { x: 52, y: 77, scale: 0.96, zoneId: 'road_yard' },
      artifact_courtyard_gazebo: { x: 72, y: 76, scale: 0.98, zoneId: 'garden_meadow' },
      artifact_flower_wheelbarrow: { x: 26, y: 88, scale: 0.98, zoneId: 'courtyard' },
      artifact_red_tractor: { x: 43, y: 91, scale: 1.04, zoneId: 'road_yard' },
      artifact_turquoise_pickup: { x: 59, y: 91, scale: 1.04, zoneId: 'road_yard' },
      decor_flowers: { x: 75, y: 91, scale: 0.98, zoneId: 'garden_meadow' },
      artifact_wooden_bridge_well: { x: 90, y: 89, scale: 1.02, zoneId: 'garden_meadow' },
    },
    animalAnchors: [
      { x: 72, y: 61, scale: 0.94, facing: 'left' },
      { x: 43, y: 68, scale: 0.95, facing: 'right' },
      { x: 79, y: 64, scale: 0.96, facing: 'left' },
      { x: 24, y: 69, scale: 0.94, facing: 'right' },
      { x: 78, y: 56, scale: 0.9, facing: 'left' },
      { x: 87, y: 60, scale: 0.92, facing: 'left' },
      { x: 31, y: 78, scale: 0.98, facing: 'right' },
      { x: 23, y: 77, scale: 0.98, facing: 'right' },
      { x: 39, y: 78, scale: 0.98, facing: 'right' },
      { x: 54, y: 62, scale: 0.94, facing: 'right' },
      { x: 85, y: 67, scale: 0.94, facing: 'left' },
      { x: 55, y: 69, scale: 0.94, facing: 'right' },
    ],
  },

  artifact_vineyard_manor: {
    estateId: 'artifact_vineyard_manor',
    label: 'Bağ ve Zeytinlik Taş Konağı',
    signAnchor: { leftPct: 2.2, bottomPct: 2.6 },
    slots: {
      decor_lantern: { x: 36, y: 50, scale: 0.88, zoneId: 'road_yard' },
      artifact_rooster_pumpkin_statue: { x: 61, y: 51, scale: 0.92, zoneId: 'road_yard' },
      artifact_wooden_windmill: { x: 88, y: 54, scale: 0.94, zoneId: 'garden_meadow' },
      decor_windmill: { x: 74, y: 55, scale: 0.9, zoneId: 'garden_meadow' },
      artifact_flower_greenhouse: { x: 13, y: 58, scale: 0.94, zoneId: 'courtyard' },
      artifact_stone_fountain: { x: 49, y: 59, scale: 0.98, zoneId: 'road_yard' },
      artifact_flower_wheelbarrow: { x: 14, y: 72, scale: 0.96, zoneId: 'courtyard' },
      artifact_hay_wagon: { x: 35, y: 73, scale: 0.98, zoneId: 'courtyard' },
      artifact_courtyard_gazebo: { x: 72, y: 71, scale: 0.98, zoneId: 'garden_meadow' },
      artifact_watermill_cottage: { x: 89, y: 73, scale: 0.98, zoneId: 'garden_meadow' },
      artifact_red_tractor: { x: 27, y: 89, scale: 1.04, zoneId: 'courtyard' },
      decor_flowers: { x: 43, y: 90, scale: 0.98, zoneId: 'road_yard' },
      artifact_turquoise_pickup: { x: 59, y: 89, scale: 1.04, zoneId: 'road_yard' },
      artifact_wooden_bridge_well: { x: 83, y: 89, scale: 1.04, zoneId: 'garden_meadow' },
    },
    animalAnchors: [
      { x: 60, y: 57, scale: 0.92, facing: 'left' },
      { x: 33, y: 57, scale: 0.92, facing: 'right' },
      { x: 56, y: 70, scale: 0.98, facing: 'left' },
      { x: 25, y: 68, scale: 0.96, facing: 'right' },
      { x: 67, y: 59, scale: 0.92, facing: 'left' },
      { x: 39, y: 68, scale: 0.96, facing: 'right' },
      { x: 64, y: 74, scale: 1.0, facing: 'left' },
      { x: 22, y: 58, scale: 0.9, facing: 'right' },
      { x: 40, y: 77, scale: 1.0, facing: 'right' },
      { x: 78, y: 64, scale: 0.94, facing: 'left' },
      { x: 28, y: 76, scale: 0.98, facing: 'right' },
      { x: 56, y: 77, scale: 1.0, facing: 'left' },
    ],
  },

  artifact_golden_wheat_palace: {
    estateId: 'artifact_golden_wheat_palace',
    label: 'Altın Başak Büyük Çiftlik Sarayı',
    signAnchor: { leftPct: 2.2, bottomPct: 2.6 },
    slots: {
      decor_lantern: { x: 45, y: 51, scale: 0.88, zoneId: 'road_yard' },
      artifact_rooster_pumpkin_statue: { x: 64, y: 51, scale: 0.92, zoneId: 'road_yard' },
      artifact_wooden_windmill: { x: 10, y: 56, scale: 0.92, zoneId: 'courtyard' },
      decor_windmill: { x: 25, y: 58, scale: 0.9, zoneId: 'courtyard' },
      artifact_watermill_cottage: { x: 76, y: 56, scale: 0.95, zoneId: 'garden_meadow' },
      artifact_stone_fountain: { x: 50, y: 63, scale: 1.0, zoneId: 'road_yard' },
      artifact_flower_greenhouse: { x: 89, y: 66, scale: 0.96, zoneId: 'garden_meadow' },
      artifact_flower_wheelbarrow: { x: 13, y: 73, scale: 0.96, zoneId: 'courtyard' },
      artifact_courtyard_gazebo: { x: 31, y: 74, scale: 0.98, zoneId: 'courtyard' },
      artifact_hay_wagon: { x: 72, y: 74, scale: 0.98, zoneId: 'garden_meadow' },
      artifact_red_tractor: { x: 27, y: 89, scale: 1.04, zoneId: 'courtyard' },
      decor_flowers: { x: 44, y: 90, scale: 0.98, zoneId: 'road_yard' },
      artifact_turquoise_pickup: { x: 61, y: 89, scale: 1.04, zoneId: 'road_yard' },
      artifact_wooden_bridge_well: { x: 85, y: 89, scale: 1.04, zoneId: 'garden_meadow' },
    },
    animalAnchors: [
      { x: 61, y: 59, scale: 0.94, facing: 'left' },
      { x: 38, y: 59, scale: 0.94, facing: 'right' },
      { x: 41, y: 71, scale: 0.98, facing: 'right' },
      { x: 60, y: 71, scale: 0.98, facing: 'left' },
      { x: 22, y: 66, scale: 0.94, facing: 'right' },
      { x: 77, y: 67, scale: 0.94, facing: 'left' },
      { x: 69, y: 57, scale: 0.9, facing: 'left' },
      { x: 31, y: 55, scale: 0.9, facing: 'right' },
      { x: 41, y: 77, scale: 1.0, facing: 'right' },
      { x: 60, y: 77, scale: 1.0, facing: 'left' },
      { x: 21, y: 75, scale: 0.96, facing: 'right' },
      { x: 79, y: 76, scale: 0.96, facing: 'left' },
    ],
  },
};

export function isPlaceableSceneItemId(id: string | null | undefined): id is PlaceableSceneItemId {
  return typeof id === 'string' && VALID_PLACEABLE_SCENE_ITEM_SET.has(id as PlaceableSceneItemId);
}

export function resolveFarmEstateThemeId(
  estateArtifactId: string | null | undefined,
): FarmEstateThemeId {
  if (
    estateArtifactId === 'artifact_bereket_manor' ||
    estateArtifactId === 'artifact_vineyard_manor' ||
    estateArtifactId === 'artifact_golden_wheat_palace'
  ) {
    return estateArtifactId;
  }
  return 'classic';
}

export function getThemeSceneProfile(
  estateArtifactId: string | null | undefined,
): ThemeSceneLayoutProfile {
  return THEME_SCENE_PROFILES[resolveFarmEstateThemeId(estateArtifactId)];
}

export function getFixedSlotForItem(
  estateArtifactId: string | null | undefined,
  itemId: PlaceableSceneItemId,
): FixedSceneSlot {
  const profile = getThemeSceneProfile(estateArtifactId);
  return profile.slots[itemId];
}

export function isInsideThemePasture(
  estateArtifactId: string | null | undefined,
  pos: ScenePosition,
): boolean {
  if (pos.y < 54 || pos.y > 78.5) {
    return false;
  }
  const themeId = resolveFarmEstateThemeId(estateArtifactId);
  switch (themeId) {
    case 'classic': {
      const rightFenceMaxY = 78.5 - Math.max(0, pos.x - 69) * 1.05;
      return pos.x >= 34 && pos.x <= 82 && pos.y <= rightFenceMaxY;
    }
    case 'artifact_bereket_manor': {
      const inEastPasture = pos.x >= 70 && pos.x <= 88 && pos.y >= 55 && pos.y <= 68;
      const inWestMeadow = pos.x >= 22 && pos.x <= 46 && pos.y >= 67 && pos.y <= 78.5;
      const inCenterLawn = pos.x >= 52 && pos.x <= 58 && pos.y >= 61 && pos.y <= 69.5;
      return inEastPasture || inWestMeadow || inCenterLawn;
    }
    case 'artifact_vineyard_manor': {
      if (pos.x < 21 || pos.x > 80 || pos.y < 56 || pos.y > 78) return false;
      if (pos.x < 26 && pos.y > 70) return false;
      if (pos.x > 75 && pos.y > 67) return false;
      return true;
    }
    case 'artifact_golden_wheat_palace': {
      if (pos.x < 20 || pos.x > 81 || pos.y < 54.5 || pos.y > 78) return false;
      if (pos.x < 19 && pos.y > 67) return false;
      if (pos.x > 80 && pos.y > 67) return false;
      return true;
    }
  }
}

export function checkSlotsOverlap(
  a: { itemId: PlaceableSceneItemId; position: ScenePosition },
  b: { itemId: PlaceableSceneItemId; position: ScenePosition },
): boolean {
  if (a.itemId === b.itemId) {
    return false;
  }
  const metaA = PLACEABLE_SCENE_ITEMS[a.itemId];
  const metaB = PLACEABLE_SCENE_ITEMS[b.itemId];
  if (!metaA || !metaB) {
    return false;
  }
  const rx = metaA.footprint.rx + metaB.footprint.rx;
  const ry = metaA.footprint.ry + metaB.footprint.ry;
  const dx = a.position.x - b.position.x;
  const dy = a.position.y - b.position.y;
  return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) < 1;
}

export function sanitizeSceneLayout(_raw: unknown): FarmSceneLayoutState {
  // Sabit tema yerleşimine geçildiği için eski serbest koordinatlar artık sahneye uygulanmaz.
  return { positions: {} };
}

export function getActivePlaceableItemIds(
  state: FarmGameState,
  collectionOverride?: Partial<AdCollectionState> | null,
): PlaceableSceneItemId[] {
  const effectiveCollection = collectionOverride ?? state.adRewards?.collection;
  const landmarkIds = getEquippedLandmarkIds(effectiveCollection);
  const cosmeticIds = getEquippedDecorationIds(state.farmer);
  const active: PlaceableSceneItemId[] = [];
  const seen = new Set<PlaceableSceneItemId>();

  for (const id of [...landmarkIds, ...cosmeticIds]) {
    if (isPlaceableSceneItemId(id) && !seen.has(id)) {
      seen.add(id);
      active.push(id);
    }
  }
  return active;
}

export function getPlacedSceneItems(
  state: FarmGameState,
  collectionOverride?: Partial<AdCollectionState> | null,
): PlacedSceneItem[] {
  const effectiveCollection = collectionOverride ?? state.adRewards?.collection;
  const activeIds = getActivePlaceableItemIds(state, effectiveCollection);
  const profile = getThemeSceneProfile(effectiveCollection?.equippedEstateId);

  return activeIds
    .map((itemId) => {
      const meta = PLACEABLE_SCENE_ITEMS[itemId];
      const slot = profile.slots[itemId];
      return {
        itemId,
        meta,
        position: { x: slot.x, y: slot.y },
        zoneId: slot.zoneId,
        zIndex: 20 + Math.round(slot.y),
        scale: slot.scale,
        widthPct: meta.widthPct,
      };
    })
    .sort((a, b) => a.position.y - b.position.y);
}

export function getUnlockedPlaceableItemIds(
  state: FarmGameState,
  collectionOverride?: Partial<AdCollectionState> | null,
): PlaceableSceneItemId[] {
  const effectiveCollection = collectionOverride ?? state.adRewards?.collection;
  const unlockedArtifacts = new Set(effectiveCollection?.unlockedIds ?? []);
  const unlockedCosmetics = new Set(state.farmer?.unlockedCosmeticIds ?? []);

  return PLACEABLE_SCENE_ITEM_IDS.filter((itemId) => {
    const meta = PLACEABLE_SCENE_ITEMS[itemId];
    return meta.source === 'artifact'
      ? unlockedArtifacts.has(itemId as AdArtifactId)
      : unlockedCosmetics.has(itemId);
  });
}
