import React, { Suspense, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Flag,
  Heart,
  HeartHandshake,
  History,
  Package,
  Play,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  ANIMAL_LIST,
  FARM_ASSETS,
  GAME_BRAND,
  HOUSING_CATALOG,
  PRODUCT_CATALOG,
  STARTER_CONFIG,
} from '../economy/config';
import { formatDuration } from '../economy/engine';
import { getStarterTierDurationSeconds } from '../economy/starter';
import { getThemeSceneProfile, resolveFarmEstateThemeId } from '../economy/scenePlacement';
import { FarmEstateThemeId, HousingType, TabId, TransactionType } from '../types/game';
import { AnimalVisual } from './AnimalVisual';
import {
  AdArtifactThumbnail,
  GoldenValleySignPlaque,
  LandmarkArtifactSvg,
  NostalgicFarmSignPlaque,
  YardPathLayer,
} from './FarmArtifactVisuals';
import { FarmSignPlaque, SceneDecorationSvg } from './FarmerVisuals';
import { GameImage } from './GameImage';
import { CoinMedallion, GameNavEmblem, HOUSING_THEME, WarmWindowLights } from './farmTheme';

const DevArtifactHomeBannerLazy =
  typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV
    ? React.lazy(() =>
        import('./DevArtifactTester').then((mod) => ({ default: mod.DevArtifactHomeBanner })),
      )
    : null;

const THEME_APRON_STYLE: Record<
  FarmEstateThemeId,
  {
    dayGradient: string;
    nightGradient: string;
    ridgeBack: string;
    ridgeFront: string;
    ridgeNightBack: string;
    ridgeNightFront: string;
  }
> = {
  classic: {
    dayGradient: 'linear-gradient(to bottom, transparent 0%, rgba(86, 138, 63, 0.92) 32%, #477835 100%)',
    nightGradient: 'linear-gradient(to bottom, transparent 0%, rgba(22, 36, 36, 0.94) 32%, #111D22 100%)',
    ridgeBack: '#609648',
    ridgeFront: '#4B7D38',
    ridgeNightBack: '#1B2D31',
    ridgeNightFront: '#132127',
  },
  artifact_bereket_manor: {
    dayGradient: 'linear-gradient(to bottom, transparent 0%, rgba(92, 140, 65, 0.92) 32%, #4A7936 100%)',
    nightGradient: 'linear-gradient(to bottom, transparent 0%, rgba(23, 37, 38, 0.94) 32%, #121E24 100%)',
    ridgeBack: '#679C4A',
    ridgeFront: '#51833A',
    ridgeNightBack: '#1C2E32',
    ridgeNightFront: '#142228',
  },
  artifact_vineyard_manor: {
    dayGradient: 'linear-gradient(to bottom, transparent 0%, rgba(114, 128, 72, 0.92) 32%, #596939 100%)',
    nightGradient: 'linear-gradient(to bottom, transparent 0%, rgba(25, 36, 39, 0.94) 32%, #131E24 100%)',
    ridgeBack: '#7E8D50',
    ridgeFront: '#61713D',
    ridgeNightBack: '#1E2C30',
    ridgeNightFront: '#142026',
  },
  artifact_golden_wheat_palace: {
    dayGradient: 'linear-gradient(to bottom, transparent 0%, rgba(102, 135, 70, 0.92) 32%, #4F7238 100%)',
    nightGradient: 'linear-gradient(to bottom, transparent 0%, rgba(24, 36, 42, 0.94) 32%, #111D26 100%)',
    ridgeBack: '#729450',
    ridgeFront: '#587A3E',
    ridgeNightBack: '#1D2C34',
    ridgeNightFront: '#132029',
  },
};

