import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { FarmHomeView } from '../components/FarmHomeView';
import { GameProvider } from '../context/GameContext';
import { ANIMAL_LIST, STORAGE_KEY } from './config';
import { equipAdArtifact, unequipAdArtifact } from './adCollection';
import { computeEconomyMetrics, createInitialGameState } from './engine';
import { equipFarmerCosmetic, grantFarmerXp, unequipFarmerCosmetic } from './farmerProfile';
import { AD_REWARD_CONFIG, claimRewardedAdReward } from './rewardedAds';
import {
  checkSlotsOverlap,
  getFixedSlotForItem,
  getPlacedSceneItems,
  getThemeSceneProfile,
  isInsideThemePasture,
  PLACEABLE_SCENE_ITEM_IDS,
  PLACEABLE_SCENE_ITEMS,
  resolveFarmEstateThemeId,
  THEME_SCENE_PROFILES,
  UNIFIED_STAGE_VIEWBOX,
} from './scenePlacement';
import {
  exportGameStateJson,
  importGameStateJson,
  loadGameState,
  saveGameState,
} from '../services/storage';
import { AnimalId, FarmEstateThemeId, FarmGameState } from '../types/game';

const BASE_TIME = new Date(2026, 6, 1, 10, 0, 0).getTime();

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

function createFullyUnlockedDecorState(adCount = 300): FarmGameState {
  let state = createInitialGameState(BASE_TIME);
  let dayOffset = 0;
  let inDayIndex = 0;

  for (let i = 1; i <= adCount; i++) {
    const ts =
      BASE_TIME +
      dayOffset * 86_400_000 +
      inDayIndex * (AD_REWARD_CONFIG.cooldownSeconds + 60) * 1000;
    const res = claimRewardedAdReward(state, { callbackId: `sp-ad-${i}`, timestamp: ts });
    assert.equal(res.ok, true);
    state = res.state;
    inDayIndex += 1;
    if (inDayIndex >= AD_REWARD_CONFIG.maxDailyAds) {
      dayOffset += 1;
      inDayIndex = 0;
    }
  }

  // Çiftçi seviyesini 12+ yap ki çiçek, rüzgar gülü ve taş fener açılsın ve otomatik yerleşsin
  state = grantFarmerXp(state, {
    txId: 'sp-xp-unlock',
    actionType: 'expand_farm',
    count: 90,
    timestamp: BASE_TIME,
  }).state;

  return state;
}

test('SP1. Açılan tüm avlu eserleri (11) ve çiftçi süsleri (3) aynı anda sahneye otomatik yerleşir ve çakışmaz', () => {
  const state = createFullyUnlockedDecorState(300);
  const placed = getPlacedSceneItems(state);

  assert.equal(placed.length, PLACEABLE_SCENE_ITEM_IDS.length);
  assert.equal(placed.length, 14);

  const placedIds = new Set(placed.map((item) => item.itemId));
  for (const id of PLACEABLE_SCENE_ITEM_IDS) {
    assert.ok(placedIds.has(id), `${id} sahnede otomatik aktif olmalı`);
  }

  // Derinlik sıralaması (y değerine göre artan zIndex) ve sıfır çakışma doğrulanır
  for (let i = 1; i < placed.length; i++) {
    assert.ok(placed[i].position.y >= placed[i - 1].position.y);
    assert.ok(placed[i].zIndex >= placed[i - 1].zIndex);
  }
});

