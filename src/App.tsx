import React, { useEffect, useRef, useState } from 'react';
import {
  AnyDoorId,
  BedroomWallColorId,
  CameraAngleId,
  CharacterEmoteId,
  DEFAULT_INTERNET_SETTINGS,
  DEFAULT_TECHNICIAN_APPEARANCE,
  HomeActionInfo,
  HomeDecorId,
  HomeUpgradeState,
  INDONESIAN_WEEKDAYS,
  LiveTicket,
  NearbyDoorInfo,
  NearbyNpcInfo,
  NearbySeatInfo,
  OfficeNpcId,
  RoomId,
  ScooterColorId,
  TechnicianAppearance,
  TimeOfDayMode,
  WeatherMode,
  WorkstationStats,
  WorkstationTargetId,
  WorkstationTargetInfo,
  withTechnicianGender,
} from './types/game';
import { LIVE_OFFICE_TICKETS } from './data/liveTickets';
import { sfx } from './audio/sfx';
import { chillMusic, ChillMusicState, ChillVibeId } from './audio/chillMusic';
import {
  ITOfficeSimulationCanvas,
  WorkstationControllerBridge,
} from './components/ITOfficeSimulationCanvas';
import { GameHUD } from './components/GameHUD';
import { GameTitleScreen } from './components/GameTitleScreen';
import { CrimpingModal } from './components/CrimpingModal';
import { NetworkCLIModal, NetworkModalTab } from './components/NetworkCLIModal';
import { GDDStudioView } from './components/GDDStudioView';
import { TechnicianStyleDrawer } from './components/TechnicianStyleDrawer';
import { CaseStudyModal } from './components/CaseStudyModal';
import { NpcQuestionModal } from './components/NpcQuestionModal';
import { BossReportModal } from './components/BossReportModal';
import { PeopleNotepadDrawer } from './components/PeopleNotepadDrawer';
import { MinimarketShopModal } from './components/MinimarketShopModal';
import { HomeDecorShopModal } from './components/HomeDecorShopModal';
import {
  BEDROOM_WALL_COLORS,
  HOME_DECOR_ITEMS,
  loadHomeUpgrades,
  loadSavedWalletAndDay,
  saveHomeUpgrades,
  saveWalletAndDay,
  SCOOTER_COLORS,
} from './data/homeDecorCatalog';
import { formatRupiah, MINIMARKET_PRODUCTS } from './data/minimarketCatalog';
import { tryLockNativeLandscape } from './utils/landscapeCoords';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#090d14] p-6 text-slate-100">
          <div className="max-w-lg rounded-lg border border-rose-500/40 bg-[#0b1017] p-6">
            <h1 className="text-lg font-semibold text-white">Terjadi Gangguan Render</h1>
            <p className="mt-2 font-mono-tabular text-xs text-rose-300">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-md bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950"
            >
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const DEFAULT_STATS: WorkstationStats = {
  phase: 'playing',
  currentRoom: 'corridor',
  timeRemaining: 300,
  totalTime: 300,
  hasCableInHand: false,
  port1Connected: false,
  port2Connected: false,
  cablesTidied: false,
  apConfigured: false,
  rackChecked: false,
  dhcpActive: false,
  vlan10Active: false,
  vlan20Active: false,
  crimpingVerified: false,
  receptionPcFixed: false,
  osReinstalled: false,
  meetingLaptopFixed: false,
  bossReported: false,
  learningCorrectCount: 0,
  learningAttemptsCount: 0,
  consultedNpcs: [],
  internetSettings: { ...DEFAULT_INTERNET_SETTINGS },
  lifeAction: 'none',
  activeEmote: 'none',
  nearServerUps: false,
  isRidingScooter: false,
  victory: false,
};