export const FarmHomeView: React.FC = () => {
  const {
    state,
    metrics,
    setActiveTab,
    navigateToHousing,
    playAnimalTapSound,
    claimableQuestCount,
    starterSteps,
    showStarterGuide,
    claimStarterReward,
    dismissStarter,
    equippedTitle,
    equippedSign,
    equippedDecorations,
    equippedAdSign,
    equippedAdLandmarks,
    equippedAdEstate,
    equippedAdPath,
    placedSceneItems,
    setFeedPreference,
    themeMode,
    farmMilestones,
    showFarmMilestones,
    claimFarmMilestone,
    careForAnimal,
    getAnimalCareStatus,
  } = useGame();

  const [ledgerOpen, setLedgerOpen] = useState(false);

  const estateThemeId = resolveFarmEstateThemeId(equippedAdEstate?.id);
  const themeProfile = useMemo(() => getThemeSceneProfile(estateThemeId), [estateThemeId]);
  const apronStyle = THEME_APRON_STYLE[estateThemeId];

  const estateSceneConfig = (() => {
    switch (equippedAdEstate?.id) {
      case 'artifact_bereket_manor':
        return {
          heroImageSrc: FARM_ASSETS.bereketManorPanorama,
          heroImageAlt: `${GAME_BRAND.name} · Bereket Konağı görünümü`,
          fallbackLabel: 'Bereket Konağı',
          chimneyClass: 'top-[22%] left-[58.5%]',
          windowVariant: 'estate' as const,
          hasPrestigeRing: true,
        };
      case 'artifact_vineyard_manor':
        return {
          heroImageSrc: FARM_ASSETS.vineyardManorPanorama,
          heroImageAlt: `${GAME_BRAND.name} · Bağ ve Zeytinlik Taş Konağı görünümü`,
          fallbackLabel: 'Bağ ve Zeytinlik Taş Konağı',
          chimneyClass: 'top-[17%] left-[25.5%]',
          windowVariant: 'vineyard' as const,
          hasPrestigeRing: true,
        };
      case 'artifact_golden_wheat_palace':
        return {
          heroImageSrc: FARM_ASSETS.goldenWheatPalacePanorama,
          heroImageAlt: `${GAME_BRAND.name} · Altın Başak Büyük Çiftlik Sarayı görünümü`,
          fallbackLabel: 'Altın Başak Büyük Çiftlik Sarayı',
          chimneyClass: 'top-[18.5%] left-[72.8%]',
          windowVariant: 'palace' as const,
          hasPrestigeRing: true,
        };
      default:
        return {
          heroImageSrc: FARM_ASSETS.heroPanorama,
          heroImageAlt: `${GAME_BRAND.name} genel görünümü`,
          fallbackLabel: GAME_BRAND.name,
          chimneyClass: 'top-[17%] left-[24.8%]',
          windowVariant: 'hero' as const,
          hasPrestigeRing: false,
        };
    }
  })();

  const activeArtifactsList = [
    equippedAdSign,
    equippedAdPath,
    ...equippedAdLandmarks,
    equippedAdEstate,
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));
  const ownedAnimals = ANIMAL_LIST.filter((a) => (state.animals[a.id] || 0) > 0);
  const hasBees = metrics.housingUsage[HousingType.APIARY].used > 0;

  // Position owned species naturally inside theme-calibrated meadow anchors without colliding with placed artifacts
  const yardAnimalActors = useMemo(() => {
    const anchors = themeProfile.animalAnchors;
    const visibleSpecies = ownedAnimals.slice(0, anchors.length);
    const usedAnchors: Array<{ x: number; y: number }> = [];
    const usedIndices = new Set<number>();

    return visibleSpecies.map((animal, idx) => {
      let chosenIdx = -1;
      let bestScore = -Infinity;
      let fallbackIdx = -1;
      let bestFallbackPeerDist = -Infinity;

      for (let i = 0; i < anchors.length; i++) {
        if (usedIndices.has(i)) continue;
        const candidate = anchors[i];
        let minArtifactDist = 999;
        for (const placed of placedSceneItems) {
          const d = Math.hypot(candidate.x - placed.position.x, (candidate.y - placed.position.y) * 1.35);
          if (d < minArtifactDist) minArtifactDist = d;
        }
        let minPeerDist = 999;
        for (const used of usedAnchors) {
          const d = Math.hypot(candidate.x - used.x, (candidate.y - used.y) * 1.35);
          if (d < minPeerDist) minPeerDist = d;
        }
        if (minPeerDist > bestFallbackPeerDist) {
          bestFallbackPeerDist = minPeerDist;
          fallbackIdx = i;
        }
        const score = Math.min(minArtifactDist, 24) + Math.min(minPeerDist, 18) * 1.4;
        if (minPeerDist > 6 && score > bestScore) {
          bestScore = score;
          chosenIdx = i;
        }
      }

      const resolvedIdx = chosenIdx !== -1 ? chosenIdx : fallbackIdx !== -1 ? fallbackIdx : idx % anchors.length;
      const chosen = anchors[resolvedIdx];
      usedIndices.add(resolvedIdx);
      usedAnchors.push({ x: chosen.x, y: chosen.y });

      const sizeMultiplier =
        animal.housingId === HousingType.BARN
          ? 1.14
          : animal.housingId === HousingType.FOLD
            ? 1.02
            : animal.housingId === HousingType.APIARY
              ? 0.82
              : 0.88;

      return {
        animal,
        x: chosen.x,
        y: chosen.y,
        scale: chosen.scale * sizeMultiplier,
        facing: chosen.facing,
        zIndex: 20 + Math.round(chosen.y),
        patrolDelay: `${(idx * 1.3).toFixed(1)}s`,
      };
    });
  }, [ownedAnimals, placedSceneItems, themeProfile]);

  const primaryHeroAction = (() => {
    if (metrics.totalAnimals === 0) {
      return { label: 'Hayvan Pazarına Git', tab: TabId.MARKET };
    }
    if (metrics.pauseReason === 'no_feed') {
      return { label: 'Yem Ambarına Git', tab: TabId.FEED };
    }
    if (metrics.pauseReason === 'warehouse_full') {
      return { label: 'Ambarı Boşalt / Sat', tab: TabId.WAREHOUSE };
    }
    if (metrics.warehouseUsed > 0) {
      return { label: `Üretim Ambarı (${metrics.warehouseUsed})`, tab: TabId.WAREHOUSE };
    }
    return { label: 'Kümes ve Ahırı Gör', tab: TabId.HOUSING };
  })();

  const formatTime = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  const feedFillPct =
    metrics.feedCapacity > 0
      ? Math.min(100, Math.round((metrics.usableFeedStock / metrics.feedCapacity) * 100))
      : 0;
  const warehouseFillPct =
    metrics.warehouseCapacity > 0
      ? Math.min(100, Math.round((metrics.warehouseUsed / metrics.warehouseCapacity) * 100))
      : 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {DevArtifactHomeBannerLazy && (
        <Suspense fallback={null}>
          <DevArtifactHomeBannerLazy />
        </Suspense>
      )}

      {/* Living 2.5D Unified Aspect-Locked Farmyard Panorama in Carved Wooden Showcase Frame */}
      <section
        className={`relative -mx-1 sm:mx-0 rounded-2xl sm:rounded-3xl overflow-hidden game-wood-frame p-1 sm:p-1.5 transition-colors duration-700 ${
          estateSceneConfig.hasPrestigeRing ? 'ring-1 ring-[#FDE68A]/50' : ''
        }`}
      >
        <div className="rounded-[14px] sm:rounded-[20px] overflow-hidden bg-[#1A291C]">
          <div
            data-scene-stage="unified"
            data-scene-estate={estateThemeId}
            className="relative w-full aspect-[16/11.2] overflow-hidden select-none"
          >
            {/* Upper 16:9 Panorama Layer: keeps buildings, windows, chimneys & clouds 100% aligned on every viewport */}
            <div className="absolute inset-x-0 top-0 w-full aspect-video overflow-hidden">
              <GameImage
                key={estateSceneConfig.heroImageSrc}
                src={estateSceneConfig.heroImageSrc}
                alt={estateSceneConfig.heroImageAlt}
                eager
                className="absolute inset-0 w-full h-full"
                imgClassName="object-fill"
                fallbackLabel={estateSceneConfig.fallbackLabel}
              />

              {/* Drifting Soft Daytime Clouds */}
              <div
                aria-hidden="true"
                data-night-fx="true"
                className={`pointer-events-none absolute inset-x-0 top-[4%] flex justify-between px-[6%] animate-farm-cloud transition-opacity duration-700 ease-in-out ${
                  themeMode === 'night' ? 'opacity-0' : 'opacity-65'
                }`}
              >
                <svg viewBox="0 0 120 44" className="w-[15%] sm:w-[13%] h-auto">
                  <path
                    d="M20 34 Q10 34 10 25 Q10 17 18 16 Q22 6 35 6 Q48 6 53 15 Q63 14 67 22 Q74 23 74 30 Q74 34 66 34 Z"
                    fill="#FFFFFF"
                    opacity="0.75"
                  />
                </svg>
                <svg viewBox="0 0 120 44" className="w-[13%] sm:w-[11%] h-auto hidden sm:block">
                  <path
                    d="M28 34 Q18 34 18 26 Q18 19 26 18 Q31 9 43 9 Q55 9 60 17 Q70 17 74 24 Q80 25 80 30 Q80 34 72 34 Z"
                    fill="#FFFDF5"
                    opacity="0.65"
                  />
                </svg>
              </div>

              {/* Warm Chimney Smoke positioned on Farmhouse / Manor / Palace Chimney */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute z-10 flex flex-col items-center gap-1 ${estateSceneConfig.chimneyClass}`}
              >
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-white/50 blur-[1px] animate-farm-chimney-smoke" />
                <span
                  className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white/40 blur-[1px] animate-farm-chimney-smoke"
                  style={{ animationDelay: '1.4s' }}
                />
              </div>

              {/* Courtyard Bee Particles when player owns bees */}
              {hasBees && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[26%] left-[17%] z-10 flex items-center gap-3"
                >
                  <span className="w-2 h-2 rounded-full bg-[#FBBF24] border border-[#78350F] animate-farm-bee-orbit shadow-xs" />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#FDE047] border border-[#78350F] animate-farm-bee-orbit"
                    style={{ animationDelay: '1.1s' }}
                  />
                </div>
              )}

              <WarmWindowLights
                active={themeMode === 'night'}
                variant={estateSceneConfig.windowVariant}
              />
            </div>

            {/* Extended Lower Foreground Courtyard Apron (below y=74% into y=100%, feathered smoothly into panorama) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[73%] bottom-0 z-[2]"
              style={{
                background:
                  themeMode === 'night' ? apronStyle.nightGradient : apronStyle.dayGradient,
              }}
            >
              <svg
                viewBox="0 0 1600 300"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full opacity-55"
              >
                <path
                  d="M0 110 Q340 78 780 105 T1600 95 L1600 300 L0 300 Z"
                  fill={themeMode === 'night' ? apronStyle.ridgeNightBack : apronStyle.ridgeBack}
                />
                <path
                  d="M0 185 Q460 155 960 185 T1600 175 L1600 300 L0 300 Z"
                  fill={themeMode === 'night' ? apronStyle.ridgeNightFront : apronStyle.ridgeFront}
                />
                {/* Subtle foreground grass tufts */}
                <path
                  d="M90 220 L94 206 M96 221 L101 208 M520 255 L524 242 M1120 245 L1124 231 M1480 232 L1485 219"
                  stroke={themeMode === 'night' ? '#334E4A' : '#8CC568'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.55"
                />
              </svg>
            </div>

            {/* Ground Path Layer aligned on full 1600x1120 stage underneath animals and fixed yard artifacts */}
            <YardPathLayer
              pathId={equippedAdPath?.id ?? null}
              estateId={estateThemeId}
              themeMode={themeMode}
            />

            {/* Day / Night Atmospheric Gradient Across Full Stage */}
            <div
              aria-hidden="true"
              data-night-fx="true"
              className={`pointer-events-none absolute inset-0 z-[6] bg-gradient-to-t from-[#132015]/32 via-transparent to-[#132015]/14 transition-opacity duration-700 ease-in-out ${
                themeMode === 'night' ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <div
              aria-hidden="true"
              data-night-fx="true"
              className={`pointer-events-none absolute inset-0 z-[6] bg-gradient-to-t from-[#0B1124]/58 via-[#121A34]/18 to-[#0B1124]/22 transition-opacity duration-700 ease-in-out ${
                themeMode === 'night' ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Corner Meadow Wildflowers & Grass Framing behind front-row artifacts */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 50"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[4.5%] w-full z-[12] opacity-85"
            >
              <g className="animate-farm-flower-sway">
                <circle cx="48" cy="34" r="4" fill="#FDE047" />
                <circle cx="48" cy="34" r="1.6" fill="#78350F" />
                <circle cx="88" cy="38" r="3.6" fill="#F472B6" />
                <circle cx="88" cy="38" r="1.4" fill="#FEF08A" />
              </g>
              <g className="animate-farm-flower-sway" style={{ animationDelay: '1.1s' }}>
                <circle cx="912" cy="36" r="4" fill="#FB7185" />
                <circle cx="912" cy="36" r="1.5" fill="#FEF08A" />
                <circle cx="956" cy="33" r="4.2" fill="#FBBF24" />
                <circle cx="956" cy="33" r="1.6" fill="#78350F" />
              </g>
            </svg>

            {/* Live Owned Animated Animals Roaming in Theme-Calibrated Meadow Anchors */}
            {yardAnimalActors.map((actor) => (
              <div
                key={`yard-${actor.animal.id}`}
                data-yard-animal={actor.animal.id}
                style={{
                  left: `${actor.x}%`,
                  top: `${actor.y}%`,
                  width: `${(5.8 * actor.scale).toFixed(2)}%`,
                  zIndex: actor.zIndex,
                  transform: 'translate(-50%, -86%)',
                }}
                className="absolute pointer-events-auto"
              >
                <div
                  className={metrics.isProducing ? 'animate-farm-yard-patrol' : ''}
                  style={{ animationDelay: actor.patrolDelay }}
                >
                  <AnimalVisual
                    animalId={actor.animal.id}
                    variant="scene"
                    interactive
                    idleAnimate={metrics.isProducing}
                    isProducing={metrics.isProducing}
                    facing={actor.facing}
                    isNight={themeMode === 'night'}
                    onReact={playAnimalTapSound}
                    className="w-full h-auto aspect-square"
                  />
                </div>
              </div>
            ))}

            {/* Fixed Theme-Specific & Depth-Sorted Yard Artifacts + Farmer Decorations */}
            {placedSceneItems.map((item) => (
              <div
                key={item.itemId}
                data-artifact-visual={item.meta.source === 'artifact' ? item.itemId : undefined}
                data-scene-decoration={item.itemId}
                data-scene-zone={item.zoneId}
                style={{
                  left: `${item.position.x}%`,
                  top: `${item.position.y}%`,
                  width: `${(item.widthPct * item.scale).toFixed(2)}%`,
                  zIndex: item.zIndex,
                  transform: 'translate(-50%, -86%)',
                }}
                className="absolute pointer-events-none"
              >
                {item.meta.source === 'artifact' ? (
                  <LandmarkArtifactSvg
                    artifactId={
                      item.itemId as React.ComponentProps<typeof LandmarkArtifactSvg>['artifactId']
                    }
                    themeMode={themeMode}
                    className={
                      item.meta.baseSize === 'prop'
                        ? 'w-full h-auto drop-shadow-[0_4px_9px_rgba(12,24,14,0.42)]'
                        : 'w-full h-auto drop-shadow-[0_6px_12px_rgba(12,24,14,0.48)]'
                    }
                  />
                ) : (
                  <SceneDecorationSvg
                    decorationId={item.itemId}
                    themeMode={themeMode}
                    className="w-full h-auto"
                  />
                )}
              </div>
            ))}

            {/* Dedicated Farm Entrance Sign Slot */}
            <div
              data-scene-sign-slot="entrance"
              style={{
                left: `${themeProfile.signAnchor.leftPct}%`,
                bottom: `${themeProfile.signAnchor.bottomPct}%`,
              }}
              className="absolute z-[120] max-w-[46%] sm:max-w-[38%] pointer-events-none"
            >
              {equippedAdSign?.id === 'artifact_golden_valley_sign' ? (
                <GoldenValleySignPlaque titleName={equippedTitle?.name} themeMode={themeMode} />
              ) : equippedAdSign?.id === 'artifact_nostalgic_sign' ? (
                <NostalgicFarmSignPlaque titleName={equippedTitle?.name} themeMode={themeMode} />
              ) : (
                <FarmSignPlaque
                  signId={equippedSign?.id ?? 'sign_classic'}
                  titleName={equippedTitle?.name}
                  themeMode={themeMode}
                />
              )}
            </div>
          </div>

          {/* Wooden Plaque Banner & Primary Action Strip below the Yard */}
          <div className="game-wood-header px-3.5 py-3 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-6 border-t-2">
            <div className="max-w-xl">
              <h1 className="font-display text-lg sm:text-2xl lg:text-[26px] font-bold text-[#FFFDF6] leading-[1.2] drop-shadow-xs [text-wrap:balance]">
                Çiftliğini Kur, Üret ve Şarküteride İşle
              </h1>
              <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-[#FCEFD5] leading-snug sm:leading-relaxed">
                {metrics.totalAnimals === 0
                  ? 'Kümes, ağıl, arılık ve ahır bölümleriyle çiftliğini büyütmeye Hayvan Pazarından başla.'
                  : metrics.isProducing
                    ? `${metrics.totalAnimals} hayvan aktif üretimde. Saatte tahmini +${metrics.netGoldPerHour} altın net verim sağlanıyor.`
                    : metrics.pauseReason === 'no_feed'
                      ? state.feedPreference === 'standard' && state.premiumFeedStock > 0
                        ? 'Normal Yem tükendiği için üretim durdu. Normal Yem alın veya Kaliteli Yeme geçin.'
                        : 'Yem Ambarı boşaldığı için üretim durdu. Yem alarak üretimi devam ettir.'
                      : 'Üretim Ambarı dolu. Ürünleri satarak veya Şarküteride işleyerek yer aç.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab(primaryHeroAction.tab)}
              className="game-btn-green min-h-[42px] sm:min-h-[46px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
            >
              <span>{primaryHeroAction.label}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Contextual Urgent / Rewarding Action Alert Strip */}
      {(() => {
        if (metrics.totalAnimals > 0 && metrics.pauseReason === 'no_feed') {
          const hasReservePremium = state.feedPreference === 'standard' && state.premiumFeedStock > 0;
          return (
            <section
              aria-label="Üretim uyarısı"
              className="rounded-2xl border-2 border-[#E8C5BA] bg-[#FFF9F6] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_3px_0_0_#E5D7BF]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FEECE8] border border-[#F5B8AE] text-[#B42318] flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#1B2A1E]">
                  {hasReservePremium
                    ? `Normal Yem bitti (Kaliteli Yem: ${state.premiumFeedStock.toFixed(1)} birim hazır).`
                    : 'Yem Ambarı boşaldığı için hayvan üretimi durdu.'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {hasReservePremium && (
                  <button
                    type="button"
                    onClick={() => setFeedPreference('premium')}
                    className="game-btn-green min-h-[38px] px-3.5 py-1.5 rounded-xl text-white text-xs font-bold whitespace-nowrap transition-all"
                  >
                    Kaliteli Yeme Geç
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab(TabId.FEED)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#EFF5EB] text-xs font-bold text-[#1B2A1E] whitespace-nowrap transition-colors"
                >
                  Yem Ambarına Git
                </button>
              </div>
            </section>
          );
        }

        if (metrics.totalAnimals > 0 && metrics.pauseReason === 'warehouse_full') {
          return (
            <section
              aria-label="Ambar dolu uyarısı"
              className="rounded-2xl border-2 border-[#E8C5BA] bg-[#FFF9F6] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_3px_0_0_#E5D7BF]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FEECE8] border border-[#F5B8AE] text-[#B42318] flex items-center justify-center shrink-0">
                  <Package className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#1B2A1E]">
                  Üretim Ambarı dolu ({metrics.warehouseUsed}/{metrics.warehouseCapacity}). Yer açmak için ürünleri sat veya Şarküteride işle.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab(TabId.DELI)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#EED083] text-xs font-bold text-[#7A4D00] whitespace-nowrap transition-colors"
                >
                  Şarküteride İşle
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab(TabId.WAREHOUSE)}
                  className="game-btn-green min-h-[38px] px-3.5 py-1.5 rounded-xl text-white text-xs font-bold whitespace-nowrap transition-all"
                >
                  Ambarı Sat
                </button>
              </div>
            </section>
          );
        }

        if (metrics.readyOffspringCount > 0) {
          return (
            <section
              aria-label="Hazır yavru bildirimi"
              className="rounded-2xl border-2 border-[#9FD3B1] bg-[#EEF8F1] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_3px_0_0_#CCE4D4]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#1F7A4C] text-white flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#1B2A1E]">
                  {metrics.readyOffspringCount} yavru büyümesini tamamladı ve çiftliğe katılmaya hazır!
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateToHousing('all', 'breeding')}
                className="game-btn-green min-h-[38px] px-4 py-1.5 rounded-xl text-white text-xs font-bold whitespace-nowrap self-start sm:self-auto transition-all"
              >
                Yavruları Çiftliğe Kat
              </button>
            </section>
          );
        }

        if (claimableQuestCount > 0) {
          return (
            <section
              aria-label="Hazır görev ödülü"
              className="rounded-2xl border-2 border-[#DFAF3E] bg-gradient-to-r from-[#FFFDF7] to-[#FEF7DF] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_3px_0_0_#E6D9B8]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FEF3C7] border border-[#EED083] text-[#8A5600] flex items-center justify-center shrink-0">
                  <GameNavEmblem icon="quests" className="w-5 h-5" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#1B2A1E]">
                  {claimableQuestCount} günlük görev ödülü alınmayı bekliyor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab(TabId.QUESTS)}
                className="game-btn-gold min-h-[38px] px-4 py-1.5 rounded-xl text-white text-xs font-bold whitespace-nowrap self-start sm:self-auto transition-all"
              >
                Ödülleri Al
              </button>
            </section>
          );
        }

        return null;
      })()}

      {/* 4 Tactile Game Resource HUD Cards */}
      <section aria-label="Çiftlik özeti" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveTab(TabId.WAREHOUSE)}
          className="text-left game-panel rounded-2xl p-3.5 sm:p-4 hover:-translate-y-0.5 active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#6F5829]">
            <span>Oyun Altını</span>
            <span className="w-8 h-8 rounded-xl bg-[#FEF3C7] border border-[#DFAF3E] flex items-center justify-center shrink-0 shadow-xs">
              <CoinMedallion className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {state.gold.toLocaleString('tr-TR')}
          </p>
          <p className="mt-1 text-xs text-[#6B6352] tabular-nums truncate">
            Toplam: {state.totalGoldEarned.toLocaleString('tr-TR')} Altın
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigateToHousing('all')}
          className="text-left game-panel rounded-2xl p-3.5 sm:p-4 hover:-translate-y-0.5 active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#3C5C43]">
            <span>Toplam Hayvan</span>
            <span className="w-8 h-8 rounded-xl bg-[#E1F2E7] border border-[#9FD3B1] flex items-center justify-center shrink-0 shadow-xs">
              <GameNavEmblem icon="animals" className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {metrics.totalAnimals}
          </p>
          <p className="mt-1 text-xs text-[#4C6651] tabular-nums truncate">
            {metrics.isProducing ? `Net +${metrics.netGoldPerHour} altın/sa` : 'Kümes, ağıl, arılık, ahır'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(TabId.FEED)}
          className="text-left game-panel rounded-2xl p-3.5 sm:p-4 hover:-translate-y-0.5 active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#6F532A]">
            <span className="truncate pr-1">
              {state.feedPreference === 'premium' ? 'Yem Ambarı · Kaliteli' : 'Yem Ambarı · Normal'}
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#FDEFD9] border border-[#E6B875] flex items-center justify-center shrink-0 shadow-xs">
              <GameNavEmblem icon="feed" className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {metrics.usableFeedStock.toFixed(1)}
            <span className="text-xs font-normal text-[#6B6352]"> / {metrics.feedCapacity}</span>
          </p>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#EFE7D6] overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${
                metrics.pauseReason === 'no_feed' ? 'bg-[#DC2626]' : 'bg-[#D97706]'
              }`}
              style={{ width: `${feedFillPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-[#6B5A42] tabular-nums truncate">
            {metrics.totalAnimals > 0
              ? metrics.pauseReason !== 'no_feed'
                ? state.feedPreference === 'premium'
                  ? `${metrics.activeFeedType === 'premium' ? 'Kaliteli · ' : 'Normal (yedek) · '}${formatDuration(metrics.estimatedFeedSecondsLeft)}`
                  : state.premiumFeedStock > 0
                    ? `Normal · ${formatDuration(metrics.estimatedFeedSecondsLeft)} (+${state.premiumFeedStock.toFixed(1)} Kaliteli)`
                    : `Normal · ${formatDuration(metrics.estimatedFeedSecondsLeft)}`
                : state.feedPreference === 'standard' && state.premiumFeedStock > 0
                  ? `Normal tükendi (${state.premiumFeedStock.toFixed(1)} Kaliteli)`
                  : 'Yem tükendi'
              : state.feedPreference === 'standard' && state.premiumFeedStock > 0
                ? `Normal (+${state.premiumFeedStock.toFixed(1)} Kaliteli)`
                : 'Birim hazır yem'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(TabId.WAREHOUSE)}
          className="text-left game-panel rounded-2xl p-3.5 sm:p-4 hover:-translate-y-0.5 active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#3C5C43]">
            <span>Üretim Ambarı</span>
            <span className="w-8 h-8 rounded-xl bg-[#E1F2E7] border border-[#9FD3B1] flex items-center justify-center shrink-0 shadow-xs">
              <GameNavEmblem icon="warehouse" className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {metrics.warehouseUsed}
            <span className="text-xs font-normal text-[#5A6B5C]"> / {metrics.warehouseCapacity}</span>
          </p>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E3ECE2] overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${
                warehouseFillPct >= 95 ? 'bg-[#B42318]' : 'bg-[#1F7A4C]'
              }`}
              style={{ width: `${warehouseFillPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-[#4C6651] tabular-nums truncate">
            Değer: {metrics.warehouseTotalValueGold.toLocaleString('tr-TR')} Altın
          </p>
        </button>
      </section>

      {/* First 30 Minutes Guided Starter Milestones */}
      {showStarterGuide && (
        <section
          aria-label="İlk 30 Dakika Başlangıç Rehberi"
          className="game-panel rounded-3xl p-4 sm:p-6 space-y-3.5"
        >
          {(() => {
            const claimedCount = starterSteps.filter((s) => s.claimed).length;
            const allClaimed = claimedCount === starterSteps.length;
            const fastRemaining = state.starter?.fastCyclesRemaining ?? 0;
            const fastActive = state.starter?.fastBoostActivated && fastRemaining > 0;
            const nextOpenStepId = starterSteps.find((s) => !s.claimed)?.definition.id ?? null;
            const starterPct =
              starterSteps.length > 0 ? Math.round((claimedCount / starterSteps.length) * 100) : 0;

            return (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5D7BF]">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#E1F2E7] border border-[#9FD3B1] text-[#1F7A4C] flex items-center justify-center shrink-0 shadow-xs">
                      <Compass className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-display text-base sm:text-lg font-bold text-[#1B2A1E]">
                        İlk 30 Dakika Başlangıç Rehberi
                      </h2>
                      <p className="text-xs text-[#5A6B5C]">
                        {!state.starter?.fastBoostActivated
                          ? 'İlk tavuklarını aldığında toplam 12 kümes hasadı kademeli başlangıç hızıyla (3 dk → 8 dk → 18 dk) çalışır.'
                          : fastActive
                            ? (() => {
                                const tierSec = getStarterTierDurationSeconds(fastRemaining);
                                const tierMins = Math.max(1, Math.round(tierSec / 60));
                                return `Hızlı İlk Hasat Aktif · Kalan ${fastRemaining}/${STARTER_CONFIG.fastCyclesCount} kümes döngüsü (${tierMins} dk/döngü · 3→8→18 dk kademeli), ardından normal süreye geçer.`;
                              })()
                            : 'Adımları tamamlayarak ek altın ve Çiftçi XP kazan.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
                    <span className="font-mono text-xs font-bold text-[#1F7A4C] tabular-nums">
                      {claimedCount}/{starterSteps.length} Tamamlandı
                    </span>
                    {allClaimed && (
                      <button
                        type="button"
                        onClick={dismissStarter}
                        className="min-h-[36px] px-3 py-1 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#EFF5EB] text-xs font-semibold text-[#4F6151] whitespace-nowrap"
                      >
                        Rehberi Gizle
                      </button>
                    )}
                  </div>
                </div>

                <div className="h-2 w-full rounded-full bg-[#E5ECD9] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1F7A4C] to-[#34D399] transition-[width] duration-300"
                    style={{ width: `${starterPct}%` }}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                  {starterSteps.map((step) => {
                    const { definition } = step;
                    const canClaim = step.completed && !step.claimed;
                    const isCurrent = definition.id === nextOpenStepId && !canClaim;

                    if (step.claimed) {
                      return (
                        <div
                          key={definition.id}
                          className="rounded-2xl border border-[#B8DFC6] bg-[#F8FCF9] px-3.5 py-2.5 flex items-center justify-between gap-2 opacity-80"
                        >
                          <span className="text-xs font-semibold text-[#1B2A1E] truncate">
                            0{definition.order} · {definition.title}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F7A4C] shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Alındı</span>
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={definition.id}
                        className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                          canClaim
                            ? 'bg-[#FEF9E3] border-[#DFAF3E] shadow-[0_2px_0_0_#CE9E30]'
                            : isCurrent
                              ? 'bg-[#FAFDF9] border-[#9FD3B1]'
                              : 'bg-white border-[#DECFA9]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono font-bold text-[#5A6B5C] tabular-nums">
                              0{definition.order} · {step.progress}/{step.target}{' '}
                              {definition.unitLabel}
                            </span>
                            <span className="font-mono font-semibold text-[#8A5600] tabular-nums">
                              +{definition.rewardGold} Altın · +{definition.rewardXp} XP
                            </span>
                          </div>
                          <h3 className="font-display text-sm font-bold text-[#1B2A1E]">
                            {definition.title}
                          </h3>
                          <p className="text-xs text-[#5A6B5C] leading-snug">
                            {definition.description}
                          </p>
                        </div>

                        <div className="pt-1">
                          {canClaim ? (
                            <button
                              type="button"
                              onClick={() => claimStarterReward(definition.id)}
                              className="game-btn-green min-h-[38px] w-full px-3 py-1.5 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all"
                            >
                              <CoinMedallion className="w-4 h-4" />
                              <span>Ödülü Al (+{definition.rewardGold} Altın)</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setActiveTab(definition.targetTab)}
                              className="min-h-[38px] w-full px-3 py-1.5 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#EFF5EB] active:scale-[0.98] text-xs font-bold text-[#1B2A1E] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all"
                            >
                              <span>{definition.actionLabel}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#1F7A4C]" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </section>
      )}

      {/* Permanent Sequential Farm Milestones */}
      {showFarmMilestones && farmMilestones.length > 0 && (
        <section
          aria-label="Çiftlik Hedefleri"
          className="game-panel rounded-3xl p-4 sm:p-5"
        >
          {(() => {
            const claimedCount = farmMilestones.filter((m) => m.claimed).length;
            const totalCount = farmMilestones.length;
            const activeMilestone =
              farmMilestones.find((m) => m.unlocked && !m.claimed) ?? null;

            return (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5D7BF]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#FEF3C7] border border-[#DFAF3E] text-[#8A5600] flex items-center justify-center shrink-0">
                      <Flag className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold text-[#1B2A1E] truncate">
                        Çiftlik Hedefleri
                      </h2>
                      <p className="text-xs text-[#5A6B5C] tabular-nums">
                        Sıralı gelişim yolu · {claimedCount}/{totalCount} aşama tamamlandı
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab(TabId.QUESTS)}
                    className="min-h-[36px] px-3 py-1 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#EFF5EB] text-xs font-bold text-[#1F7A4C] inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>Tüm Aşamalar</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {activeMilestone ? (
                  <div
                    className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      activeMilestone.completed
                        ? 'bg-[#FEF9E3] border-[#DFAF3E]'
                        : 'bg-[#FAFDF9] border-[#CFE0D1]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-[#5A6B5C] tabular-nums">
                          Aşama {activeMilestone.definition.order}/{totalCount} ·{' '}
                          {activeMilestone.progress}/{activeMilestone.target}{' '}
                          {activeMilestone.definition.unitLabel}
                        </span>
                        <span className="font-mono font-semibold text-[#8A5600] tabular-nums">
                          +{activeMilestone.definition.rewardGold} Altın · +
                          {activeMilestone.definition.rewardXp} XP
                        </span>
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#1B2A1E]">
                        {activeMilestone.definition.title}
                      </h3>
                      <p className="text-xs text-[#5A6B5C]">
                        {activeMilestone.definition.description}
                      </p>
                      <div className="h-1.5 w-full rounded-full bg-[#E5ECD9] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            activeMilestone.completed ? 'bg-[#1F7A4C]' : 'bg-[#D97706]'
                          }`}
                          style={{ width: `${activeMilestone.percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="shrink-0">
                      {activeMilestone.completed ? (
                        <button
                          type="button"
                          onClick={() => claimFarmMilestone(activeMilestone.definition.id)}
                          className="game-btn-green min-h-[42px] w-full sm:w-auto px-4 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <CoinMedallion className="w-4 h-4" />
                          <span>Ödülü Al (+{activeMilestone.definition.rewardGold} Altın)</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveTab(activeMilestone.definition.targetTab)}
                          className="min-h-[40px] w-full sm:w-auto px-3.5 py-2 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#EFF5EB] text-xs font-bold text-[#1B2A1E] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <span>{activeMilestone.definition.actionLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#1F7A4C]" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#B8DFC6] bg-[#EEF8F1] px-4 py-3 flex items-center gap-2.5 text-xs font-semibold text-[#1F7A4C]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      Tüm {totalCount} çiftlik hedefi tamamlandı ve ödülleri alındı!
                    </span>
                  </div>
                )}
              </div>
            );
          })()}
        </section>
      )}

      {/* Farm Courtyard Buildings & Live Animals */}
      <section className="game-panel rounded-3xl p-3.5 sm:p-6 space-y-4 sm:space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B2A1E]">
                Çiftlik Yerleşkesi ve Üretim Durumu
              </h2>
              <p className="text-xs text-[#5A6B5C]">
                Binalara dokunarak doğrudan o bölümü aç ve üretimi yönet
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold whitespace-nowrap ${
                metrics.isProducing
                  ? 'bg-[#E1F2E7] text-[#1F7A4C] border border-[#9FD3B1]'
                  : metrics.pauseReason === 'no_feed' || metrics.pauseReason === 'warehouse_full'
                    ? 'bg-[#FEECE8] text-[#B42318] border border-[#E8C5BA]'
                    : 'bg-[#EFF4EA] text-[#5A6B5C] border border-[#D7E0CB]'
              }`}
            >
              {metrics.isProducing ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Aktif Üretim
                </>
              ) : metrics.pauseReason === 'no_feed' ? (
                <>
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Yem Bitti
                </>
              ) : metrics.pauseReason === 'warehouse_full' ? (
                <>
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Ambar Dolu
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Hayvan Yok
                </>
              )}
            </span>
          </div>

          {/* 4 Interactive Distinct Farm Buildings */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            {Object.values(HousingType).map((hType) => {
              const def = HOUSING_CATALOG[hType];
              const theme = HOUSING_THEME[hType];
              const usage = metrics.housingUsage[hType];
              const pct = usage.capacity > 0 ? Math.round((usage.used / usage.capacity) * 100) : 0;
              const isActiveBuilding = usage.used > 0 && metrics.isProducing;

              return (
                <button
                  key={hType}
                  type="button"
                  onClick={() => navigateToHousing(hType)}
                  className={`group text-left rounded-2xl overflow-hidden border-2 ${theme.borderColor} ${theme.tintBg} shadow-[0_4px_0_0_#CBB58B] hover:-translate-y-0.5 active:translate-y-[1px] transition-all`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <GameImage
                      src={theme.imageUrl}
                      alt={theme.imageAlt}
                      className="w-full h-full"
                      imgClassName="group-hover:scale-[1.04] transition-transform duration-200"
                      fallbackLabel={def.name}
                    />
                    <WarmWindowLights active={themeMode === 'night'} />
                    {isActiveBuilding && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#22C55E] ring-2 ring-white/85 animate-farm-ready-pulse"
                      />
                    )}
                    {hType === HousingType.APIARY && isActiveBuilding && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 left-3 w-2 h-2 rounded-full bg-[#FBBF24] border border-[#78350F] animate-farm-bee-orbit"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 px-3 py-2 flex items-end justify-between gap-2">
                      <span className="font-display text-sm sm:text-base font-bold text-white leading-none drop-shadow-xs">
                        {def.name}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#FEF3C7] tabular-nums drop-shadow-xs">
                        {usage.used}/{usage.capacity}
                      </span>
                    </div>
                  </div>
                  <div className={`px-3 py-2 ${theme.headerBg}`}>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#4F6151] mb-1">
                      <span className="truncate">{theme.label}</span>
                      <span
                        className="font-mono tabular-nums"
                        style={{ color: themeMode === 'night' ? '#FDE68A' : theme.accentColor }}
                      >
                        %{pct}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-200"
                        style={{
                          width: `${Math.min(100, pct)}%`,
                          backgroundColor: theme.barColor,
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Interactive Animal Courtyard Strip */}
          {ownedAnimals.length > 0 && (
            <div className="pt-3 border-t border-[#E5D7BF]">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <p className="text-xs font-bold text-[#5A6B5C]">
                  Avludaki Hayvanların · Dokun, Sev ve Bakım Yap
                </p>
                <button
                  type="button"
                  onClick={() => navigateToHousing('all')}
                  className="text-xs font-bold text-[#1F7A4C] hover:underline whitespace-nowrap"
                >
                  Tümünü Yönet
                </button>
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {ownedAnimals.map((animal) => {
                  const count = state.animals[animal.id] || 0;
                  const pct = Math.min(
                    100,
                    Math.max(0, Math.round((state.animalProgress[animal.id] || 0) * 100)),
                  );
                  const product = PRODUCT_CATALOG[animal.productId];
                  const careStatus = getAnimalCareStatus(animal.id);
                  const minsLeft = Math.floor(careStatus.cooldownRemainingSeconds / 60);
                  const secsLeft = careStatus.cooldownRemainingSeconds % 60;
                  const cooldownClock = `${minsLeft}:${String(secsLeft).padStart(2, '0')}`;
                  const careButtonLabel = careStatus.canCare
                    ? `Bakım (${careStatus.feedCost.toFixed(1)})`
                    : careStatus.blockReason === 'cooldown'
                      ? cooldownClock
                      : careStatus.blockReason === 'cycle_limit'
                        ? `${careStatus.cycleCareCount}/${careStatus.maxCaresPerCycle} Bakım`
                        : careStatus.blockReason === 'daily_limit'
                          ? 'Günlük Dolu'
                          : careStatus.blockReason === 'cycle_ready'
                            ? 'Hazır'
                            : careStatus.blockReason === 'warehouse_full'
                              ? 'Ambar Dolu'
                              : 'Yem Az';

                  return (
                    <div
                      key={animal.id}
                      className="w-[126px] shrink-0 game-panel-soft rounded-2xl p-2.5 flex flex-col items-center gap-1.5"
                    >
                      <AnimalVisual
                        animalId={animal.id}
                        idleAnimate={metrics.isProducing}
                        isProducing={metrics.isProducing}
                        interactive
                        isNight={themeMode === 'night'}
                        onReact={playAnimalTapSound}
                        className="w-14 h-14 rounded-xl border border-[#C8B58D]"
                      />
                      <div className="w-full text-center min-w-0">
                        <p className="text-[11px] font-bold text-[#1B2A1E] truncate">
                          {animal.name}
                        </p>
                        <p className="text-[10px] text-[#5A6B5C] font-mono tabular-nums">
                          {count} adet · {product.unit}
                        </p>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#E3EAD9] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            metrics.isProducing ? 'bg-[#1F7A4C]' : 'bg-[#D97706]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => careForAnimal(animal.id)}
                        disabled={!careStatus.canCare}
                        title={careStatus.blockMessage ?? 'Bakım Yap (+%12 ilerleme, +3 XP)'}
                        className="w-full min-h-[32px] px-1.5 py-1 rounded-lg bg-[#E1F2E7] hover:bg-[#CCEAD7] disabled:bg-[#EAEFE4] disabled:text-[#6B7B6D] border border-[#9FD3B1] disabled:border-[#DCE4D5] text-[#1F7A4C] text-[10px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-colors"
                      >
                        <Heart className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{careButtonLabel}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Exhibited Courtyard Artifacts & Decorations */}
          {(activeArtifactsList.length > 0 || equippedDecorations.length > 0) && (
            <div className="pt-3 border-t border-[#E5D7BF]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <p className="text-xs font-bold text-[#5A6B5C]">
                  Avluda Sergilenen Çiftlik Eserleri & Süsleri ({activeArtifactsList.length + equippedDecorations.length})
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab(TabId.PROFILE)}
                  className="text-xs font-bold text-[#1F7A4C] hover:underline whitespace-nowrap"
                >
                  Koleksiyonda Göster / Gizle
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeArtifactsList.map((artifact) => (
                  <div
                    key={artifact.id}
                    className="game-panel-soft rounded-2xl p-2.5 flex items-center gap-2.5 min-w-0"
                  >
                    <AdArtifactThumbnail
                      artifactId={artifact.id}
                      themeMode={themeMode}
                      className="w-11 h-11"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1B2A1E] truncate">
                        {artifact.name}
                      </p>
                      <p className="text-[11px] text-[#5A6B5C] truncate">
                        {artifact.slotLabel}
                      </p>
                    </div>
                  </div>
                ))}
                {equippedDecorations.map((decor) => (
                  <div
                    key={decor.id}
                    className="game-panel-soft rounded-2xl p-2.5 flex items-center gap-2.5 min-w-0"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#EEF5EB] border border-[#CFE0C5] flex items-center justify-center shrink-0">
                      <SceneDecorationSvg
                        decorationId={decor.id}
                        themeMode={themeMode}
                        className="w-8 h-8"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1B2A1E] truncate">
                        {decor.name}
                      </p>
                      <p className="text-[11px] text-[#5A6B5C] truncate">
                        Çiftlik Dekorasyonu
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Compact 1-Line Farm Ledger Bar */}
          <div className="pt-3 border-t border-[#E5D7BF] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="w-8 h-8 rounded-xl bg-[#FAF4E6] border border-[#D7C6A3] flex items-center justify-center shrink-0">
                <History className="w-4 h-4 text-[#6F532A]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1B2A1E] truncate">
                  {state.history.length > 0
                    ? `Son İşlem: ${state.history[0].title}`
                    : 'Çiftlik Defteri'}
                </p>
                <p className="text-[11px] text-[#5A6B5C] truncate">
                  {state.history.length > 0
                    ? `${state.history[0].detail} · ${formatTime(state.history[0].timestamp)}`
                    : 'Henüz işlem kaydı yok.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLedgerOpen(true)}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#FAF4E6] text-xs font-semibold text-[#1B2A1E] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums transition-colors"
            >
              <History className="w-3.5 h-3.5 text-[#6F532A]" aria-hidden="true" />
              <span>Geçmiş ({state.history.length})</span>
            </button>
          </div>
      </section>

      {/* Farm Ledger Modal */}
      {ledgerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182419]/55 backdrop-blur-xs"
          onClick={() => setLedgerOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setLedgerOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="farm-ledger-modal-title"
            className="w-full max-w-lg max-h-[82vh] rounded-3xl game-panel p-5 sm:p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5D7BF]">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#FAF4E6] border border-[#D7C6A3] flex items-center justify-center shrink-0">
                  <History className="w-4 h-4 text-[#6F532A]" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="farm-ledger-modal-title"
                    className="font-display text-lg font-bold text-[#1B2A1E]"
                  >
                    Çiftlik Defteri
                  </h2>
                  <p className="text-xs text-[#5A6B5C]">
                    Son ticaret, üretim ve teslimat hareketlerin
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLedgerOpen(false)}
                aria-label="Çiftlik defterini kapat"
                className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-[#5A6B5C] hover:bg-[#EFF4EA]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {state.history.length === 0 ? (
              <p className="py-6 text-sm text-center text-[#5A6B5C] leading-relaxed">
                Henüz işlem kaydı yok. Hayvan Pazarı, Yem Ambarı veya Şarküteride işlem
                yaptığında burada görünecek.
              </p>
            ) : (
              <ul className="overflow-y-auto divide-y divide-[#EDF2E8] pr-1">
                {state.history.map((item) => (
                  <li
                    key={item.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1B2A1E] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#5A6B5C] truncate">
                        {item.detail} · {formatTime(item.timestamp)}
                      </p>
                    </div>
                    {item.type !== TransactionType.PRODUCTION &&
                      item.type !== TransactionType.CRAFT_DELI && (
                        <span
                          className={`font-mono text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                            item.goldDelta > 0 ? 'text-[#1F7A4C]' : 'text-[#B45309]'
                          }`}
                        >
                          {item.goldDelta > 0 ? `+${item.goldDelta}` : item.goldDelta} Altın
                        </span>
                      )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