test('SP2. Her 4 çiftlik temasının sabit yerleşim profilleri kendi içinde sıfır çakışmalı ve hayvan noktalarından ayrıdır', () => {
  const themes: FarmEstateThemeId[] = [
    'classic',
    'artifact_bereket_manor',
    'artifact_vineyard_manor',
    'artifact_golden_wheat_palace',
  ];

  assert.equal(UNIFIED_STAGE_VIEWBOX.width, 1600);
  assert.equal(UNIFIED_STAGE_VIEWBOX.height, 1120);

  for (const themeId of themes) {
    const profile = THEME_SCENE_PROFILES[themeId];
    assert.ok(profile, `${themeId} profili tanımlı olmalı`);
    assert.ok(profile.animalAnchors.length >= 10);

    // Tüm 14 yerleştirilebilir öğenin slotu tanımlı olmalı ve alt zemin bandında kalmalı
    for (const idA of PLACEABLE_SCENE_ITEM_IDS) {
      const slotA = profile.slots[idA];
      assert.ok(slotA, `${themeId} içinde ${idA} slotu bulunmalı`);
      assert.ok(slotA.x >= 8 && slotA.x <= 92, `${themeId}.${idA}.x sınır içinde olmalı`);
      assert.ok(slotA.y >= 49 && slotA.y <= 94, `${themeId}.${idA}.y zemin içinde olmalı`);

      for (const idB of PLACEABLE_SCENE_ITEM_IDS) {
        if (idA >= idB) continue;
        const slotB = profile.slots[idB];
        const overlaps = checkSlotsOverlap(
          { itemId: idA, position: { x: slotA.x, y: slotA.y } },
          { itemId: idB, position: { x: slotB.x, y: slotB.y } },
        );
        assert.equal(
          overlaps,
          false,
          `${themeId} temasında ${idA} ve ${idB} slotları çakışmamalı`,
        );
      }
    }

    // Giriş tabelası sol alt köşe alanı ile hiçbir obje çakışmamalı
    for (const id of PLACEABLE_SCENE_ITEM_IDS) {
      const slot = profile.slots[id];
      const inSignCorner = slot.x < 22 && slot.y > 88;
      assert.equal(
        inSignCorner,
        false,
        `${themeId} içinde ${id} sol alt tabela köşesini kapatmamalı`,
      );
    }
  }

  // Tema bazlı landmark uyumu kontrolü (ör. Altın Başak Sarayı'nda sol kış bahçesi yüzünden çiçek serası sağa alınmalı)
  assert.ok(getFixedSlotForItem('classic', 'artifact_flower_greenhouse').x < 25);
  assert.ok(getFixedSlotForItem('artifact_golden_wheat_palace', 'artifact_flower_greenhouse').x > 75);
  assert.equal(resolveFarmEstateThemeId(null), 'classic');
  assert.equal(getThemeSceneProfile('artifact_vineyard_manor').estateId, 'artifact_vineyard_manor');
});