export default function App() {
  const [viewMode, setViewMode] = useState<'title' | 'play' | 'gdd'>('title');
  const [gddReturnView, setGddReturnView] = useState<'title' | 'play'>('title');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('playing');
  const [cameraAngle, setCameraAngle] = useState<CameraAngleId>('follow_back');
  const [stats, setStats] = useState<WorkstationStats>(DEFAULT_STATS);
  const [hoveredTarget, setHoveredTarget] = useState<WorkstationTargetInfo | null>(null);
  const [hoveredNpc, setHoveredNpc] = useState<NearbyNpcInfo | null>(null);
  const [nearbyNpc, setNearbyNpc] = useState<NearbyNpcInfo | null>(null);
  const [nearbySeat, setNearbySeat] = useState<NearbySeatInfo | null>(null);
  const [isSeated, setIsSeated] = useState(false);
  const [nearbyDoor, setNearbyDoor] = useState<NearbyDoorInfo | null>(null);
  const [nearbyMinimarket, setNearbyMinimarket] = useState(false);
  const [nearbyScooter, setNearbyScooter] = useState(false);
  const [timeOfDayMode, setTimeOfDayMode] = useState<TimeOfDayMode>('auto');
  const [weatherMode, setWeatherMode] = useState<WeatherMode>('cerah');
  const [clockLabel, setClockLabel] = useState('09:30 · Pagi');
  const [eveningHomePrompt, setEveningHomePrompt] = useState(false);
  const [activeTickets, setActiveTickets] = useState<LiveTicket[]>([]);
  const [solvedTicketIds, setSolvedTicketIds] = useState<string[]>([]);
  const [ticketInboxOpen, setTicketInboxOpen] = useState(false);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [ticketFeedback, setTicketFeedback] = useState<
    Record<string, { correct: boolean; reply: string }>
  >({});
  const [minimarketOpen, setMinimarketOpen] = useState(false);
  const [decorShopOpen, setDecorShopOpen] = useState(false);
  const [minimarketWallet, setMinimarketWallet] = useState(() => loadSavedWalletAndDay().wallet);
  const [dayNumber, setDayNumber] = useState(() => loadSavedWalletAndDay().dayNumber);
  const [homeUpgrades, setHomeUpgrades] = useState<HomeUpgradeState>(() => loadHomeUpgrades());
  const [powerOutageActive, setPowerOutageActive] = useState(false);
  const [lunchRushActive, setLunchRushActive] = useState(false);
  const [batikBannerVisible, setBatikBannerVisible] = useState(false);
  const [photoMode, setPhotoMode] = useState(false);
  const [photoFlash, setPhotoFlash] = useState(false);
  const [morningFadeLabel, setMorningFadeLabel] = useState<string | null>(null);
  const [minimarketBag, setMinimarketBag] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [cliOpen, setCliOpen] = useState(false);
  const [cliInitialTab, setCliInitialTab] = useState<NetworkModalTab>('internet');
  const [crimpingOpen, setCrimpingOpen] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [notepadOpen, setNotepadOpen] = useState(false);
  const [showOfficeRoof, setShowOfficeRoof] = useState(true);
  const [followCursorEnabled, setFollowCursorEnabled] = useState(false);
  const [hoveredHomeAction, setHoveredHomeAction] = useState<HomeActionInfo | null>(null);
  const [nearbyHomeAction, setNearbyHomeAction] = useState<HomeActionInfo | null>(null);
  const [caseStudyTarget, setCaseStudyTarget] = useState<WorkstationTargetId | null>(null);
  const [activeNpcId, setActiveNpcId] = useState<OfficeNpcId | null>(null);
  const [bossReportOpen, setBossReportOpen] = useState(false);
  const [appearance, setAppearance] = useState<TechnicianAppearance>(
    DEFAULT_TECHNICIAN_APPEARANCE
  );
  const [muted, setMuted] = useState(false);
  const [musicState, setMusicState] = useState<ChillMusicState>(() => chillMusic.getState());
  const [landscapeLockEnabled, setLandscapeLockEnabled] = useState(true);
  const [viewport, setViewport] = useState(() =>
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 720 }
  );

  const controllerRef = useRef<WorkstationControllerBridge | null>(null);
  const morningTimerRef = useRef<number | null>(null);

  const weekdayIndex = (dayNumber - 1) % 7;
  const weekdayLabel = INDONESIAN_WEEKDAYS[weekdayIndex];
  const isBatikFriday = weekdayIndex === 4;

  const isPortraitViewport = viewport.height > viewport.width;
  const isVirtualLandscape = isPortraitViewport && landscapeLockEnabled;

  useEffect(() => {
    saveHomeUpgrades(homeUpgrades);
  }, [homeUpgrades]);

  useEffect(() => {
    saveWalletAndDay(minimarketWallet, dayNumber);
  }, [minimarketWallet, dayNumber]);

  useEffect(() => {
    if (!isBatikFriday) {
      setBatikBannerVisible(false);
    }
  }, [isBatikFriday]);

  useEffect(() => {
    if (!photoMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPhotoMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [photoMode]);

  useEffect(() => {
    return () => {
      if (morningTimerRef.current !== null) {
        window.clearTimeout(morningTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const syncViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    window.visualViewport?.addEventListener('resize', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
      window.visualViewport?.removeEventListener('resize', syncViewport);
    };
  }, []);

  useEffect(() => {
    const rootStyle = document.documentElement.style;
    if (isVirtualLandscape) {
      rootStyle.setProperty('--app-vw', `${viewport.height}px`);
      rootStyle.setProperty('--app-vh', `${viewport.width}px`);
    } else {
      rootStyle.setProperty('--app-vw', '100vw');
      rootStyle.setProperty('--app-vh', '100dvh');
    }
  }, [isVirtualLandscape, viewport.height, viewport.width]);

  useEffect(() => {
    const unsubscribe = chillMusic.subscribe(setMusicState);
    chillMusic.armAutoStartOnGesture();
    return unsubscribe;
  }, []);

  useEffect(() => {
    const playingRain =
      viewMode === 'play' && phase === 'playing' && weatherMode === 'hujan' && !muted;
    sfx.setRainLoop(playingRain);
    return () => {
      sfx.setRainLoop(false);
    };
  }, [viewMode, phase, weatherMode, muted]);

  const activeTicketsRef = useRef(activeTickets);
  const solvedTicketIdsRef = useRef(solvedTicketIds);
  activeTicketsRef.current = activeTickets;
  solvedTicketIdsRef.current = solvedTicketIds;

  useEffect(() => {
    if (viewMode !== 'play' || phase !== 'playing') return;

    const spawnNextTicket = () => {
      const openIds = new Set(activeTicketsRef.current.map((t) => t.id));
      const doneIds = new Set(solvedTicketIdsRef.current);
      if (openIds.size >= 3) return;
      const next = LIVE_OFFICE_TICKETS.find((t) => !openIds.has(t.id) && !doneIds.has(t.id));
      if (!next) return;
      setActiveTickets((prev) => {
        if (prev.some((item) => item.id === next.id)) return prev;
        return [next, ...prev];
      });
      sfx.playTicketNotif();
      setNotice(`Pesan Baru · ${next.senderName}: "${next.title}"`);
    };

    const firstTimer = window.setTimeout(spawnNextTicket, 9000);
    const repeatTimer = window.setInterval(spawnNextTicket, 36000);
    return () => {
      window.clearTimeout(firstTimer);
      window.clearInterval(repeatTimer);
    };
  }, [viewMode, phase]);

  const powerOutageRef = useRef(powerOutageActive);
  powerOutageRef.current = powerOutageActive;
  const anyModalOpenRef = useRef(false);
  anyModalOpenRef.current =
    cliOpen ||
    crimpingOpen ||
    customizerOpen ||
    minimarketOpen ||
    decorShopOpen ||
    caseStudyTarget !== null ||
    activeNpcId !== null ||
    bossReportOpen ||
    activeTicketId !== null;

  useEffect(() => {
    if (viewMode !== 'play' || phase !== 'playing') return;

    const maybeTriggerOutage = () => {
      if (powerOutageRef.current || anyModalOpenRef.current) return;
      if (Math.random() > 0.55) return;
      setPowerOutageActive(true);
      sfx.playBlackout();
      setNotice('Mati Listrik! Segera nyalakan UPS/Genset di Ruang Server (R.01) (+Rp 60.000)');
    };

    const firstTimer = window.setTimeout(maybeTriggerOutage, 75000);
    const repeatTimer = window.setInterval(maybeTriggerOutage, 130000);
    return () => {
      window.clearTimeout(firstTimer);
      window.clearInterval(repeatTimer);
    };
  }, [viewMode, phase]);

  const handlePlayGame = () => {
    setCliOpen(false);
    setCrimpingOpen(false);
    setCustomizerOpen(false);
    setNotepadOpen(false);
    setMinimarketOpen(false);
    setDecorShopOpen(false);
    setPhotoMode(false);
    setCaseStudyTarget(null);
    setActiveNpcId(null);
    setBossReportOpen(false);
    setHoveredTarget(null);
    setHoveredNpc(null);
    setHoveredHomeAction(null);
    setNearbyHomeAction(null);
    setNearbyNpc(null);
    setNearbySeat(null);
    setIsSeated(false);
    setNearbyDoor(null);
    setNearbyMinimarket(false);
    setNearbyScooter(false);
    setTimeOfDayMode('auto');
    setWeatherMode('cerah');
    setClockLabel('09:30 · Pagi');
    setEveningHomePrompt(false);
    setPowerOutageActive(false);
    setLunchRushActive(false);
    setBatikBannerVisible(isBatikFriday);
    setActiveTickets([]);
    setSolvedTicketIds([]);
    setTicketInboxOpen(false);
    setActiveTicketId(null);
    setTicketFeedback({});
    setMinimarketBag({});
    setNotice(null);
    setStats({ ...DEFAULT_STATS, phase: 'playing' });
    setPhase('playing');
    setViewMode('play');
    if (landscapeLockEnabled) {
      void tryLockNativeLandscape();
    }
  };

  const handleBackToTitle = () => {
    setCliOpen(false);
    setCrimpingOpen(false);
    setCustomizerOpen(false);
    setNotepadOpen(false);
    setMinimarketOpen(false);
    setDecorShopOpen(false);
    setPhotoMode(false);
    setCaseStudyTarget(null);
    setActiveNpcId(null);
    setBossReportOpen(false);
    setHoveredTarget(null);
    setHoveredNpc(null);
    setHoveredHomeAction(null);
    setNearbyHomeAction(null);
    setNearbyNpc(null);
    setNearbySeat(null);
    setIsSeated(false);
    setNearbyDoor(null);
    setNearbyMinimarket(false);
    setNearbyScooter(false);
    setTicketInboxOpen(false);
    setActiveTicketId(null);
    setEveningHomePrompt(false);
    setPowerOutageActive(false);
    setLunchRushActive(false);
    setNotice(null);
    setViewMode('title');
  };

  const handleRestart = () => {
    setCliOpen(false);
    setCrimpingOpen(false);
    setCustomizerOpen(false);
    setNotepadOpen(false);
    setMinimarketOpen(false);
    setDecorShopOpen(false);
    setPhotoMode(false);
    setCaseStudyTarget(null);
    setActiveNpcId(null);
    setBossReportOpen(false);
    setHoveredNpc(null);
    setHoveredHomeAction(null);
    setNearbyHomeAction(null);
    setNearbyNpc(null);
    setNearbySeat(null);
    setIsSeated(false);
    setNearbyDoor(null);
    setNearbyMinimarket(false);
    setNearbyScooter(false);
    setTimeOfDayMode('auto');
    setWeatherMode('cerah');
    setClockLabel('09:30 · Pagi');
    setEveningHomePrompt(false);
    setPowerOutageActive(false);
    setLunchRushActive(false);
    setActiveTickets([]);
    setSolvedTicketIds([]);
    setTicketInboxOpen(false);
    setActiveTicketId(null);
    setTicketFeedback({});
    setMinimarketBag({});
    setPhase('playing');
    controllerRef.current?.restartSession();
  };

  const handleSelectAngle = (angle: CameraAngleId) => {
    setCameraAngle(angle);
    controllerRef.current?.setCameraAngle(angle);
  };

  const handleWalkToRoom = (roomId: RoomId) => {
    controllerRef.current?.walkToRoom(roomId);
  };

  const handleWalkToTarget = (targetId: WorkstationTargetId) => {
    controllerRef.current?.walkToTarget(targetId);
  };

  const handleToggleMute = () => {
    const next = !muted;
    sfx.muted = next;
    chillMusic.setMuted(next);
    setMuted(next);
  };

  const handleToggleMusicPlay = () => {
    if (muted) {
      sfx.muted = false;
      chillMusic.setMuted(false);
      setMuted(false);
    }
    chillMusic.toggle();
  };

  const handleSelectMusicVibe = (vibe: ChillVibeId) => {
    if (muted) {
      sfx.muted = false;
      chillMusic.setMuted(false);
      setMuted(false);
    }
    chillMusic.setVibe(vibe);
    if (!chillMusic.getState().isPlaying || !chillMusic.getState().unlocked) {
      chillMusic.play();
    }
  };

  const handleChangeMusicVolume = (volume: number) => {
    if (muted && volume > 0) {
      sfx.muted = false;
      chillMusic.setMuted(false);
      setMuted(false);
    }
    chillMusic.setVolume(volume);
  };

  const handleAppearanceChange = (next: TechnicianAppearance) => {
    setAppearance(next);
    controllerRef.current?.setTechnicianAppearance(next);
  };

  const handleStatsChange = (nextStats: WorkstationStats) => {
    setStats(nextStats);
    if (nextStats.currentRoom === 'home') {
      setEveningHomePrompt(false);
    }
    if (nextStats.phase !== phase && nextStats.phase === 'ended') {
      setCliOpen(false);
      setCrimpingOpen(false);
      setCustomizerOpen(false);
      setNotepadOpen(false);
      setMinimarketOpen(false);
      setCaseStudyTarget(null);
      setActiveNpcId(null);
      setBossReportOpen(false);
      setHoveredHomeAction(null);
      setNearbyHomeAction(null);
      setEveningHomePrompt(false);
      setPhase('ended');
    }
  };

  const handleConsumeBagItem = (productId: string) => {
    const qty = minimarketBag[productId] ?? 0;
    if (qty <= 0) return;
    const product = MINIMARKET_PRODUCTS.find((p) => p.id === productId);
    if (!product || product.category === 'kebutuhan') return;
    const action: 'eat' | 'drink' =
      product.category === 'minuman' || product.id === 'kopi_gula_aren' ? 'drink' : 'eat';
    setMinimarketBag((prev) => {
      const nextQty = (prev[productId] ?? 0) - 1;
      const copy = { ...prev };
      if (nextQty <= 0) {
        delete copy[productId];
      } else {
        copy[productId] = nextQty;
      }
      return copy;
    });
    setMinimarketOpen(false);
    controllerRef.current?.consumeBagSupply(action, product.name);
  };

  const handleCycleTimeMode = () => {
    const order: TimeOfDayMode[] = ['auto', 'pagi', 'siang', 'sore', 'malam'];
    setTimeOfDayMode((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  };

  const handleToggleWeather = () => {
    setWeatherMode((prev) => {
      const next = prev === 'cerah' ? 'hujan' : 'cerah';
      setNotice(
        next === 'hujan'
          ? 'Cuaca berubah Hujan Deras di area luar kantor'
          : 'Cuaca kembali Cerah'
      );
      return next;
    });
  };

  const handleAnswerTicket = (ticketId: string, optionId: string) => {
    const ticket = activeTickets.find((t) => t.id === ticketId);
    if (!ticket) return;
    const option = ticket.options.find((o) => o.id === optionId);
    if (!option) return;

    setTicketFeedback((prev) => ({
      ...prev,
      [ticketId]: { correct: option.correct, reply: option.reply },
    }));

    if (option.correct && !solvedTicketIds.includes(ticketId)) {
      sfx.playCashEarned();
      setSolvedTicketIds((prev) => [...prev, ticketId]);
      setMinimarketWallet((prev) => prev + ticket.rewardRp);
      setNotice(
        `Tiket selesai! +${formatRupiah(ticket.rewardRp)} honor dari ${ticket.senderName.split(' ')[0]}`
      );
      window.setTimeout(() => {
        setActiveTickets((prev) => prev.filter((item) => item.id !== ticketId));
        setActiveTicketId((prevId) => (prevId === ticketId ? null : prevId));
      }, 1500);
    } else if (!option.correct) {
      sfx.playCliCommand();
    }
  };

  const handleAdvanceDay = (reason: 'sleep' | 'midnight' | 'manual') => {
    setDayNumber((prev) => {
      const next = prev + 1;
      const nextWeekdayIdx = (next - 1) % 7;
      const nextWeekday = INDONESIAN_WEEKDAYS[nextWeekdayIdx];
      if (nextWeekdayIdx === 4) {
        setBatikBannerVisible(true);
        sfx.playTicketNotif();
        setNotice(`Hari ke-${next} · Jumat Batik! Seluruh karyawan mengenakan batik hari ini.`);
      } else if (reason === 'midnight') {
        setNotice(`Memasuki Hari ke-${next} · ${nextWeekday}`);
      } else if (reason === 'manual') {
        setNotice(`Berpindah ke Hari ke-${next} · ${nextWeekday}`);
      }
      return next;
    });
  };

  const handleSkipSleepToMorning = () => {
    const nextDay = dayNumber + 1;
    const nextWeekday = INDONESIAN_WEEKDAYS[(nextDay - 1) % 7];
    setTimeOfDayMode('auto');
    setEveningHomePrompt(false);
    setMorningFadeLabel(`Hari ke-${nextDay} · ${nextWeekday} · 06:30 Pagi`);
    controllerRef.current?.skipSleepToMorning();
    if (morningTimerRef.current !== null) {
      window.clearTimeout(morningTimerRef.current);
    }
    morningTimerRef.current = window.setTimeout(() => {
      setMorningFadeLabel(null);
      morningTimerRef.current = null;
    }, 1150);
  };

  const handleTriggerPowerOutage = () => {
    if (powerOutageActive) return;
    setPowerOutageActive(true);
    sfx.playBlackout();
    setNotice('Mati Listrik! Nyalakan UPS/Genset di Ruang Server (R.01) (+Rp 60.000)');
  };

  const handleRestorePowerUps = () => {
    if (!powerOutageActive) return;
    setPowerOutageActive(false);
    setMinimarketWallet((prev) => prev + 60_000);
    sfx.playPowerRestore();
    sfx.playCashEarned();
    setNotice('Listrik kantor pulih! Bonus tanggap darurat +Rp 60.000 masuk dompet.');
  };

  const handleBuyOrToggleDecor = (id: HomeDecorId) => {
    const item = HOME_DECOR_ITEMS.find((i) => i.id === id);
    if (!item) return;
    const owned = homeUpgrades.ownedDecor.includes(id);
    if (owned) {
      const enabled = homeUpgrades.enabledDecor.includes(id);
      setHomeUpgrades((prev) => ({
        ...prev,
        enabledDecor: enabled
          ? prev.enabledDecor.filter((d) => d !== id)
          : [...prev.enabledDecor, id],
      }));
      sfx.playPickup();
      setNotice(enabled ? `${item.name} disimpan sementara.` : `${item.name} dipasang di rumah!`);
      return;
    }
    if (minimarketWallet < item.priceRp) {
      setNotice(`Saldo belum cukup untuk ${item.name} (${formatRupiah(item.priceRp)}).`);
      return;
    }
    setMinimarketWallet((prev) => Math.max(0, prev - item.priceRp));
    setHomeUpgrades((prev) => ({
      ...prev,
      ownedDecor: [...prev.ownedDecor, id],
      enabledDecor: [...prev.enabledDecor, id],
    }));
    sfx.playCashEarned();
    setNotice(`Berhasil membeli & memasang ${item.name} di Rumah Mbak IT!`);
  };

  const handleBuyOrApplyWallColor = (id: BedroomWallColorId) => {
    const color = BEDROOM_WALL_COLORS.find((c) => c.id === id);
    if (!color) return;
    const owned = homeUpgrades.ownedWallColors.includes(id);
    if (owned) {
      setHomeUpgrades((prev) => ({ ...prev, activeWallColor: id }));
      sfx.playPickup();
      setNotice(`Cat kamar diubah ke ${color.name}.`);
      return;
    }
    if (minimarketWallet < color.priceRp) {
      setNotice(`Saldo belum cukup untuk cat ${color.name} (${formatRupiah(color.priceRp)}).`);
      return;
    }
    setMinimarketWallet((prev) => Math.max(0, prev - color.priceRp));
    setHomeUpgrades((prev) => ({
      ...prev,
      ownedWallColors: [...prev.ownedWallColors, id],
      activeWallColor: id,
    }));
    sfx.playCashEarned();
    setNotice(`Cat kamar ${color.name} terpasang!`);
  };

  const handleBuyOrApplyScooterColor = (id: ScooterColorId) => {
    const color = SCOOTER_COLORS.find((c) => c.id === id);
    if (!color) return;
    const owned = homeUpgrades.ownedScooterColors.includes(id);
    if (owned) {
      setHomeUpgrades((prev) => ({ ...prev, activeScooterColor: id }));
      sfx.playPickup();
      setNotice(`Warna skuter diubah ke ${color.name}.`);
      return;
    }
    if (minimarketWallet < color.priceRp) {
      setNotice(`Saldo belum cukup untuk warna ${color.name} (${formatRupiah(color.priceRp)}).`);
      return;
    }
    setMinimarketWallet((prev) => Math.max(0, prev - color.priceRp));
    setHomeUpgrades((prev) => ({
      ...prev,
      ownedScooterColors: [...prev.ownedScooterColors, id],
      activeScooterColor: id,
    }));
    sfx.playCashEarned();
    setNotice(`Skuter tampil baru dengan warna ${color.name}!`);
  };

  const handleTriggerEmote = (emote: CharacterEmoteId) => {
    controllerRef.current?.triggerEmote(emote);
  };

  const handleCapturePhoto = () => {
    const dataUrl = controllerRef.current?.capturePhoto();
    if (!dataUrl) {
      setNotice('Gagal mengambil foto layar 3D.');
      return;
    }
    sfx.playShutter();
    setPhotoFlash(true);
    window.setTimeout(() => setPhotoFlash(false), 180);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `mbak-it-hari-${dayNumber}-${weekdayLabel.toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setNotice(`Foto tersimpan (${link.download})!`);
  };

  const zoomTarget: WorkstationTargetId | null =
    caseStudyTarget ??
    (bossReportOpen
      ? 'boss_report'
      : cliOpen
        ? 'cli_monitor'
        : crimpingOpen
          ? 'crimper_tool'
          : null);

  const shellStyle: React.CSSProperties = isVirtualLandscape
    ? {
        position: 'fixed',
        top: '50%',
        left: '50%',
        width: `${viewport.height}px`,
        height: `${viewport.width}px`,
        transform: 'translate(-50%, -50%) rotate(90deg)',
        transformOrigin: 'center center',
      }
    : {};

  const renderContent = () => {
    if (viewMode === 'gdd') {
      return <GDDStudioView onBackToGame={() => setViewMode(gddReturnView)} />;
    }

    if (viewMode === 'title') {
      return (
        <GameTitleScreen
          appearance={appearance}
          muted={muted}
          musicState={musicState}
          isPortraitViewport={isPortraitViewport}
          landscapeLockEnabled={landscapeLockEnabled}
          onToggleLandscapeLock={() => setLandscapeLockEnabled((prev) => !prev)}
          onChangeGender={(gender) => handleAppearanceChange(withTechnicianGender(appearance, gender))}
          onChangeColorway={(colorway) => handleAppearanceChange({ ...appearance, colorway })}
          onToggleMute={handleToggleMute}
          onToggleMusicPlay={handleToggleMusicPlay}
          onSelectMusicVibe={handleSelectMusicVibe}
          onChangeMusicVolume={handleChangeMusicVolume}
          onPlayGame={handlePlayGame}
          onOpenGdd={() => {
            setGddReturnView('title');
            setViewMode('gdd');
          }}
        />
      );
    }

    return (
      <div className="relative h-full w-full overflow-hidden bg-[#9fb3c8]">
        <ITOfficeSimulationCanvas
          phase={phase}
          cameraAngle={cameraAngle}
          modalPaused={
            cliOpen ||
            crimpingOpen ||
            customizerOpen ||
            minimarketOpen ||
            decorShopOpen ||
            caseStudyTarget !== null ||
            activeNpcId !== null ||
            bossReportOpen ||
            activeTicketId !== null
          }
          zoomTarget={zoomTarget}
          activeNpcId={activeNpcId}
          appearance={appearance}
          customizerOpen={customizerOpen}
          showOfficeRoof={showOfficeRoof}
          followCursorEnabled={followCursorEnabled}
          timeOfDayMode={timeOfDayMode}
          weatherMode={weatherMode}
          homeUpgrades={homeUpgrades}
          powerOutageActive={powerOutageActive}
          isBatikFriday={isBatikFriday}
          onStatsChange={handleStatsChange}
          onCameraAngleChange={setCameraAngle}
          onHoverChange={setHoveredTarget}
          onHoverNpcChange={setHoveredNpc}
          onHoverHomeActionChange={setHoveredHomeAction}
          onNearbyHomeActionChange={setNearbyHomeAction}
          onNearbyNpcChange={setNearbyNpc}
          onNearbySeatChange={setNearbySeat}
          onSeatedChange={setIsSeated}
          onNearbyDoorChange={setNearbyDoor}
          onNearbyMinimarketChange={setNearbyMinimarket}
          onNearbyScooterChange={setNearbyScooter}
          onTimePhaseLabelChange={setClockLabel}
          onAfterHoursChange={(afterHours) => {
            if (afterHours) {
              setEveningHomePrompt(true);
              sfx.playTicketNotif();
              setNotice('Menjelang malam · Karyawan pulang, saatnya kamu pulang ke rumah!');
            } else {
              setEveningHomePrompt(false);
              setNotice('Selamat pagi · Karyawan kembali berangkat ke kantor!');
            }
          }}
          onAdvanceDay={handleAdvanceDay}
          onEarnMoney={(amount, reason) => {
            setMinimarketWallet((prev) => prev + amount);
            sfx.playCashEarned();
            setNotice(`+${formatRupiah(amount)} · ${reason}`);
          }}
          onLunchRushChange={(active) => {
            setLunchRushActive(active);
            if (active) {
              setNotice('Jam Makan Siang (12:00) · Karyawan ramai ke Pantry & Solo Mart 24J!');
            }
          }}
          onNoticeChange={setNotice}
          onOpenCli={() => {
            setCustomizerOpen(false);
            setMinimarketOpen(false);
            setCaseStudyTarget(null);
            setActiveNpcId(null);
            setBossReportOpen(false);
            setCliInitialTab('cli');
            setCliOpen(true);
          }}
          onOpenCrimping={() => {
            setCustomizerOpen(false);
            setMinimarketOpen(false);
            setCaseStudyTarget(null);
            setActiveNpcId(null);
            setBossReportOpen(false);
            setCrimpingOpen(true);
          }}
          onOpenCaseStudy={(targetId) => {
            setCustomizerOpen(false);
            setMinimarketOpen(false);
            setCliOpen(false);
            setCrimpingOpen(false);
            setActiveNpcId(null);
            setBossReportOpen(false);
            setCaseStudyTarget(targetId);
          }}
          onOpenNpcQuestion={(npcId) => {
            setCustomizerOpen(false);
            setMinimarketOpen(false);
            setCliOpen(false);
            setCrimpingOpen(false);
            setCaseStudyTarget(null);
            setBossReportOpen(false);
            setActiveNpcId(npcId);
          }}
          onOpenBossReport={() => {
            setCustomizerOpen(false);
            setMinimarketOpen(false);
            setCliOpen(false);
            setCrimpingOpen(false);
            setCaseStudyTarget(null);
            setActiveNpcId(null);
            setBossReportOpen(true);
          }}
          onOpenMinimarketShop={() => {
            setCustomizerOpen(false);
            setNotepadOpen(false);
            setCliOpen(false);
            setCrimpingOpen(false);
            setCaseStudyTarget(null);
            setActiveNpcId(null);
            setBossReportOpen(false);
            setMinimarketOpen(true);
          }}
          controllerRef={controllerRef}
        />

        <GameHUD
          stats={stats}
          cameraAngle={cameraAngle}
          hoveredTarget={hoveredTarget}
          hoveredNpc={hoveredNpc}
          hoveredHomeAction={hoveredHomeAction}
          nearbyHomeAction={nearbyHomeAction}
          nearbyNpc={nearbyNpc}
          nearbySeat={nearbySeat}
          isSeated={isSeated}
          nearbyDoor={nearbyDoor}
          nearbyMinimarket={nearbyMinimarket}
          nearbyScooter={nearbyScooter}
          timeOfDayMode={timeOfDayMode}
          weatherMode={weatherMode}
          clockLabel={clockLabel}
          activeTickets={activeTickets}
          solvedTicketCount={solvedTicketIds.length}
          ticketInboxOpen={ticketInboxOpen}
          activeTicketId={activeTicketId}
          ticketFeedback={ticketFeedback}
          minimarketWallet={minimarketWallet}
          minimarketBag={minimarketBag}
          dayNumber={dayNumber}
          weekdayLabel={weekdayLabel}
          isBatikFriday={isBatikFriday}
          powerOutageActive={powerOutageActive}
          lunchRushActive={lunchRushActive}
          batikBannerVisible={batikBannerVisible}
          onDismissBatikBanner={() => setBatikBannerVisible(false)}
          eveningHomePrompt={eveningHomePrompt}
          onDismissEveningHomePrompt={() => setEveningHomePrompt(false)}
          notice={notice}
          muted={muted}
          customizerOpen={customizerOpen}
          notepadOpen={notepadOpen}
          showOfficeRoof={showOfficeRoof}
          followCursorEnabled={followCursorEnabled}
          isPortraitViewport={isPortraitViewport}
          landscapeLockEnabled={landscapeLockEnabled}
          onToggleLandscapeLock={() => setLandscapeLockEnabled((prev) => !prev)}
          zoomActive={zoomTarget !== null || activeNpcId !== null}
          photoMode={photoMode}
          onTogglePhotoMode={() => {
            setCustomizerOpen(false);
            setNotepadOpen(false);
            setTicketInboxOpen(false);
            setPhotoMode((prev) => !prev);
          }}
          onCapturePhoto={handleCapturePhoto}
          onTriggerEmote={handleTriggerEmote}
          onSkipSleepToMorning={handleSkipSleepToMorning}
          onNextDayManual={() => handleAdvanceDay('manual')}
          onTriggerPowerOutage={handleTriggerPowerOutage}
          onWalkToServerUps={() => controllerRef.current?.walkToServerUps()}
          onRestorePowerUps={handleRestorePowerUps}
          onOpenDecorShop={() => {
            setCustomizerOpen(false);
            setNotepadOpen(false);
            setMinimarketOpen(false);
            setTicketInboxOpen(false);
            setDecorShopOpen(true);
          }}
          onRestart={handleRestart}
          onBackToTitle={handleBackToTitle}
          onSelectAngle={handleSelectAngle}
          onAdjustZoom={(delta) => controllerRef.current?.adjustCameraZoom(delta)}
          onWalkToRoom={handleWalkToRoom}
          onWalkToTarget={handleWalkToTarget}
          onTalkToNpc={(npcId) => controllerRef.current?.walkToNpc(npcId)}
          onToggleSit={() => controllerRef.current?.toggleSit()}
          onToggleScooter={() => controllerRef.current?.toggleScooter()}
          onHonkScooter={() => controllerRef.current?.honkScooter()}
          onCycleTimeMode={handleCycleTimeMode}
          onToggleWeather={handleToggleWeather}
          onToggleTicketInbox={() => setTicketInboxOpen((open) => !open)}
          onSelectTicket={(id) => {
            setActiveTicketId(id);
            if (id) setTicketInboxOpen(false);
          }}
          onAnswerTicket={handleAnswerTicket}
          onToggleDoor={(doorId?: AnyDoorId) => controllerRef.current?.toggleDoor(doorId)}
          onTriggerLifeAction={(action, spotId) => controllerRef.current?.triggerLifeAction(action, spotId)}
          onConsumeBagItem={handleConsumeBagItem}
          onOpenMinimarketShop={() => {
            setCustomizerOpen(false);
            setNotepadOpen(false);
            setDecorShopOpen(false);
            setMinimarketOpen(true);
          }}
          onMoveInput={(x, z) => controllerRef.current?.setMoveInput(x, z)}
          onTurnAround={() => controllerRef.current?.turnAround()}
          onToggleMute={handleToggleMute}
          onToggleCustomizer={() => {
            setActiveNpcId(null);
            setNotepadOpen(false);
            setCustomizerOpen((open) => !open);
          }}
          onToggleNotepad={() => {
            setActiveNpcId(null);
            setCustomizerOpen(false);
            setNotepadOpen((open) => !open);
          }}
          onToggleOfficeRoof={() => setShowOfficeRoof((prev) => !prev)}
          onToggleFollowCursor={() => setFollowCursorEnabled((prev) => !prev)}
          onOpenCli={() => {
            setCustomizerOpen(false);
            setNotepadOpen(false);
            setCaseStudyTarget(null);
            setActiveNpcId(null);
            setCliInitialTab('cli');
            setCliOpen(true);
          }}
          onOpenInternetSettings={() => {
            setCustomizerOpen(false);
            setNotepadOpen(false);
            setCaseStudyTarget(null);
            setActiveNpcId(null);
            setCliInitialTab('internet');
            setCliOpen(true);
          }}
          onOpenGdd={() => {
            setGddReturnView('play');
            setViewMode('gdd');
          }}
        />

        <NpcQuestionModal
          npcId={activeNpcId}
          stats={stats}
          onClose={() => setActiveNpcId(null)}
          onAnswerRecorded={(npcId, firstTryCorrect, totalAttempts) => {
            controllerRef.current?.recordNpcConsultation(
              npcId,
              firstTryCorrect,
              totalAttempts
            );
          }}
          onInspectStation={(targetId) => {
            setActiveNpcId(null);
            controllerRef.current?.walkToTarget(targetId);
          }}
        />

        <CaseStudyModal
          targetId={caseStudyTarget}
          stats={stats}
          onClose={() => setCaseStudyTarget(null)}
          onGoToCableStorage={() => {
            setCaseStudyTarget(null);
            controllerRef.current?.walkToTarget('utp_spool');
          }}
          onPreviewStage={(id, stage) => {
            controllerRef.current?.previewCaseStudyStage(id, stage);
          }}
          onResolve={(id, firstTryCorrect, totalAttempts) => {
            controllerRef.current?.resolveCaseStudy(id, firstTryCorrect, totalAttempts);
            if (id !== 'utp_spool') {
              setMinimarketWallet((prev) => prev + 25_000);
              sfx.playCashEarned();
            }
          }}
        />

        <TechnicianStyleDrawer
          open={customizerOpen}
          appearance={appearance}
          onChange={handleAppearanceChange}
          onClose={() => setCustomizerOpen(false)}
        />

        <PeopleNotepadDrawer
          open={notepadOpen}
          onClose={() => setNotepadOpen(false)}
          onApplyPositions={(rawTxt, options) =>
            controllerRef.current?.applyPeoplePositions(rawTxt, options)
          }
          onGetPlayerPosition={() => controllerRef.current?.getPlayerPosition()}
        />

        <CrimpingModal
          open={crimpingOpen}
          onClose={() => setCrimpingOpen(false)}
          onSuccess={() => {
            setCrimpingOpen(false);
            controllerRef.current?.completeCrimping();
          }}
        />

        <NetworkCLIModal
          open={cliOpen}
          initialTab={cliInitialTab}
          vlan10Active={stats.vlan10Active}
          vlan20Active={stats.vlan20Active}
          dhcpActive={stats.dhcpActive}
          apConfigured={stats.apConfigured}
          rackChecked={stats.rackChecked}
          port1Connected={stats.port1Connected}
          port2Connected={stats.port2Connected}
          internetSettings={stats.internetSettings}
          onClose={() => setCliOpen(false)}
          onApplyConfig={(updates) => controllerRef.current?.applyCliConfig(updates)}
        />

        <BossReportModal
          open={bossReportOpen}
          stats={stats}
          onClose={() => setBossReportOpen(false)}
          onSubmitReport={() => {
            setBossReportOpen(false);
            setMinimarketWallet((prev) => prev + 250_000);
            sfx.playCashEarned();
            controllerRef.current?.submitBossReport();
          }}
        />

        <MinimarketShopModal
          open={minimarketOpen}
          walletBalance={minimarketWallet}
          purchasedCounts={minimarketBag}
          onClose={() => setMinimarketOpen(false)}
          onConsumePurchasedItem={handleConsumeBagItem}
          onCompletePurchase={(cartItems, totalCost) => {
            setMinimarketWallet((prev) => Math.max(0, prev - totalCost));
            setMinimarketBag((prev) => {
              const next = { ...prev };
              cartItems.forEach((item) => {
                next[item.id] = (next[item.id] || 0) + item.qty;
              });
              return next;
            });
            setNotice(
              `Belanja Solo Mart lunas (${formatRupiah(totalCost)}) · Terima kasih dari Mbak Sari!`
            );
          }}
        />

        <HomeDecorShopModal
          open={decorShopOpen}
          walletBalance={minimarketWallet}
          upgrades={homeUpgrades}
          onClose={() => setDecorShopOpen(false)}
          onBuyOrToggleDecor={handleBuyOrToggleDecor}
          onBuyOrApplyWallColor={handleBuyOrApplyWallColor}
          onBuyOrApplyScooterColor={handleBuyOrApplyScooterColor}
          onGoHomePreview={() => {
            setDecorShopOpen(false);
            controllerRef.current?.walkToRoom('home');
          }}
        />

        {morningFadeLabel && (
          <div className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/92 px-6 text-center transition-opacity duration-500">
            <div className="font-mono-tabular text-xs uppercase tracking-[0.22em] text-amber-300">
              Selamat Pagi
            </div>
            <div className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {morningFadeLabel}
            </div>
            <div className="mt-1.5 text-xs text-slate-300">
              Karyawan mulai berangkat kembali ke kantor...
            </div>
          </div>
        )}

        {photoFlash && (
          <div className="pointer-events-none fixed inset-0 z-50 bg-white/80 transition-opacity duration-150" />
        )}
      </div>
    );
  };

  return (
    <AppErrorBoundary>
      <div
        data-virtual-landscape={isVirtualLandscape ? 'true' : 'false'}
        style={shellStyle}
        className={
          isVirtualLandscape
            ? 'overflow-hidden bg-[#080c14]'
            : 'relative h-dvh w-full overflow-hidden bg-[#080c14]'
        }
      >
        {renderContent()}
      </div>
    </AppErrorBoundary>
  );
}