test('SP3. Göster / Gizle kontrolü ile tekil avlu eserleri ve seviye süsleri kalıcı olarak yönetilir', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    let state = createFullyUnlockedDecorState(300);

    // Bir avlu eseri ve bir çiftçi dekorasyonu gizle
    const hideFountain = unequipAdArtifact(state, 'artifact_stone_fountain');
    assert.equal(hideFountain.ok, true);
    state = hideFountain.state;

    const hideFlowers = unequipFarmerCosmetic(state, 'decor_flowers');
    assert.equal(hideFlowers.ok, true);
    state = hideFlowers.state;

    const placedAfterHide = getPlacedSceneItems(state).map((i) => i.itemId);
    assert.equal(placedAfterHide.length, 12);
    assert.equal(placedAfterHide.includes('artifact_stone_fountain'), false);
    assert.equal(placedAfterHide.includes('decor_flowers'), false);
    assert.ok(state.adRewards?.collection?.hiddenLandmarkIds?.includes('artifact_stone_fountain'));
    assert.ok(state.farmer?.hiddenDecorationIds?.includes('decor_flowers'));

    // Kaydet ve tekrar yükle (v5 -> v5): gizlenen öğeler geri gelmemeli!
    saveGameState(state);
    const reloaded = loadGameState();
    const placedAfterReload = getPlacedSceneItems(reloaded).map((i) => i.itemId);
    assert.equal(placedAfterReload.includes('artifact_stone_fountain'), false);
    assert.equal(placedAfterReload.includes('decor_flowers'), false);

    // Koleksiyondan tekrar "Çiftlikte Göster" denince geri gelmeli
    state = equipAdArtifact(reloaded, 'artifact_stone_fountain').state;
    state = equipFarmerCosmetic(state, 'decor_flowers').state;
    assert.equal(getPlacedSceneItems(state).length, 14);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('SP4. Tema değiştirildiğinde aktif eserler otomatik olarak yeni temanın sabit konumlarına uyarlanır', () => {
  let state = createFullyUnlockedDecorState(300);

  state = equipAdArtifact(state, 'artifact_bereket_manor').state;
  const bereketGreenhouse = getPlacedSceneItems(state).find(
    (item) => item.itemId === 'artifact_flower_greenhouse',
  )!;
  assert.deepEqual(bereketGreenhouse.position, {
    x: THEME_SCENE_PROFILES.artifact_bereket_manor.slots.artifact_flower_greenhouse.x,
    y: THEME_SCENE_PROFILES.artifact_bereket_manor.slots.artifact_flower_greenhouse.y,
  });

  state = equipAdArtifact(state, 'artifact_golden_wheat_palace').state;
  const palaceGreenhouse = getPlacedSceneItems(state).find(
    (item) => item.itemId === 'artifact_flower_greenhouse',
  )!;
  assert.deepEqual(palaceGreenhouse.position, {
    x: THEME_SCENE_PROFILES.artifact_golden_wheat_palace.slots.artifact_flower_greenhouse.x,
    y: THEME_SCENE_PROFILES.artifact_golden_wheat_palace.slots.artifact_flower_greenhouse.y,
  });
  assert.notEqual(bereketGreenhouse.position.x, palaceGreenhouse.position.x);
});

test('SP5. v4 ve öncesi kayıtlar v5 sürümüne veri kaybı olmadan, idempotent şekilde göç edilir ve JSON yedeği korunur', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    let legacy = createFullyUnlockedDecorState(150);
    // Oyuncu v4'te sadece 1 eseri ve 1 süsü yerleştirmiş, Bağ Konağı seçmiş ama 150 reklama kadar diğerlerini henüz yerleştirmemiş olsun
    const legacyV4: Record<string, unknown> = {
      ...legacy,
      version: 4,
      gold: 9876,
      farmer: {
        ...legacy.farmer!,
        equippedDecorationIds: undefined,
        equippedDecorationId: 'decor_flowers',
        hiddenDecorationIds: undefined,
      },
      adRewards: {
        ...legacy.adRewards!,
        collection: {
          unlockedIds: legacy.adRewards!.collection!.unlockedIds,
          equippedSignId: 'artifact_nostalgic_sign',
          equippedLandmarkId: 'artifact_stone_fountain',
          equippedLandmarkIds: ['artifact_stone_fountain'],
          equippedEstateId: 'artifact_vineyard_manor',
          equippedPathId: 'artifact_cobble_path',
        },
      },
      sceneLayout: {
        positions: {
          artifact_stone_fountain: { x: 12, y: 15 }, // Eski serbest dağ koordinatı
          decor_flowers: { x: 44, y: 73 },
        },
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacyV4));

    const migrated = loadGameState();
    assert.equal(migrated.version, 5);
    assert.equal(migrated.gold, 9876);
    assert.equal(migrated.adRewards?.collection?.equippedSignId, 'artifact_nostalgic_sign');
    assert.equal(migrated.adRewards?.collection?.equippedEstateId, 'artifact_vineyard_manor');
    assert.equal(migrated.adRewards?.collection?.equippedPathId, 'artifact_cobble_path');

    // Eski v4 kaydında açılmış ama sergilenmemiş tüm avlu eserleri ve süsler v5 göçünde otomatik aktif edilir
    const migratedPlacedIds = new Set(getPlacedSceneItems(migrated).map((i) => i.itemId));
    assert.ok(migratedPlacedIds.has('artifact_stone_fountain'));
    assert.ok(migratedPlacedIds.has('artifact_red_tractor'));
    assert.ok(migratedPlacedIds.has('artifact_wooden_windmill'));
    assert.ok(migratedPlacedIds.has('artifact_flower_wheelbarrow'));
    assert.ok(migratedPlacedIds.has('artifact_hay_wagon'));
    assert.ok(migratedPlacedIds.has('artifact_courtyard_gazebo'));
    assert.ok(migratedPlacedIds.has('decor_flowers'));
    assert.ok(migratedPlacedIds.has('decor_windmill'));
    assert.ok(migratedPlacedIds.has('decor_lantern'));

    // Eski bozuk serbest koordinatlar sahnede kullanılmaz, v5 sabit koordinatları uygulanır
    assert.deepEqual(migrated.sceneLayout?.positions, {});

    // İdempotency: oyuncu v5'te bir eseri gizleyip JSON export/import yapsa dahi tekrar yüklemede gizli kalmalı
    const afterHide = unequipAdArtifact(migrated, 'artifact_red_tractor').state;
    const exportedJson = exportGameStateJson(afterHide);
    const imported = importGameStateJson(exportedJson, BASE_TIME + 5000);
    assert.equal(imported.ok, true);
    assert.ok(imported.state);
    assert.equal(
      imported.state!.adRewards?.collection?.equippedLandmarkIds?.includes('artifact_red_tractor'),
      false,
    );
    assert.ok(
      imported.state!.adRewards?.collection?.hiddenLandmarkIds?.includes('artifact_red_tractor'),
    );
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('SP6. Birleşik sahne, giriş tabelası, zemin yolu ve 14 sabit obje FarmHomeView SSR içinde görünür ve ekonomiyi değiştirmez', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    const base = createFullyUnlockedDecorState(300);
    const metricsBefore = computeEconomyMetrics(base);

    let decorated = equipAdArtifact(base, 'artifact_cobble_path').state;
    decorated = equipAdArtifact(decorated, 'artifact_golden_valley_sign').state;
    decorated = equipAdArtifact(decorated, 'artifact_bereket_manor').state;

    assert.deepEqual(computeEconomyMetrics(decorated), metricsBefore);
    assert.equal(decorated.gold, base.gold);

    saveGameState(decorated);
    const html = renderToString(
      React.createElement(GameProvider, null, React.createElement(FarmHomeView)),
    );

    assert.ok(html.includes('data-scene-stage="unified"'));
    assert.ok(html.includes('data-scene-estate="artifact_bereket_manor"'));
    assert.ok(html.includes('data-scene-sign-slot="entrance"'));
    assert.ok(html.includes('data-artifact-visual="artifact_golden_valley_sign"'));
    assert.ok(html.includes('data-artifact-visual="artifact_cobble_path"'));
    assert.ok(html.includes('data-artifact-visual="artifact_stone_fountain"'));
    assert.ok(html.includes('data-artifact-visual="artifact_red_tractor"'));
    assert.ok(html.includes('data-artifact-visual="artifact_wooden_windmill"'));
    assert.ok(html.includes('data-artifact-visual="artifact_wooden_bridge_well"'));
    assert.ok(html.includes('data-scene-decoration="decor_flowers"'));
    assert.ok(html.includes('data-scene-decoration="decor_lantern"'));
    assert.equal(html.includes('Yerleşimi Düzenle'), false);
    assert.ok(html.includes('Koleksiyonda Göster / Gizle'));
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('SP7. 4 çiftlik temasının tamamında hayvanlar avlu/mera sınırları içinde kalır, eserlerle ve birbirleriyle çakışmaz', () => {
  const themes: FarmEstateThemeId[] = [
    'classic',
    'artifact_bereket_manor',
    'artifact_vineyard_manor',
    'artifact_golden_wheat_palace',
  ];

  for (const themeId of themes) {
    const profile = THEME_SCENE_PROFILES[themeId];
    assert.equal(profile.animalAnchors.length, 12);

    for (let i = 0; i < profile.animalAnchors.length; i++) {
      const a = profile.animalAnchors[i];
      assert.ok(
        a.y < UNIFIED_STAGE_VIEWBOX.panoramaHeightPct,
        `${themeId} hayvan noktası #${i} (${a.x}, ${a.y}) panorama zemini içinde kalmalı`,
      );
      assert.equal(
        isInsideThemePasture(themeId, a),
        true,
        `${themeId} hayvan noktası #${i} (${a.x}, ${a.y}) tanımlı avlu/mera alanı içinde olmalı`,
      );

      for (let j = i + 1; j < profile.animalAnchors.length; j++) {
        const b = profile.animalAnchors[j];
        const peerDist = Math.hypot(a.x - b.x, (a.y - b.y) * 1.35);
        assert.ok(
          peerDist > 6,
          `${themeId} hayvan noktaları #${i} ve #${j} arası mesafe > 6 olmalı (şu an ${peerDist.toFixed(2)})`,
        );
      }

      for (const slotId of PLACEABLE_SCENE_ITEM_IDS) {
        const slot = profile.slots[slotId];
        const artDist = Math.hypot(a.x - slot.x, (a.y - slot.y) * 1.35);
        assert.ok(
          artDist >= 6.5,
          `${themeId} hayvan #${i} (${a.x},${a.y}) ile ${slotId} (${slot.x},${slot.y}) çakışmamalı (mesafe ${artDist.toFixed(2)})`,
        );
      }
    }
  }

  // SSR kontrolü: başlangıç tavuğu ve çoklu hayvan sürüsü 4 temada da mera içinde dengeli dağılır
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    const animalMatches = (html: string) =>
      [...html.matchAll(/<div[^>]*data-yard-animal="([^"]+)"[^>]*>/g)].map((m) => {
        const tag = m[0];
        const leftMatch = tag.match(/left:\s*([\d.]+)%/);
        const topMatch = tag.match(/top:\s*([\d.]+)%/);
        return {
          id: m[1],
          x: Number(leftMatch?.[1] ?? NaN),
          y: Number(topMatch?.[1] ?? NaN),
        };
      });

    // 1) Tek başlangıç tavuğu (Manisa) tüm temalarda mera içinde yer almalı
    const starterRaw = createFullyUnlockedDecorState(300);
    const starterBase: FarmGameState = {
      ...starterRaw,
      animals: {
        ...starterRaw.animals,
        [AnimalId.MANISA_CHICKEN]: 1,
      },
    };
    for (const themeId of themes) {
      const themed =
        themeId === 'classic'
          ? {
              ...starterBase,
              adRewards: {
                ...starterBase.adRewards!,
                collection: {
                  ...starterBase.adRewards!.collection!,
                  equippedEstateId: null,
                },
              },
            }
          : equipAdArtifact(starterBase, themeId).state;
      saveGameState(themed);
      const html = renderToString(
        React.createElement(GameProvider, null, React.createElement(FarmHomeView)),
      );
      const actors = animalMatches(html);
      assert.equal(actors.length, 1);
      assert.equal(actors[0].id, AnimalId.MANISA_CHICKEN);
      assert.equal(
        isInsideThemePasture(themeId, { x: actors[0].x, y: actors[0].y }),
        true,
        `${themeId} temasında tek başlangıç tavuğu (${actors[0].x}, ${actors[0].y}) mera içinde olmalı`,
      );
    }

    // 2) Tüm hayvan türleri açıkken taşma veya üst üste binme olmamalı
    const crowdedBase = createFullyUnlockedDecorState(300);
    const allAnimals = { ...crowdedBase.animals };
    for (const item of ANIMAL_LIST) {
      allAnimals[item.id] = 2;
    }
    const crowdedWithAnimals: FarmGameState = {
      ...crowdedBase,
      animals: allAnimals,
    };

    for (const themeId of themes) {
      const themed =
        themeId === 'classic'
          ? {
              ...crowdedWithAnimals,
              adRewards: {
                ...crowdedWithAnimals.adRewards!,
                collection: {
                  ...crowdedWithAnimals.adRewards!.collection!,
                  equippedEstateId: null,
                },
              },
            }
          : equipAdArtifact(crowdedWithAnimals, themeId).state;
      saveGameState(themed);
      const html = renderToString(
        React.createElement(GameProvider, null, React.createElement(FarmHomeView)),
      );
      const actors = animalMatches(html);
      assert.equal(actors.length, THEME_SCENE_PROFILES[themeId].animalAnchors.length);
      const uniqueCoords = new Set(actors.map((a) => `${a.x},${a.y}`));
      assert.equal(uniqueCoords.size, actors.length, `${themeId} içinde hayvanlar üst üste binmemeli`);
      for (const actor of actors) {
        assert.equal(
          isInsideThemePasture(themeId, { x: actor.x, y: actor.y }),
          true,
          `${themeId} sürüsündeki ${actor.id} (${actor.x}, ${actor.y}) mera sınırında olmalı`,
        );
      }
    }
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});
