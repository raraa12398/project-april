import React, { useEffect, useRef, useState } from 'react';
import {
  Armchair,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BedDouble,
  Bell,
  Bike,
  BookOpen,
  Building2,
  Cable,
  CalendarDays,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudRain,
  Coffee,
  Compass,
  CupSoda,
  DoorClosed,
  DoorOpen,
  FileText,
  Globe,
  Hand,
  Home,
  Laptop,
  MapPin,
  Maximize2,
  Menu,
  MessageCircle,
  Monitor,
  Moon,
  MousePointer2,
  Palette,
  PartyPopper,
  RotateCcw,
  Shirt,
  ShowerHead,
  Smartphone,
  Smile,
  Sparkles,
  Store,
  Sun,
  Sunrise,
  Sunset,
  Terminal,
  Trees,
  Tv,
  Utensils,
  Volume2,
  VolumeX,
  Wallet,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { formatRupiah, MINIMARKET_PRODUCTS } from '../data/minimarketCatalog';
import {
  getLocalPointInRect,
  isElementInVirtualLandscape,
  tryLockNativeLandscape,
} from '../utils/landscapeCoords';
import { OFFICE_NPC_LIST } from '../data/officeNpcs';
import {
  AnyDoorId,
  CAMERA_ANGLES,
  CameraAngleId,
  CharacterEmoteId,
  HomeActionInfo,
  LiveTicket,
  NearbyDoorInfo,
  NearbyNpcInfo,
  NearbySeatInfo,
  OFFICE_ROOMS,
  OfficeNpcId,
  ROOM_LABELS,
  RoomId,
  SupplySpotId,
  TimeOfDayMode,
  TriggerableLifeAction,
  WeatherMode,
  WorkstationStats,
  WorkstationTargetId,
  WorkstationTargetInfo,
} from '../types/game';

interface GameHUDProps {
  stats: WorkstationStats;
  cameraAngle: CameraAngleId;
  hoveredTarget: WorkstationTargetInfo | null;
  hoveredNpc: NearbyNpcInfo | null;
  hoveredHomeAction?: HomeActionInfo | null;
  nearbyHomeAction?: HomeActionInfo | null;
  nearbyNpc: NearbyNpcInfo | null;
  nearbySeat: NearbySeatInfo | null;
  isSeated: boolean;
  nearbyDoor: NearbyDoorInfo | null;
  nearbyMinimarket?: boolean;
  nearbyScooter?: boolean;
  timeOfDayMode?: TimeOfDayMode;
  weatherMode?: WeatherMode;
  clockLabel?: string;
  activeTickets?: LiveTicket[];
  solvedTicketCount?: number;
  ticketInboxOpen?: boolean;
  activeTicketId?: string | null;
  ticketFeedback?: Record<string, { correct: boolean; reply: string }>;
  minimarketWallet?: number;
  minimarketBag?: Record<string, number>;
  dayNumber?: number;
  weekdayLabel?: string;
  isBatikFriday?: boolean;
  powerOutageActive?: boolean;
  lunchRushActive?: boolean;
  batikBannerVisible?: boolean;
  onDismissBatikBanner?: () => void;
  eveningHomePrompt?: boolean;
  onDismissEveningHomePrompt?: () => void;
  notice: string | null;
  muted: boolean;
  customizerOpen: boolean;
  notepadOpen: boolean;
  showOfficeRoof?: boolean;
  followCursorEnabled?: boolean;
  isPortraitViewport?: boolean;
  landscapeLockEnabled?: boolean;
  onToggleLandscapeLock?: () => void;
  zoomActive?: boolean;
  photoMode?: boolean;
  onTogglePhotoMode?: () => void;
  onCapturePhoto?: () => void;
  onTriggerEmote?: (emote: CharacterEmoteId) => void;
  onSkipSleepToMorning?: () => void;
  onNextDayManual?: () => void;
  onTriggerPowerOutage?: () => void;
  onWalkToServerUps?: () => void;
  onRestorePowerUps?: () => void;
  onOpenDecorShop?: () => void;
  onRestart: () => void;
  onBackToTitle: () => void;
  onSelectAngle: (angle: CameraAngleId) => void;
  onAdjustZoom?: (delta: number) => void;
  onWalkToRoom: (roomId: RoomId) => void;
  onWalkToTarget: (targetId: WorkstationTargetId) => void;
  onTalkToNpc: (npcId: OfficeNpcId) => void;
  onToggleSit: () => void;
  onToggleScooter?: () => void;
  onHonkScooter?: () => void;
  onCycleTimeMode?: () => void;
  onToggleWeather?: () => void;
  onToggleTicketInbox?: () => void;
  onSelectTicket?: (id: string | null) => void;
  onAnswerTicket?: (ticketId: string, optionId: string) => void;
  onToggleDoor: (doorId?: AnyDoorId) => void;
  onTriggerLifeAction?: (action: TriggerableLifeAction | 'wake', spotId?: SupplySpotId) => void;
  onConsumeBagItem?: (productId: string) => void;
  onOpenMinimarketShop?: () => void;
  onMoveInput?: (x: number, z: number) => void;
  onTurnAround?: () => void;
  onToggleMute: () => void;
  onToggleCustomizer: () => void;
  onToggleNotepad: () => void;
  onToggleOfficeRoof?: () => void;
  onToggleFollowCursor?: () => void;
  onOpenCli: () => void;
  onOpenInternetSettings: () => void;
  onOpenGdd: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  stats,
  cameraAngle,
  hoveredTarget,
  hoveredNpc,
  hoveredHomeAction = null,
  nearbyHomeAction = null,
  nearbyNpc,
  nearbySeat,
  isSeated,
  nearbyDoor,
  nearbyMinimarket = false,
  nearbyScooter = false,
  timeOfDayMode = 'auto',
  weatherMode = 'cerah',
  clockLabel = '09:30 · Pagi',
  activeTickets = [],
  solvedTicketCount = 0,
  ticketInboxOpen = false,
  activeTicketId = null,
  ticketFeedback = {},
  minimarketWallet = 150000,
  minimarketBag = {},
  dayNumber = 1,
  weekdayLabel = 'Senin',
  isBatikFriday = false,
  powerOutageActive = false,
  lunchRushActive = false,
  batikBannerVisible = false,
  onDismissBatikBanner,
  eveningHomePrompt = false,
  onDismissEveningHomePrompt,
  notice,
  muted,
  customizerOpen,
  notepadOpen,
  showOfficeRoof = true,
  followCursorEnabled = false,
  isPortraitViewport = false,
  landscapeLockEnabled = true,
  onToggleLandscapeLock,
  zoomActive = false,
  photoMode = false,
  onTogglePhotoMode,
  onCapturePhoto,
  onTriggerEmote,
  onSkipSleepToMorning,
  onNextDayManual,
  onTriggerPowerOutage,
  onWalkToServerUps,
  onRestorePowerUps,
  onOpenDecorShop,
  onRestart,
  onBackToTitle,
  onSelectAngle,
  onAdjustZoom,
  onWalkToRoom,
  onWalkToTarget,
  onTalkToNpc,
  onToggleSit,
  onToggleScooter,
  onHonkScooter,
  onCycleTimeMode,
  onToggleWeather,
  onToggleTicketInbox,
  onSelectTicket,
  onAnswerTicket,
  onToggleDoor,
  onTriggerLifeAction,
  onConsumeBagItem,
  onOpenMinimarketShop,
  onMoveInput,
  onTurnAround,
  onToggleMute,
  onToggleCustomizer,
  onToggleNotepad,
  onToggleOfficeRoof,
  onToggleFollowCursor,
  onOpenCli,
  onOpenInternetSettings,
  onOpenGdd,
}) => {
  const getEffectiveViewport = () => {
    if (typeof window === 'undefined') return { w: 1280, h: 720 };
    const virtualLandscape = window.innerHeight > window.innerWidth && landscapeLockEnabled;
    return virtualLandscape
      ? { w: window.innerHeight, h: window.innerWidth }
      : { w: window.innerWidth, h: window.innerHeight };
  };

  const [isCompactViewport, setIsCompactViewport] = useState(() => {
    const { w, h } = getEffectiveViewport();
    return w < 1024 || h < 560;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bagMenuOpen, setBagMenuOpen] = useState(false);
  const [dayMenuOpen, setDayMenuOpen] = useState(false);
  const [emoteMenuOpen, setEmoteMenuOpen] = useState(false);
  const [taskTab, setTaskTab] = useState<'infra' | 'pc'>('infra');

  const bagConsumables = MINIMARKET_PRODUCTS.filter(
    (p) => p.category !== 'kebutuhan' && (minimarketBag[p.id] ?? 0) > 0
  ).map((p) => ({
    product: p,
    qty: minimarketBag[p.id] ?? 0,
    action: (p.category === 'minuman' || p.id === 'kopi_gula_aren' ? 'drink' : 'eat') as
      | 'eat'
      | 'drink',
  }));
  const totalBagConsumables = bagConsumables.reduce((sum, item) => sum + item.qty, 0);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0, active: false });
  const joyRef = useRef<HTMLDivElement | null>(null);
  const joyPointerIdRef = useRef<number | null>(null);

  // Auto-collapse side drawers on mobile, tablet, or compact heights so the 3D scene stays open
  const [checklistCollapsed, setChecklistCollapsed] = useState(() => {
    const { w, h } = getEffectiveViewport();
    return w < 1280 || h < 680;
  });
  const [roomsCollapsed, setRoomsCollapsed] = useState(() => {
    const { w, h } = getEffectiveViewport();
    return w < 1280 || h < 680;
  });

  useEffect(() => {
    const syncViewport = () => {
      const virtualLandscape = window.innerHeight > window.innerWidth && landscapeLockEnabled;
      const effectiveW = virtualLandscape ? window.innerHeight : window.innerWidth;
      const effectiveH = virtualLandscape ? window.innerWidth : window.innerHeight;
      const compact = effectiveW < 1024 || effectiveH < 560;
      setIsCompactViewport(compact);
      if (compact) {
        setChecklistCollapsed(true);
        setRoomsCollapsed(true);
      } else {
        setMobileMenuOpen(false);
      }
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, [landscapeLockEnabled]);

  const requestFullscreenMode = async () => {
    try {
      const rootEl = document.documentElement;
      if (!document.fullscreenElement && rootEl.requestFullscreen) {
        await rootEl.requestFullscreen();
      }
      if (landscapeLockEnabled) {
        await tryLockNativeLandscape();
      }
    } catch {
      // Browser/iframe may restrict fullscreen
    }
  };

  const tasks: Array<{
    id: string;
    category: 'infra' | 'pc' | 'report';
    targetId: WorkstationTargetId;
    room: string;
    label: string;
    done: boolean;
  }> = [
    {
      id: 'p1',
      category: 'infra',
      targetId: stats.hasCableInHand ? 'client_pc_1' : 'utp_spool',
      room: 'R.03→07',
      label: 'Kabel LAN PC-01',
      done: stats.port1Connected,
    },
    {
      id: 'p2',
      category: 'infra',
      targetId: stats.hasCableInHand ? 'client_pc_2' : 'utp_spool',
      room: 'R.03→08',
      label: 'Kabel LAN PC-02',
      done: stats.port2Connected,
    },
    {
      id: 'tidy',
      category: 'infra',
      targetId: 'messy_cables',
      room: 'Koridor',
      label: 'Rapikan Kabel Lantai',
      done: stats.cablesTidied,
    },
    {
      id: 'ap',
      category: 'infra',
      targetId: 'ap_mount',
      room: 'R.09',
      label: 'Aktifkan Wi-Fi AP',
      done: stats.apConfigured,
    },
    {
      id: 'rack',
      category: 'infra',
      targetId: 'server_rack',
      room: 'R.01',
      label: 'Cek Rak Server & UPS',
      done: stats.rackChecked,
    },
    {
      id: 'dhcp',
      category: 'infra',
      targetId: 'cli_monitor',
      room: 'R.02',
      label: 'Aktifkan DHCP (CLI)',
      done: stats.dhcpActive,
    },
    {
      id: 'pc_rec',
      category: 'pc',
      targetId: 'employee_pc_reception',
      room: 'R.06',
      label: 'Internet PC Resepsionis',
      done: stats.receptionPcFixed,
    },
    {
      id: 'pc_os',
      category: 'pc',
      targetId: 'employee_pc_os',
      room: 'R.07',
      label: 'Install OS & Driver PC',
      done: stats.osReinstalled,
    },
    {
      id: 'pc_meet',
      category: 'pc',
      targetId: 'employee_pc_meeting',
      room: 'R.05',
      label: 'Wi-Fi Laptop Rapat',
      done: stats.meetingLaptopFixed,
    },
    {
      id: 'boss',
      category: 'report',
      targetId: 'boss_report',
      room: 'R.15',
      label: 'Lapor ke Atasan',
      done: stats.bossReported,
    },
  ];

  const infraTasks = tasks.filter((t) => t.category === 'infra');
  const pcTasks = tasks.filter((t) => t.category === 'pc');
  const reportTasks = tasks.filter((t) => t.category === 'report');
  const infraDoneCount = infraTasks.filter((t) => t.done).length;
  const pcAndBossTasks = [...pcTasks, ...reportTasks];
  const pcAndBossDoneCount = pcAndBossTasks.filter((t) => t.done).length;
  const allTechDone = infraTasks.every((t) => t.done) && pcTasks.every((t) => t.done);
  const completedCount = tasks.filter((t) => t.done).length;
  const progressPct = Math.round((completedCount / tasks.length) * 100);
  const visibleTasks = taskTab === 'infra' ? infraTasks : pcAndBossTasks;
  const learningAccuracyPct =
    stats.learningAttemptsCount > 0
      ? Math.round((stats.learningCorrectCount / stats.learningAttemptsCount) * 100)
      : 100;

  const getRoomTaskBadge = (roomId: RoomId): 'done' | 'pending' | null => {
    switch (roomId) {
      case 'r01_server':
        return stats.rackChecked ? 'done' : 'pending';
      case 'r02_noc':
        return stats.dhcpActive ? 'done' : 'pending';
      case 'r03_storage':
        return stats.port1Connected && stats.port2Connected ? 'done' : 'pending';
      case 'r05_meeting':
        return stats.meetingLaptopFixed ? 'done' : 'pending';
      case 'r06_reception':
        return stats.receptionPcFixed ? 'done' : 'pending';
      case 'r07_client_a':
        return stats.port1Connected && stats.osReinstalled ? 'done' : 'pending';
      case 'r08_client_b':
        return stats.port2Connected ? 'done' : 'pending';
      case 'r09_wifi':
        return stats.apConfigured ? 'done' : 'pending';
      case 'r15_boss':
        return stats.bossReported ? 'done' : allTechDone ? 'pending' : null;
      default:
        return null;
    }
  };

  const activeTicket = activeTicketId
    ? activeTickets.find((ticket) => ticket.id === activeTicketId) ?? null
    : null;
  const isNightClock = timeOfDayMode === 'malam' || clockLabel.includes('Malam');
  const isDuskClock = timeOfDayMode === 'sore' || clockLabel.includes('Sore');
  const isDawnClock = timeOfDayMode === 'pagi' || clockLabel.includes('Pagi');
  const timeModeLabel =
    timeOfDayMode === 'auto'
      ? 'Auto'
      : timeOfDayMode === 'pagi'
        ? 'Pagi'
        : timeOfDayMode === 'siang'
          ? 'Siang'
          : timeOfDayMode === 'sore'
            ? 'Sore'
            : 'Malam';

  const emoteOptions: { id: CharacterEmoteId; label: string; icon: React.ReactNode }[] = [
    { id: 'wave', label: 'Lambaikan', icon: <Hand className="h-3.5 w-3.5 text-amber-300" /> },
    { id: 'chill', label: 'Santai', icon: <Smile className="h-3.5 w-3.5 text-sky-300" /> },
    { id: 'coffee', label: 'Ngopi', icon: <Coffee className="h-3.5 w-3.5 text-orange-300" /> },
    { id: 'cheer', label: 'Hore', icon: <PartyPopper className="h-3.5 w-3.5 text-pink-300" /> },
  ];

  if (photoMode && stats.phase === 'playing') {
    return (
      <>
        {/* Subtle viewfinder corner brackets */}
        <div className="pointer-events-none fixed inset-4 z-20 sm:inset-7">
          <div className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-white/45" />
          <div className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-white/45" />
          <div className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-white/45" />
          <div className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-white/45" />
        </div>

        {/* Minimal floating shutter & pose bar */}
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex flex-col items-center gap-2 px-3">
          {notice && (
            <div className="rounded-md border border-slate-700/80 bg-[#0b1017]/90 px-3 py-1 text-[11px] font-medium text-sky-200 backdrop-blur-sm">
              {notice}
            </div>
          )}
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-xl border border-slate-700/80 bg-[#0b1017]/88 p-1.5 shadow-2xl backdrop-blur-md">
            {onTriggerEmote && (
              <div className="flex items-center gap-1 pr-1 sm:border-r sm:border-slate-700/80 sm:pr-1.5">
                {emoteOptions.map((em) => {
                  const active = stats.activeEmote === em.id;
                  return (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => onTriggerEmote(em.id)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                          : 'border-slate-800 bg-[#0e141f] text-slate-300 hover:border-slate-600 hover:text-white'
                      }`}
                    >
                      {em.icon}
                      <span className="hidden sm:inline">{em.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {onCapturePhoto && (
              <button
                type="button"
                onClick={onCapturePhoto}
                className="inline-flex items-center gap-1.5 rounded-md bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Ambil Foto</span>
              </button>
            )}
            {onTogglePhotoMode && (
              <button
                type="button"
                onClick={onTogglePhotoMode}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#0e141f] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </button>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Top Bar (Ultra-Compact Single Row on Mobile, Full Toolbar on Desktop) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-1.5 border-b border-slate-800/90 bg-[#090d14]/92 px-2 py-1.5 backdrop-blur-sm md:gap-2 md:px-4 md:py-2">
        <div className="pointer-events-auto flex min-w-0 items-center gap-1.5 text-xs md:gap-2">
          <div className="flex items-center gap-1.5 font-semibold tracking-tight text-slate-100">
            <Monitor className="h-3.5 w-3.5 shrink-0 text-sky-400 md:h-4 md:w-4" />
            <span className="hidden truncate text-[11px] sm:inline sm:text-xs">NetOps 10R</span>
          </div>
          <span className="hidden text-slate-700 xl:inline" aria-hidden="true">·</span>
          <div className="hidden items-center gap-1.5 text-slate-300 xl:flex">
            <MapPin className="h-3.5 w-3.5 text-sky-400" />
            <span className="max-w-[140px] truncate">{ROOM_LABELS[stats.currentRoom]}</span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setDayMenuOpen((o) => !o)}
              title="Mode Hari & Event Kantor"
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-1 text-[10.5px] font-medium transition-colors sm:px-2 ${
                isBatikFriday
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                  : 'border-slate-800 bg-[#0e141f] text-slate-200 hover:border-slate-700 hover:text-white'
              }`}
            >
              <CalendarDays
                className={`h-3.5 w-3.5 ${isBatikFriday ? 'text-amber-300' : 'text-sky-300'}`}
              />
              <span className="font-mono-tabular whitespace-nowrap">
                <span className="md:hidden">H{dayNumber}</span>
                <span className="hidden md:inline">
                  Hari {dayNumber} · {weekdayLabel}
                </span>
              </span>
              {isBatikFriday && (
                <span className="hidden text-[9.5px] font-semibold text-amber-300 lg:inline">
                  · Batik
                </span>
              )}
            </button>
            {dayMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-25"
                  onClick={() => setDayMenuOpen(false)}
                />
                <div className="absolute left-0 top-full z-30 mt-1.5 w-52 rounded-lg border border-slate-700/90 bg-[#0b1017]/98 p-1.5 shadow-2xl backdrop-blur-md">
                  <div className="border-b border-slate-800 px-2 py-1 text-[10.5px] text-slate-400">
                    Hari ke-{dayNumber} ·{' '}
                    <span className="font-semibold text-slate-100">{weekdayLabel}</span>
                    {isBatikFriday && (
                      <div className="mt-0.5 text-[10px] text-amber-300">
                        Jumat Batik aktif hari ini
                      </div>
                    )}
                  </div>
                  <div className="mt-1 space-y-0.5 text-xs">
                    {onNextDayManual && (
                      <button
                        type="button"
                        onClick={() => {
                          setDayMenuOpen(false);
                          onNextDayManual();
                        }}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-slate-200 hover:bg-slate-800"
                      >
                        <Sunrise className="h-3.5 w-3.5 text-amber-300" />
                        <span>Lanjut Hari Berikutnya</span>
                      </button>
                    )}
                    {onTriggerPowerOutage && !powerOutageActive && (
                      <button
                        type="button"
                        onClick={() => {
                          setDayMenuOpen(false);
                          onTriggerPowerOutage();
                        }}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-orange-200 hover:bg-slate-800"
                      >
                        <Zap className="h-3.5 w-3.5 text-orange-400" />
                        <span>Simulasi Mati Listrik</span>
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {onCycleTimeMode && (
            <button
              type="button"
              onClick={onCycleTimeMode}
              title={`Ganti Waktu Dunia (${timeModeLabel}) · Klik untuk siklus Auto/Pagi/Siang/Sore/Malam`}
              className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0e141f] px-1.5 py-1 text-[10.5px] font-medium text-slate-200 transition-colors hover:border-amber-400/50 hover:text-amber-200 sm:px-2"
            >
              {isNightClock ? (
                <Moon className="h-3.5 w-3.5 text-indigo-300" />
              ) : isDuskClock ? (
                <Sunset className="h-3.5 w-3.5 text-amber-400" />
              ) : isDawnClock ? (
                <Sunrise className="h-3.5 w-3.5 text-amber-300" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-sky-300" />
              )}
              <span className="font-mono-tabular whitespace-nowrap">
                <span className="sm:hidden">{clockLabel.split(' · ')[0]}</span>
                <span className="hidden sm:inline">{clockLabel}</span>
              </span>
              {timeOfDayMode !== 'auto' && (
                <span className="hidden rounded bg-slate-800 px-1 text-[9px] text-amber-300 md:inline">
                  {timeModeLabel}
                </span>
              )}
            </button>
          )}

          {onToggleWeather && (
            <button
              type="button"
              onClick={onToggleWeather}
              title="Ubah Cuaca (Cerah / Hujan Deras)"
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-1 text-[10.5px] font-medium transition-colors sm:px-2 ${
                weatherMode === 'hujan'
                  ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                  : 'border-slate-800 bg-[#0e141f] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              {weatherMode === 'hujan' ? (
                <CloudRain className="h-3.5 w-3.5 text-sky-300" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-300" />
              )}
              <span className="hidden sm:inline">
                {weatherMode === 'hujan' ? 'Hujan' : 'Cerah'}
              </span>
            </button>
          )}

          {stats.phase === 'playing' && (
            <button
              type="button"
              onClick={() => {
                onDismissEveningHomePrompt?.();
                onWalkToRoom('home');
              }}
              title="Klik Home untuk berjalan pulang ke Rumah Mbak IT"
              aria-label="Home · Jalan ke Rumah"
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-1 text-[10.5px] font-medium transition-colors sm:px-2 ${
                stats.currentRoom === 'home'
                  ? 'border-pink-400/60 bg-pink-500/20 text-pink-200'
                  : eveningHomePrompt
                    ? 'border-amber-400/80 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30'
                    : 'border-slate-800 bg-[#0e141f] text-slate-200 hover:border-pink-400/50 hover:text-pink-200'
              }`}
            >
              <Home className="h-3.5 w-3.5 text-pink-300" />
              <span>Home</span>
            </button>
          )}
        </div>

        {/* Multi-Side & 3rd/1st Person POV Switcher */}
        <div className="pointer-events-auto flex items-center gap-0.5 rounded-md border border-slate-800 bg-[#0e141f] p-0.5">
          <span className="hidden items-center gap-1 px-2 text-[11px] text-slate-500 xl:inline-flex">
            <Camera className="h-3.5 w-3.5" />
            POV:
          </span>
          {CAMERA_ANGLES.map((angle) => {
            const active = cameraAngle === angle.id;
            return (
              <button
                key={angle.id}
                type="button"
                onClick={() => onSelectAngle(angle.id)}
                className={`whitespace-nowrap rounded px-1.5 py-1 text-[10px] font-medium transition-colors sm:px-2 md:px-2.5 md:text-[11px] ${
                  active
                    ? 'border border-sky-500/40 bg-sky-500/20 text-sky-300'
                    : 'border border-transparent text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                }`}
              >
                <span className="mr-1 hidden font-mono-tabular text-[10px] opacity-70 md:inline">
                  [{angle.shortcut}]
                </span>
                <span className="lg:hidden">{angle.shortLabel}</span>
                <span className="hidden lg:inline">{angle.label}</span>
              </button>
            );
          })}
          {onAdjustZoom && cameraAngle !== 'first_person' && (
            <div className="ml-0.5 flex items-center gap-0.5 border-l border-slate-700/80 pl-1">
              <button
                type="button"
                onClick={() => onAdjustZoom(0.35)}
                title="Perluas Pandangan (Zoom Out)"
                aria-label="Perluas Pandangan"
                className="rounded px-1.5 py-1 text-slate-300 transition-colors hover:bg-slate-800 hover:text-sky-300"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onAdjustZoom(-0.35)}
                title="Perdekat Pandangan (Zoom In)"
                aria-label="Perdekat Pandangan"
                className="rounded px-1.5 py-1 text-slate-300 transition-colors hover:bg-slate-800 hover:text-sky-300"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1 md:gap-1.5">
          <div
            className="hidden items-center gap-1.5 rounded-md border border-emerald-500/35 bg-[#0e141f] px-2 py-1 text-[11px] text-emerald-300 xl:flex"
            title="Saldo Dompet / Gaji & Honor Tiket"
          >
            <Wallet className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-mono-tabular font-semibold">
              {formatRupiah(minimarketWallet)}
            </span>
          </div>

          {onToggleTicketInbox && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onToggleTicketInbox();
              }}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                ticketInboxOpen
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : activeTickets.length > 0
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                    : 'border-slate-800 bg-[#0e141f] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
              aria-label="Tiket Gangguan & Chat Karyawan"
              title="Tiket Gangguan & Chat Karyawan"
            >
              <Bell className={`h-3.5 w-3.5 ${activeTickets.length > 0 ? 'text-amber-300' : 'text-slate-400'}`} />
              <span className="hidden sm:inline">Tiket</span>
              {activeTickets.length > 0 && (
                <span className="rounded bg-amber-400 px-1 font-mono-tabular text-[10px] font-bold text-slate-950">
                  {activeTickets.length}
                </span>
              )}
            </button>
          )}

          <div className="hidden items-center gap-1.5 rounded-md border border-slate-800 bg-[#0e141f] px-2 py-1 text-[11px] text-slate-300 2xl:flex">
            <span className="text-slate-400">Tugas</span>
            <span className="font-mono-tabular font-semibold text-sky-300">
              {completedCount}/{tasks.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="rounded-md border border-slate-800 bg-[#0e141f] p-1.5 text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
            aria-label={muted ? 'Nyalakan Audio' : 'Bisukan Audio'}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5 md:h-4 md:w-4" /> : <Volume2 className="h-3.5 w-3.5 md:h-4 md:w-4" />}
          </button>

          {/* Compact Mobile Menu Toggle (< lg) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors lg:hidden ${
              mobileMenuOpen
                ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                : 'border-slate-800 bg-[#0e141f] text-slate-300 hover:text-white'
            }`}
            aria-label="Menu Alat & Pengaturan"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">Menu</span>
          </button>

          {/* Desktop Full Action Buttons (lg+) */}
          {stats.phase === 'playing' && (
            <button
              type="button"
              onClick={onRestart}
              className="hidden rounded-md border border-slate-800 bg-[#0e141f] p-1.5 text-slate-300 transition-colors hover:border-slate-700 hover:text-white lg:inline-flex"
              aria-label="Reset Sesi"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}

          {onOpenDecorShop && stats.phase === 'playing' && (
            <button
              type="button"
              onClick={onOpenDecorShop}
              className="hidden items-center gap-1 rounded-md border border-slate-800 bg-[#0e141f] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-pink-400/60 hover:text-pink-200 whitespace-nowrap shrink-0 lg:inline-flex"
              aria-label="Toko Dekorasi dan Upgrade Rumah"
              title="Toko Dekorasi & Upgrade Rumah / Skuter"
            >
              <Palette className="h-3.5 w-3.5 text-pink-300" />
              <span>Dekor</span>
            </button>
          )}

          {onTogglePhotoMode && stats.phase === 'playing' && (
            <button
              type="button"
              onClick={onTogglePhotoMode}
              className="hidden items-center gap-1 rounded-md border border-slate-800 bg-[#0e141f] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/60 hover:text-sky-200 whitespace-nowrap shrink-0 lg:inline-flex"
              aria-label="Mode Foto tanpa HUD"
              title="Mode Foto tanpa HUD"
            >
              <Camera className="h-3.5 w-3.5 text-sky-300" />
              <span>Foto</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenInternetSettings}
            className="hidden items-center gap-1 rounded-md border border-slate-800 bg-[#0e141f] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-500/60 hover:text-sky-300 whitespace-nowrap shrink-0 lg:inline-flex"
            aria-label="Setting Internet & Wi-Fi"
          >
            <Globe className="h-3.5 w-3.5 text-sky-400" />
            <span>Setting Internet</span>
          </button>

          {(stats.phase !== 'ready' || customizerOpen) && (
            <button
              type="button"
              onClick={onToggleCustomizer}
              className={`hidden items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 lg:inline-flex ${
                customizerOpen
                  ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                  : 'border-slate-800 bg-[#0e141f] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
              aria-label="Ubah Kostum dan Karakter Teknisi"
            >
              <Shirt className="h-3.5 w-3.5 text-sky-400" />
              <span>Ubah Kostum</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleNotepad}
            className={`hidden items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 lg:inline-flex ${
              notepadOpen
                ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                : 'border-slate-800 bg-[#0e141f] text-slate-300 hover:border-slate-700 hover:text-white'
            }`}
            aria-label="Atur Posisi Orang via Notepad"
          >
            <FileText className="h-3.5 w-3.5 text-sky-400" />
            <span>Notepad</span>
          </button>

          {onToggleOfficeRoof && (
            <button
              type="button"
              onClick={onToggleOfficeRoof}
              className={`hidden items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 lg:inline-flex ${
                showOfficeRoof
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-slate-800 bg-[#0e141f] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
              aria-label="Tampilkan atau Sembunyikan Atap Kantor"
              title="Tampilkan / Sembunyikan Atap Kantor & Rumah"
            >
              <Building2 className="h-3.5 w-3.5 text-amber-400" />
              <span>Atap</span>
            </button>
          )}

          {onToggleFollowCursor && (
            <button
              type="button"
              onClick={onToggleFollowCursor}
              className={`hidden items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 lg:inline-flex ${
                followCursorEnabled
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-slate-800 bg-[#0e141f] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
              aria-label="Aktifkan atau Nonaktifkan Ikuti Kursor Mouse"
              title="Gerak Otomatis Mengikuti Kursor Mouse"
            >
              <MousePointer2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Kursor</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenGdd}
            className="hidden items-center gap-1 rounded-md border border-slate-800 bg-[#0e141f] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white whitespace-nowrap shrink-0 lg:inline-flex"
          >
            <BookOpen className="h-3.5 w-3.5 text-sky-400" />
            <span>GDD</span>
          </button>

          <button
            type="button"
            onClick={onBackToTitle}
            className="hidden items-center gap-1 rounded-md border border-slate-800 bg-[#0e141f] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white whitespace-nowrap shrink-0 lg:inline-flex"
            aria-label="Kembali ke Judul Game"
            title="Kembali ke Layar Judul"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
            <span>Judul</span>
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Tools Menu (< lg) */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-25 bg-slate-950/35 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed right-2.5 top-11 z-30 w-56 rounded-xl border border-slate-700/90 bg-[#0b1017]/96 p-1.5 shadow-2xl backdrop-blur-md lg:hidden">
            <div className="border-b border-slate-800 px-2.5 py-1.5 text-[11px] text-slate-400">
              <div>
                Lokasi: <span className="font-medium text-sky-300">{ROOM_LABELS[stats.currentRoom]}</span>
              </div>
              <div className="mt-0.5 flex items-center justify-between text-[10.5px]">
                <span className="text-slate-400">Saldo Dompet</span>
                <span className="font-mono-tabular font-semibold text-emerald-300">
                  {formatRupiah(minimarketWallet)}
                </span>
              </div>
            </div>
            <div className="mt-1 space-y-0.5 text-xs">
              {stats.phase === 'playing' && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onDismissEveningHomePrompt?.();
                    onWalkToRoom('home');
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-pink-200 hover:bg-slate-800/80"
                >
                  <Home className="h-3.5 w-3.5 text-pink-300" />
                  <span>Home · Jalan ke Rumah</span>
                </button>
              )}
              {onOpenDecorShop && stats.phase === 'playing' && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenDecorShop();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-pink-200 hover:bg-slate-800/80"
                >
                  <Palette className="h-3.5 w-3.5 text-pink-300" />
                  <span>Toko Dekor &amp; Upgrade</span>
                </button>
              )}
              {onTogglePhotoMode && stats.phase === 'playing' && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onTogglePhotoMode();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sky-200 hover:bg-slate-800/80"
                >
                  <Camera className="h-3.5 w-3.5 text-sky-300" />
                  <span>Mode Foto (Tanpa HUD)</span>
                </button>
              )}
              {onNextDayManual && stats.phase === 'playing' && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNextDayManual();
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
                >
                  <span className="flex items-center gap-2">
                    <CalendarDays className="h-3.5 w-3.5 text-amber-300" />
                    <span>Ganti Hari</span>
                  </span>
                  <span className="font-mono-tabular text-[10px] text-amber-300">
                    H{dayNumber} · {weekdayLabel}
                  </span>
                </button>
              )}
              {onTriggerPowerOutage && !powerOutageActive && stats.phase === 'playing' && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onTriggerPowerOutage();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-orange-200 hover:bg-slate-800/80"
                >
                  <Zap className="h-3.5 w-3.5 text-orange-400" />
                  <span>Simulasi Mati Listrik</span>
                </button>
              )}
              {onToggleTicketInbox && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onToggleTicketInbox();
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
                >
                  <span className="flex items-center gap-2">
                    <Bell className="h-3.5 w-3.5 text-amber-300" />
                    <span>Tiket &amp; Chat Staf</span>
                  </span>
                  <span className="font-mono-tabular text-[10px] text-amber-300">
                    {activeTickets.length} aktif
                  </span>
                </button>
              )}
              {onCycleTimeMode && (
                <button
                  type="button"
                  onClick={onCycleTimeMode}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-amber-300" />
                    <span>Waktu Dunia</span>
                  </span>
                  <span className="font-mono-tabular text-[10px] text-amber-300">
                    {timeModeLabel}
                  </span>
                </button>
              )}
              {onToggleWeather && (
                <button
                  type="button"
                  onClick={onToggleWeather}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
                >
                  <span className="flex items-center gap-2">
                    <CloudRain className="h-3.5 w-3.5 text-sky-300" />
                    <span>Cuaca Luar</span>
                  </span>
                  <span className="font-mono-tabular text-[10px] text-sky-300">
                    {weatherMode === 'hujan' ? 'HUJAN' : 'CERAH'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenInternetSettings();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
              >
                <Globe className="h-3.5 w-3.5 text-sky-400" />
                <span>Setting Internet &amp; Wi-Fi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCli();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
              >
                <Terminal className="h-3.5 w-3.5 text-sky-400" />
                <span>Terminal CLI</span>
              </button>
              {(stats.phase !== 'ready' || customizerOpen) && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onToggleCustomizer();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
                >
                  <Shirt className="h-3.5 w-3.5 text-sky-400" />
                  <span>Ubah Kostum Teknisi</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onToggleNotepad();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
              >
                <FileText className="h-3.5 w-3.5 text-sky-400" />
                <span>Notepad Posisi Orang</span>
              </button>
              {onToggleOfficeRoof && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onToggleOfficeRoof();
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-amber-400" />
                    <span>Atap Gedung</span>
                  </span>
                  <span className="font-mono-tabular text-[10px] text-amber-300">
                    {showOfficeRoof ? 'ON' : 'AUTO'}
                  </span>
                </button>
              )}
              {onToggleFollowCursor && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onToggleFollowCursor();
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
                >
                  <span className="flex items-center gap-2">
                    <MousePointer2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Ikuti Kursor</span>
                  </span>
                  <span className="font-mono-tabular text-[10px] text-emerald-300">
                    {followCursorEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>
              )}
              {isPortraitViewport && onToggleLandscapeLock && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onToggleLandscapeLock();
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
                >
                  <span className="flex items-center gap-2">
                    <Smartphone className={`h-3.5 w-3.5 ${landscapeLockEnabled ? 'rotate-90 text-sky-400' : 'text-slate-400'}`} />
                    <span>Orientasi Layar</span>
                  </span>
                  <span className="font-mono-tabular text-[10px] text-sky-300">
                    {landscapeLockEnabled ? 'LANSKAP' : 'POTRET'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  requestFullscreenMode();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
              >
                <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Layar Penuh</span>
              </button>
              {stats.phase === 'playing' && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onRestart();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
                  <span>Reset Sesi</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenGdd();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 hover:bg-slate-800/80"
              >
                <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                <span>Dokumentasi GDD</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onBackToTitle();
                }}
                className="flex w-full items-center gap-2 rounded-lg border-t border-slate-800 px-2.5 py-2 pt-2 text-left text-slate-300 hover:bg-slate-800/80"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
                <span>Kembali ke Judul</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Staff Chat & Live Incident Ticket Inbox Popover */}
      {ticketInboxOpen && stats.phase === 'playing' && onToggleTicketInbox && (
        <>
          <div
            className="fixed inset-0 z-25 bg-slate-950/35"
            onClick={onToggleTicketInbox}
          />
          <div className="fixed right-2.5 top-11 z-30 w-[min(calc(var(--app-vw,100vw)-1.25rem),340px)] rounded-xl border border-slate-700/90 bg-[#0b1017]/96 p-3 shadow-2xl backdrop-blur-md lg:right-4 lg:top-14">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-amber-300" />
                <div>
                  <div className="text-xs font-semibold text-slate-100">
                    Tiket &amp; Chat Karyawan
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Selesaikan laporan gangguan untuk dapat honor langsung · {solvedTicketCount} selesai
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleTicketInbox}
                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Tutup Kotak Masuk Tiket"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-2.5 max-h-[min(calc(var(--app-vh,100dvh)*0.58),340px)] space-y-2 overflow-y-auto pr-0.5">
              {activeTickets.length === 0 ? (
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-center text-[11px] text-slate-400">
                  Belum ada tiket baru saat ini. Chat gangguan karyawan masuk otomatis saat jam kerja!
                </div>
              ) : (
                activeTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="rounded-lg border border-amber-500/35 bg-slate-900/80 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold text-amber-200">
                        {ticket.senderName}
                      </span>
                      <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-emerald-300">
                        +{formatRupiah(ticket.rewardRp)}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[10px] font-mono-tabular text-sky-400">
                      {ticket.roomLabel} · {ticket.title}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                      “{ticket.message}”
                    </p>
                    <div className="mt-2 flex items-center gap-1.5">
                      {onSelectTicket && (
                        <button
                          type="button"
                          onClick={() => onSelectTicket(ticket.id)}
                          className="flex-1 rounded-md bg-amber-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-amber-300"
                        >
                          Jawab Tiket
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onToggleTicketInbox();
                          onWalkToRoom(ticket.room);
                        }}
                        className="rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-sky-300"
                      >
                        Datangi
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* Top-Center Event Banners, Evening Go-Home Prompt & Solo Mart Bag Quick-Use */}
      {stats.phase === 'playing' &&
        !zoomActive &&
        !customizerOpen &&
        !notepadOpen &&
        (powerOutageActive ||
          lunchRushActive ||
          (isBatikFriday && batikBannerVisible) ||
          (eveningHomePrompt && stats.currentRoom !== 'home') ||
          (totalBagConsumables > 0 && Boolean(onConsumeBagItem))) && (
          <div className="pointer-events-none fixed left-1/2 top-[3.1rem] z-20 flex max-w-[min(calc(var(--app-vw,100vw)-1rem),470px)] -translate-x-1/2 flex-col items-center gap-1.5 sm:top-12 lg:top-14">
            {powerOutageActive && (
              <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-orange-500/80 bg-[#1a0d0a]/95 px-2.5 py-1.5 shadow-2xl backdrop-blur-md md:gap-2.5 md:px-3">
                <Zap className="h-4 w-4 shrink-0 text-orange-400" />
                <div className="min-w-0 flex-1 text-left">
                  <div className="truncate text-[11px] font-semibold text-orange-200 md:text-xs">
                    Mati Listrik di Kantor!
                  </div>
                  <div className="truncate text-[10px] text-orange-100/80">
                    {stats.nearServerUps
                      ? 'Kamu sudah dekat UPS/Genset R.01 · Nyalakan sekarang!'
                      : 'Nyalakan UPS/Genset di Ruang Server (R.01) untuk +Rp 60rb'}
                  </div>
                </div>
                {stats.nearServerUps && onRestorePowerUps ? (
                  <button
                    type="button"
                    onClick={onRestorePowerUps}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-orange-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-orange-300 whitespace-nowrap"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    <span>Nyalakan UPS (+Rp 60rb)</span>
                  </button>
                ) : onWalkToServerUps ? (
                  <button
                    type="button"
                    onClick={onWalkToServerUps}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-orange-500/90 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-orange-400 whitespace-nowrap"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Ke R.01</span>
                  </button>
                ) : null}
              </div>
            )}

            {isBatikFriday && batikBannerVisible && (
              <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-amber-400/60 bg-[#15110a]/95 px-2.5 py-1.5 shadow-xl backdrop-blur-md md:px-3">
                <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                <div className="min-w-0 flex-1 truncate text-[11px] text-amber-100">
                  <span className="font-semibold text-amber-300">Jumat Batik</span>
                  <span className="text-slate-300"> · Seluruh karyawan mengenakan batik Solo</span>
                </div>
                {onDismissBatikBanner && (
                  <button
                    type="button"
                    onClick={onDismissBatikBanner}
                    className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    aria-label="Tutup Info Jumat Batik"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            {lunchRushActive && !powerOutageActive && (
              <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-emerald-400/45 bg-[#0b1017]/92 px-2.5 py-1 text-[11px] text-emerald-100 shadow-lg backdrop-blur-sm">
                <Utensils className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                <span className="truncate">
                  <span className="font-semibold text-emerald-300">Jam Makan Siang</span> · Karyawan menuju Pantry &amp; Solo Mart 24J
                </span>
              </div>
            )}

            {eveningHomePrompt && stats.currentRoom !== 'home' && (
              <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-amber-400/65 bg-[#0b1017]/95 px-2.5 py-1.5 shadow-2xl backdrop-blur-md md:gap-2.5 md:px-3">
                <Sunset className="h-4 w-4 shrink-0 text-amber-300" />
                <div className="min-w-0 flex-1 text-left">
                  <div className="truncate text-[11px] font-semibold text-amber-200 md:text-xs">
                    Saatnya Pulang ke Rumah
                  </div>
                  <div className="truncate text-[10px] text-slate-300">
                    Menjelang malam, karyawan pulang. Klik Home untuk pulang!
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDismissEveningHomePrompt?.();
                    onWalkToRoom('home');
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-amber-300 whitespace-nowrap"
                >
                  <Home className="h-3.5 w-3.5" />
                  <span>Home</span>
                </button>
                {onDismissEveningHomePrompt && (
                  <button
                    type="button"
                    onClick={onDismissEveningHomePrompt}
                    className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    aria-label="Tutup Notifikasi Pulang"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            {totalBagConsumables > 0 && onConsumeBagItem && (
              <div className="pointer-events-auto flex items-center rounded-lg border border-slate-700/90 bg-[#0b1017]/92 px-2 py-1 shadow-xl backdrop-blur-sm">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setBagMenuOpen((open) => !open)}
                    className={`inline-flex items-center rounded px-2.5 py-0.5 text-[10.5px] font-medium transition-colors whitespace-nowrap ${
                      bagMenuOpen
                        ? 'border border-emerald-400 bg-emerald-500/25 text-emerald-100'
                        : 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    }`}
                    title="Ambil Makanan / Minuman dari Tas Belanja Solo Mart"
                  >
                    <span>Tas ({totalBagConsumables})</span>
                  </button>

                  {bagMenuOpen && (
                    <div className="absolute left-1/2 top-7 z-30 w-60 -translate-x-1/2 rounded-lg border border-slate-700 bg-[#0b1017]/98 p-2 shadow-2xl">
                      <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10.5px] font-semibold text-emerald-300">
                        <span>Bekal dari Solo Mart</span>
                        <button
                          type="button"
                          onClick={() => setBagMenuOpen(false)}
                          className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="max-h-44 space-y-1 overflow-y-auto pr-0.5">
                        {bagConsumables.map(({ product, qty, action }) => (
                          <div
                            key={product.id}
                            className="flex items-center justify-between gap-2 rounded border border-slate-800/80 bg-slate-900/70 px-2 py-1 text-[10.5px]"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-medium text-slate-100">{product.name}</div>
                              <div className="font-mono-tabular text-[9.5px] text-slate-400">
                                Stok: {qty}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setBagMenuOpen(false);
                                onConsumeBagItem(product.id);
                              }}
                              className="shrink-0 rounded bg-emerald-400 px-2 py-0.5 text-[10px] font-semibold text-slate-950 hover:bg-emerald-300"
                            >
                              {action === 'drink' ? 'Minum' : 'Makan'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

      {/* First-Person Center Reticle */}
      {stats.phase === 'playing' && cameraAngle === 'first_person' && !zoomActive && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div
            className={`h-1.5 w-1.5 rounded-sm transition-transform duration-150 ${
              hoveredTarget ? 'scale-150 bg-sky-400' : 'bg-slate-400/50'
            }`}
          />
        </div>
      )}

      {/* Left-Side Compact Case Study Checklist */}
      {stats.phase === 'playing' && !zoomActive && !customizerOpen && !notepadOpen && (
        <aside className="pointer-events-none fixed left-2 top-12 z-20 flex items-start gap-1.5 lg:left-4 lg:top-14">
          {!checklistCollapsed && (
            <>
              {isCompactViewport && (
                <div
                  className="pointer-events-auto fixed inset-0 z-20 bg-slate-950/30"
                  onClick={() => setChecklistCollapsed(true)}
                />
              )}
              <div
                className={`pointer-events-auto z-30 flex flex-col overflow-hidden rounded-lg border border-slate-700/90 bg-[#0b1017]/95 p-2 shadow-2xl ${
                  isCompactViewport
                    ? 'w-[min(calc(var(--app-vw,100vw)-1rem),232px)] max-h-[min(calc(var(--app-vh,100dvh)*0.48),calc(var(--app-vh,100dvh)-4rem))]'
                    : 'w-56 max-h-[min(calc(var(--app-vh,100dvh)*0.56),calc(var(--app-vh,100dvh)-5rem))]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-1">
                  <span className="text-[10.5px] font-semibold text-slate-200">
                    Studi Kasus
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-tabular text-[10.5px] font-semibold text-sky-400">
                      {completedCount}/{tasks.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setChecklistCollapsed(true)}
                      className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                      aria-label="Tutup Daftar Tugas"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="h-1 w-full overflow-hidden rounded bg-slate-800">
                  <div
                    className="h-full bg-sky-400 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Compact Category Tabs */}
                <div className="mt-1.5 grid grid-cols-2 gap-1 rounded border border-slate-800 bg-[#070a0f] p-0.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setTaskTab('infra')}
                    className={`rounded px-1.5 py-0.5 font-medium transition-colors whitespace-nowrap ${
                      taskTab === 'infra'
                        ? 'bg-sky-500/20 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Infra ({infraDoneCount}/{infraTasks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTaskTab('pc')}
                    className={`rounded px-1.5 py-0.5 font-medium transition-colors whitespace-nowrap ${
                      taskTab === 'pc'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    PC &amp; Atasan ({pcAndBossDoneCount}/{pcAndBossTasks.length})
                  </button>
                </div>

                {/* Single-line compact task rows */}
                <div className="mt-1 flex-1 divide-y divide-slate-800/60 overflow-y-auto pr-0.5">
                  {visibleTasks.map((task) => {
                    const isBossReady = task.id === 'boss' && allTechDone && !task.done;
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => {
                          onWalkToTarget(task.targetId);
                          if (isCompactViewport) setChecklistCollapsed(true);
                        }}
                        className={`group flex w-full items-center justify-between gap-1.5 py-1 text-left text-[10.5px] transition-colors hover:bg-slate-800/45 ${
                          isBossReady ? 'rounded bg-amber-500/10 px-1' : 'px-0.5'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span
                            className={`flex h-3 w-3 shrink-0 items-center justify-center rounded border ${
                              task.done
                                ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-400'
                                : isBossReady
                                  ? 'border-amber-400 bg-amber-500/20 text-transparent'
                                  : 'border-slate-700 bg-slate-900 text-transparent group-hover:border-sky-500/60'
                            }`}
                          >
                            <Check className="h-2 w-2" />
                          </span>
                          <span
                            className={`truncate ${
                              task.done
                                ? 'text-slate-500 line-through'
                                : isBossReady
                                  ? 'font-semibold text-amber-200'
                                  : 'text-slate-200 group-hover:text-sky-300'
                            }`}
                          >
                            {task.label}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono-tabular text-[9.5px] text-slate-500 group-hover:text-sky-400">
                          {task.room}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {allTechDone && !stats.bossReported && taskTab === 'infra' && (
                  <button
                    type="button"
                    onClick={() => {
                      onWalkToTarget('boss_report');
                      if (isCompactViewport) setChecklistCollapsed(true);
                    }}
                    className="mt-1 flex w-full items-center justify-between rounded border border-amber-400/45 bg-amber-500/10 px-1.5 py-1 text-[10px] font-medium text-amber-200 hover:bg-amber-500/20"
                  >
                    <span className="truncate">Semua selesai · Lapor ke Atasan</span>
                    <span className="shrink-0 font-mono-tabular text-[9.5px]">R.15 →</span>
                  </button>
                )}

                <div className="mt-1.5 grid grid-cols-2 gap-1 border-t border-slate-800/80 pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (isCompactViewport) setChecklistCollapsed(true);
                      onOpenInternetSettings();
                    }}
                    className="flex items-center justify-center gap-1 rounded border border-sky-500/40 bg-sky-500/10 px-1.5 py-1 text-[10px] font-medium text-sky-300 transition-colors hover:bg-sky-500/20 whitespace-nowrap shrink-0"
                  >
                    <Globe className="h-3 w-3" />
                    Internet
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isCompactViewport) setChecklistCollapsed(true);
                      onOpenCli();
                    }}
                    className="flex items-center justify-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[10px] font-medium text-slate-200 transition-colors hover:border-sky-500/50 hover:text-sky-300 whitespace-nowrap shrink-0"
                  >
                    <Terminal className="h-3 w-3 text-sky-400" />
                    CLI
                  </button>
                </div>
              </div>
            </>
          )}

          {checklistCollapsed && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setRoomsCollapsed(true);
                setChecklistCollapsed(false);
              }}
              className="pointer-events-auto inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0b1017]/92 px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100"
              aria-label="Tampilkan Daftar Tugas"
            >
              <span className="font-mono-tabular text-sky-400">
                Tugas {completedCount}/{tasks.length}
              </span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </aside>
      )}

      {/* Right-Side Compact 16-Room Navigator */}
      {stats.phase === 'playing' && !customizerOpen && !notepadOpen && !zoomActive && (
        <aside className="pointer-events-none fixed right-2 top-12 z-20 flex items-start gap-1.5 lg:right-4 lg:top-14">
          {roomsCollapsed && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (isCompactViewport) setChecklistCollapsed(true);
                setRoomsCollapsed(false);
              }}
              className="pointer-events-auto inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0b1017]/92 px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100"
              aria-label="Tampilkan Peta 16 Ruangan"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <Compass className="h-3.5 w-3.5 text-sky-400" />
              <span>16 Ruang</span>
            </button>
          )}

          {!roomsCollapsed && (
            <>
              {isCompactViewport && (
                <div
                  className="pointer-events-auto fixed inset-0 z-20 bg-slate-950/30"
                  onClick={() => setRoomsCollapsed(true)}
                />
              )}
              <div
                className={`pointer-events-auto z-30 flex flex-col overflow-hidden rounded-lg border border-slate-700/90 bg-[#0b1017]/95 p-2.5 shadow-2xl ${
                  isCompactViewport
                    ? 'w-[min(calc(var(--app-vw,100vw)-1rem),248px)] max-h-[min(calc(var(--app-vh,100dvh)*0.58),calc(var(--app-vh,100dvh)-4.25rem))]'
                    : 'w-56 max-h-[calc(var(--app-vh,100dvh)-5rem)]'
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5 text-[11px] font-semibold text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Compass className="h-3.5 w-3.5 text-sky-400" />
                    <span>16 Ruangan</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setRoomsCollapsed(true)}
                    className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    aria-label="Tutup Daftar Ruangan"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-1.5 grid flex-1 grid-cols-1 gap-0.5 overflow-y-auto pr-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      onWalkToRoom('outdoor');
                      if (isCompactViewport) setRoomsCollapsed(true);
                    }}
                    className={`mb-1 flex items-center justify-between gap-1.5 rounded border px-2 py-1 text-left text-[11px] transition-colors ${
                      stats.currentRoom === 'outdoor'
                        ? 'border-emerald-400/50 bg-emerald-500/15 font-semibold text-emerald-300'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Trees className="h-3 w-3 shrink-0 text-emerald-400" />
                      <span className="truncate">Luar Gedung · Jalan Raya</span>
                    </span>
                    <span className="shrink-0 font-mono-tabular text-[9px] text-emerald-300">
                      OUT
                    </span>
                  </button>
                  {OFFICE_ROOMS.map((rm) => {
                    const isCurrent = stats.currentRoom === rm.id;
                    const badge = getRoomTaskBadge(rm.id);
                    return (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => {
                          onWalkToRoom(rm.id);
                          if (isCompactViewport) setRoomsCollapsed(true);
                        }}
                        className={`flex items-center justify-between gap-1.5 rounded px-2 py-1 text-left text-[11px] transition-colors ${
                          isCurrent
                            ? 'border border-sky-500/40 bg-sky-500/15 font-semibold text-sky-300'
                            : 'border border-transparent text-slate-300 hover:bg-slate-800/80 hover:text-white'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span className="font-mono-tabular text-[10px] text-sky-400">
                            {rm.code}
                          </span>
                          <span className="truncate">{rm.label}</span>
                        </span>
                        {badge === 'done' && (
                          <Check className="h-3 w-3 shrink-0 text-emerald-400" />
                        )}
                        {badge === 'pending' && (
                          <span className="font-mono-tabular text-[9px] text-amber-400">
                            TASK
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </aside>
      )}

      {/* Mobile Quick-Turn 180° + 360° Virtual Analog Joystick (Bottom-Left) */}
      {stats.phase === 'playing' && !zoomActive && !customizerOpen && !notepadOpen && onMoveInput && (
        <>
          {onTurnAround && (
            <button
              type="button"
              onClick={onTurnAround}
              className="pointer-events-auto fixed bottom-[114px] left-2.5 z-20 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/85 bg-[#0b1017]/88 px-2.5 py-1.5 text-[11px] font-medium text-slate-100 shadow-lg backdrop-blur-sm active:border-sky-400 active:bg-sky-500/30 lg:hidden"
              aria-label="Balik Posisi Tubuh 180 Derajat"
            >
              <RotateCcw className="h-3.5 w-3.5 text-sky-400" />
              <span>Balik 180°</span>
            </button>
          )}

          <div
            ref={joyRef}
            role="application"
            aria-label="Joystick Arah 360 Derajat"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture?.(e.pointerId);
              joyPointerIdRef.current = e.pointerId;
              const rect = e.currentTarget.getBoundingClientRect();
              const pt = getLocalPointInRect(
                rect,
                e.clientX,
                e.clientY,
                isElementInVirtualLandscape(e.currentTarget)
              );
              const cx = pt.width / 2;
              const cy = pt.height / 2;
              const maxR = 32;
              const dx = pt.x - cx;
              const dy = pt.y - cy;
              const dist = Math.hypot(dx, dy);
              const scale = dist > maxR ? maxR / dist : 1;
              const kx = dx * scale;
              const ky = dy * scale;
              setJoyKnob({ x: kx, y: ky, active: true });
              const nx = kx / maxR;
              const nz = ky / maxR;
              if (Math.hypot(nx, nz) < 0.12) {
                onMoveInput(0, 0);
              } else {
                onMoveInput(nx, nz);
              }
            }}
            onPointerMove={(e) => {
              if (joyPointerIdRef.current !== e.pointerId || !joyRef.current) return;
              e.stopPropagation();
              const rect = joyRef.current.getBoundingClientRect();
              const pt = getLocalPointInRect(
                rect,
                e.clientX,
                e.clientY,
                isElementInVirtualLandscape(joyRef.current)
              );
              const cx = pt.width / 2;
              const cy = pt.height / 2;
              const maxR = 32;
              const dx = pt.x - cx;
              const dy = pt.y - cy;
              const dist = Math.hypot(dx, dy);
              const scale = dist > maxR ? maxR / dist : 1;
              const kx = dx * scale;
              const ky = dy * scale;
              setJoyKnob({ x: kx, y: ky, active: true });
              const nx = kx / maxR;
              const nz = ky / maxR;
              if (Math.hypot(nx, nz) < 0.12) {
                onMoveInput(0, 0);
              } else {
                onMoveInput(nx, nz);
              }
            }}
            onPointerUp={(e) => {
              if (joyPointerIdRef.current !== e.pointerId) return;
              joyPointerIdRef.current = null;
              setJoyKnob({ x: 0, y: 0, active: false });
              onMoveInput(0, 0);
            }}
            onPointerCancel={(e) => {
              if (joyPointerIdRef.current !== e.pointerId) return;
              joyPointerIdRef.current = null;
              setJoyKnob({ x: 0, y: 0, active: false });
              onMoveInput(0, 0);
            }}
            className={`pointer-events-auto fixed bottom-2.5 left-2.5 z-20 flex h-24 w-24 items-center justify-center rounded-full border backdrop-blur-sm select-none touch-none lg:hidden ${
              joyKnob.active
                ? 'border-sky-400/80 bg-[#0b1017]/85 shadow-lg shadow-sky-500/15'
                : 'border-slate-700/80 bg-[#0b1017]/70'
            }`}
          >
            <ArrowUp className="pointer-events-none absolute top-1.5 h-3 w-3 text-slate-500" />
            <ArrowDown className="pointer-events-none absolute bottom-1.5 h-3 w-3 text-slate-500" />
            <ArrowLeft className="pointer-events-none absolute left-1.5 h-3 w-3 text-slate-500" />
            <ArrowRight className="pointer-events-none absolute right-1.5 h-3 w-3 text-slate-500" />
            <div
              className={`pointer-events-none h-10 w-10 rounded-full border transition-colors ${
                joyKnob.active
                  ? 'border-sky-300 bg-sky-500/75 shadow-md shadow-sky-500/40'
                  : 'border-slate-500/80 bg-slate-700/75'
              }`}
              style={{ transform: `translate3d(${joyKnob.x}px, ${joyKnob.y}px, 0)` }}
            />
          </div>
        </>
      )}

      {/* Bottom Interactive Hover Tooltip, Action Notice, and Technician Hand State */}
      {stats.phase === 'playing' && !zoomActive && !customizerOpen && !notepadOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-2 z-15 flex items-end justify-between gap-2 pl-28 pr-2.5 md:bottom-4 lg:px-6">
          <div className="hidden w-40 lg:block" />

          <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center">
            {notice && (
              <div className="max-w-sm rounded-md border border-sky-500/40 bg-[#0b1017]/95 px-2.5 py-1 text-[11px] font-medium text-sky-200 shadow-lg md:max-w-md md:px-3.5 md:py-1.5 md:text-xs">
                {notice}
              </div>
            )}

            {stats.lifeAction !== 'none' &&
              onTriggerLifeAction &&
              !hoveredNpc &&
              !hoveredTarget &&
              !hoveredHomeAction && (
                <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-indigo-400/50 bg-[#0b111c]/95 px-2.5 py-1.5 text-left shadow-xl md:max-w-lg md:gap-2.5 md:px-3">
                  {stats.lifeAction === 'sleep' ? (
                    <BedDouble className="h-4 w-4 shrink-0 text-indigo-400" />
                  ) : stats.lifeAction === 'shower' ? (
                    <ShowerHead className="h-4 w-4 shrink-0 text-cyan-300" />
                  ) : stats.lifeAction === 'watch_tv' ? (
                    <Tv className="h-4 w-4 shrink-0 text-violet-300" />
                  ) : stats.lifeAction === 'work_laptop' ? (
                    <Laptop className="h-4 w-4 shrink-0 text-emerald-300" />
                  ) : stats.lifeAction === 'eat' ? (
                    <Utensils className="h-4 w-4 shrink-0 text-amber-400" />
                  ) : (
                    <CupSoda className="h-4 w-4 shrink-0 text-sky-400" />
                  )}
                  <div className="min-w-0 flex-1 truncate text-[11px] text-slate-200">
                    <span className="font-semibold text-indigo-200">
                      {stats.lifeAction === 'sleep'
                        ? 'Sedang Tidur'
                        : stats.lifeAction === 'shower'
                          ? 'Sedang Mandi'
                          : stats.lifeAction === 'watch_tv'
                            ? 'Nonton TV'
                            : stats.lifeAction === 'work_laptop'
                              ? 'Kerja Remote · +Rp 35rb'
                              : stats.lifeAction === 'eat'
                                ? 'Sedang Makan'
                                : 'Sedang Minum'}
                    </span>
                  </div>
                  {stats.lifeAction === 'sleep' && onSkipSleepToMorning && (
                    <button
                      type="button"
                      onClick={onSkipSleepToMorning}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-amber-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-amber-300"
                    >
                      <Sunrise className="h-3.5 w-3.5" />
                      <span>Skip Pagi (06:30)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onTriggerLifeAction('wake')}
                    className="shrink-0 whitespace-nowrap rounded-md bg-indigo-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-indigo-300"
                  >
                    {stats.lifeAction === 'sleep' ? 'Bangun' : 'Selesai'}
                  </button>
                </div>
              )}

            {stats.currentRoom === 'home' &&
              stats.lifeAction === 'none' &&
              onTriggerLifeAction &&
              !hoveredNpc &&
              !hoveredTarget &&
              !hoveredHomeAction && (
                <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-lg border border-pink-400/35 bg-[#0b1017]/92 p-1 shadow-xl backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={() => onTriggerLifeAction('shower', 'home_shower')}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0e141f] px-2 py-1 text-[10.5px] font-medium text-cyan-200 transition-colors hover:border-cyan-400/60 hover:bg-cyan-500/15"
                  >
                    <ShowerHead className="h-3.5 w-3.5 text-cyan-300" />
                    <span>Mandi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerLifeAction('watch_tv', 'home_tv')}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0e141f] px-2 py-1 text-[10.5px] font-medium text-violet-200 transition-colors hover:border-violet-400/60 hover:bg-violet-500/15"
                  >
                    <Tv className="h-3.5 w-3.5 text-violet-300" />
                    <span>TV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerLifeAction('work_laptop', 'home_laptop')}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0e141f] px-2 py-1 text-[10.5px] font-medium text-emerald-200 transition-colors hover:border-emerald-400/60 hover:bg-emerald-500/15"
                  >
                    <Laptop className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Laptop WFH</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerLifeAction('sleep')}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0e141f] px-2 py-1 text-[10.5px] font-medium text-indigo-200 transition-colors hover:border-indigo-400/60 hover:bg-indigo-500/15"
                  >
                    <BedDouble className="h-3.5 w-3.5 text-indigo-300" />
                    <span>Tidur</span>
                  </button>
                  {onOpenDecorShop && (
                    <button
                      type="button"
                      onClick={onOpenDecorShop}
                      className="inline-flex items-center gap-1 rounded-md border border-pink-400/45 bg-pink-500/15 px-2 py-1 text-[10.5px] font-medium text-pink-200 transition-colors hover:bg-pink-500/25"
                    >
                      <Palette className="h-3.5 w-3.5 text-pink-300" />
                      <span>Toko Dekor</span>
                    </button>
                  )}
                </div>
              )}

            {isSeated && !hoveredNpc && !hoveredTarget && !hoveredHomeAction && (
              <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-xl border border-emerald-400/45 bg-[#0b111c]/95 px-2.5 py-1.5 text-left shadow-xl md:max-w-md md:gap-2.5 md:px-3">
                <Armchair className="h-4 w-4 shrink-0 text-emerald-400" />
                <div className="min-w-0 flex-1 truncate text-[11px] text-slate-200">
                  <span className="font-semibold text-emerald-300">Sedang Duduk</span>
                  <span className="hidden text-slate-400 sm:inline"> · Tekan WASD untuk jalan</span>
                </div>
                <button
                  type="button"
                  onClick={onToggleSit}
                  className="shrink-0 whitespace-nowrap rounded-md bg-emerald-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-emerald-300"
                >
                  Berdiri
                </button>
              </div>
            )}

            {nearbyDoor && !hoveredNpc && !hoveredTarget && !hoveredHomeAction && (
              <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-xl border border-amber-400/50 bg-[#0b111c]/95 px-2.5 py-1.5 text-left shadow-xl md:max-w-md md:gap-2.5 md:px-3">
                {nearbyDoor.open ? (
                  <DoorOpen className="h-4 w-4 shrink-0 text-amber-400" />
                ) : (
                  <DoorClosed className="h-4 w-4 shrink-0 text-amber-400" />
                )}
                <div className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-100">
                  <span className="font-semibold text-amber-300">{nearbyDoor.label}</span>
                  <span className="hidden text-slate-400 sm:inline"> · </span>
                  <span className="hidden text-slate-200 sm:inline">
                    {nearbyDoor.open ? 'Terbuka' : 'Tertutup'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleDoor(nearbyDoor.id)}
                  className="shrink-0 whitespace-nowrap rounded-md bg-amber-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-amber-300"
                >
                  {nearbyDoor.open ? 'Tutup' : 'Buka'}
                </button>
              </div>
            )}

            {!isSeated && nearbySeat && !nearbyNpc && !hoveredNpc && !hoveredTarget && !hoveredHomeAction && (
              <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-xl border border-sky-400/45 bg-[#0b111c]/95 px-2.5 py-1.5 text-left shadow-xl md:max-w-md md:gap-2.5 md:px-3">
                <Armchair className="h-4 w-4 shrink-0 text-sky-400" />
                <div className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-100">
                  <span className="font-semibold text-sky-300">{nearbySeat.label}</span>
                </div>
                <button
                  type="button"
                  onClick={onToggleSit}
                  className="shrink-0 whitespace-nowrap rounded-md bg-sky-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-sky-300"
                >
                  Duduk
                </button>
              </div>
            )}

            {nearbyMinimarket && onOpenMinimarketShop && !hoveredNpc && !hoveredTarget && !hoveredHomeAction && (
              <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-xl border border-sky-400/50 bg-[#0b111c]/95 px-2.5 py-1.5 text-left shadow-xl md:max-w-md md:gap-2.5 md:px-3 md:py-2">
                <Store className="h-4 w-4 shrink-0 text-sky-400" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11px] font-medium text-slate-100">
                    <span className="font-semibold text-sky-300">Kasir Solo Mart 24J</span>
                    <span className="text-slate-400"> · </span>
                    <span className="hidden text-slate-200 sm:inline">Mbak Sari · </span>
                    <span className="font-mono-tabular text-emerald-300">
                      {formatRupiah(minimarketWallet)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenMinimarketShop}
                  className="shrink-0 whitespace-nowrap rounded-md bg-sky-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-sky-300"
                >
                  Belanja
                </button>
              </div>
            )}

            {stats.isRidingScooter && onToggleScooter && !hoveredNpc && !hoveredTarget && !hoveredHomeAction && (
              <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-xl border border-cyan-400/55 bg-[#0b111c]/95 px-2.5 py-1.5 text-left shadow-xl md:max-w-lg md:gap-2.5 md:px-3">
                <Bike className="h-4 w-4 shrink-0 text-cyan-400" />
                <div className="min-w-0 flex-1 truncate text-[11px] text-slate-200">
                  <span className="font-semibold text-cyan-300">Skuter Mbak IT</span>
                  <span className="hidden text-slate-400 sm:inline"> · WASD / Joystick untuk melaju</span>
                </div>
                {onHonkScooter && (
                  <button
                    type="button"
                    onClick={onHonkScooter}
                    className="shrink-0 whitespace-nowrap rounded-md border border-amber-400/50 bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
                  >
                    Klakson [H]
                  </button>
                )}
                <button
                  type="button"
                  onClick={onToggleScooter}
                  className="shrink-0 whitespace-nowrap rounded-md bg-cyan-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
                >
                  Turun [F]
                </button>
              </div>
            )}

            {!stats.isRidingScooter &&
              nearbyScooter &&
              onToggleScooter &&
              !hoveredNpc &&
              !hoveredTarget &&
              !hoveredHomeAction && (
                <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-xl border border-cyan-400/50 bg-[#0b111c]/95 px-2.5 py-1.5 text-left shadow-xl md:max-w-md md:gap-2.5 md:px-3">
                  <Bike className="h-4 w-4 shrink-0 text-cyan-400" />
                  <div className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-100">
                    <span className="font-semibold text-cyan-300">Skuter Mbak IT</span>
                    <span className="hidden text-slate-400 sm:inline"> · Parkir Luar</span>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleScooter}
                    className="shrink-0 whitespace-nowrap rounded-md bg-cyan-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
                  >
                    Naik Motor [F]
                  </button>
                </div>
              )}

            {nearbyNpc && !hoveredNpc && !hoveredTarget && !hoveredHomeAction && (
              <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-xl border border-amber-400/45 bg-[#0b111c]/95 px-2.5 py-1.5 text-left shadow-xl md:max-w-md md:gap-2.5 md:px-3 md:py-2">
                <MessageCircle className="h-4 w-4 shrink-0 text-amber-400" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11px] font-medium text-slate-100">
                    <span className="font-semibold text-amber-300">{nearbyNpc.name.split(' ')[0]}</span>
                    <span className="text-slate-400"> · </span>
                    <span className="text-slate-200">{nearbyNpc.teaser}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onTalkToNpc(nearbyNpc.npcId)}
                  className="shrink-0 whitespace-nowrap rounded-md bg-amber-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-amber-300"
                >
                  Bicara
                </button>
              </div>
            )}

            {nearbyHomeAction &&
              onTriggerLifeAction &&
              stats.lifeAction === 'none' &&
              !hoveredNpc &&
              !hoveredTarget &&
              !hoveredHomeAction && (
                <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-xl border border-pink-400/50 bg-[#0b111c]/95 px-2.5 py-1.5 text-left shadow-xl md:max-w-md md:gap-2.5 md:px-3">
                  {nearbyHomeAction.action === 'sleep' ? (
                    <BedDouble className="h-4 w-4 shrink-0 text-indigo-400" />
                  ) : nearbyHomeAction.action === 'shower' ? (
                    <ShowerHead className="h-4 w-4 shrink-0 text-cyan-300" />
                  ) : nearbyHomeAction.action === 'watch_tv' ? (
                    <Tv className="h-4 w-4 shrink-0 text-violet-300" />
                  ) : nearbyHomeAction.action === 'work_laptop' ? (
                    <Laptop className="h-4 w-4 shrink-0 text-emerald-300" />
                  ) : nearbyHomeAction.action === 'eat' ? (
                    <Utensils className="h-4 w-4 shrink-0 text-amber-400" />
                  ) : (
                    <CupSoda className="h-4 w-4 shrink-0 text-sky-400" />
                  )}
                  <div className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-100">
                    <span className="font-semibold text-pink-200">{nearbyHomeAction.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onTriggerLifeAction(nearbyHomeAction.action, nearbyHomeAction.spotId)
                    }
                    className="shrink-0 whitespace-nowrap rounded-md bg-pink-400 px-2.5 py-1 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-pink-300"
                  >
                    {nearbyHomeAction.action === 'sleep'
                      ? 'Tidur'
                      : nearbyHomeAction.action === 'shower'
                        ? 'Mandi'
                        : nearbyHomeAction.action === 'watch_tv'
                          ? 'Nonton TV'
                          : nearbyHomeAction.action === 'work_laptop'
                            ? 'Kerja WFH'
                            : nearbyHomeAction.action === 'eat'
                              ? 'Ambil Makan'
                              : 'Ambil Minum'}
                  </button>
                </div>
              )}

            {hoveredNpc && (
              <div className="rounded-lg border border-amber-400/40 bg-[#0b111c]/95 px-3.5 py-1.5 shadow-xl">
                <div className="text-xs font-semibold text-amber-200">
                  {hoveredNpc.name} · <span className="font-normal text-slate-400">{hoveredNpc.role}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-200">
                  {hoveredNpc.answered || hoveredNpc.taskDone
                    ? 'Klik untuk mengobrol'
                    : `“${hoveredNpc.teaser}”`}
                </div>
              </div>
            )}

            {!hoveredNpc && !hoveredTarget && hoveredHomeAction && (
              <div className="rounded-md border border-pink-400/45 bg-[#0b1017]/95 px-3 py-1.5 shadow-xl md:px-4 md:py-2">
                <div className="text-[11px] font-semibold text-pink-200 md:text-xs">
                  {hoveredHomeAction.label}
                </div>
                <div className="mt-0.5 text-[10px] text-emerald-300 md:text-[11px]">
                  {hoveredHomeAction.action === 'sleep'
                    ? 'Klik untuk tidur di kamar (bisa Skip ke 06:30)'
                    : hoveredHomeAction.action === 'shower'
                      ? 'Klik untuk mandi di shower dengan efek uap & air'
                      : hoveredHomeAction.action === 'watch_tv'
                        ? 'Klik untuk duduk santai & menonton TV'
                        : hoveredHomeAction.action === 'work_laptop'
                          ? 'Klik untuk kerja remote & dapat honor +Rp 35.000'
                          : hoveredHomeAction.action === 'eat'
                            ? 'Klik untuk berjalan ke sini & ambil makanan'
                            : 'Klik untuk berjalan ke sini & ambil minuman'}
                </div>
              </div>
            )}

            {!hoveredNpc && hoveredTarget && (
              <div className="rounded-md border border-slate-700 bg-[#0b1017]/95 px-3 py-1.5 shadow-xl md:px-4 md:py-2">
                <div className="text-[11px] font-semibold text-slate-100 md:text-xs">
                  {hoveredTarget.title}
                </div>
                <div
                  className={`mt-0.5 text-[10px] md:text-[11px] ${
                    hoveredTarget.ready ? 'text-sky-300' : 'text-amber-300'
                  }`}
                >
                  {hoveredTarget.actionHint}
                </div>
              </div>
            )}
          </div>

          <div className="pointer-events-auto flex shrink-0 items-end gap-1.5">
            {onTriggerEmote && (
              <div className="relative">
                {emoteMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-15"
                      onClick={() => setEmoteMenuOpen(false)}
                    />
                    <div className="absolute bottom-full right-0 z-20 mb-1.5 w-36 rounded-lg border border-slate-700/90 bg-[#0b1017]/96 p-1 shadow-2xl backdrop-blur-md">
                      {emoteOptions.map((em) => {
                        const active = stats.activeEmote === em.id;
                        return (
                          <button
                            key={em.id}
                            type="button"
                            onClick={() => {
                              onTriggerEmote(em.id);
                              setEmoteMenuOpen(false);
                            }}
                            className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11px] font-medium transition-colors ${
                              active
                                ? 'bg-sky-500/20 text-sky-200'
                                : 'text-slate-200 hover:bg-slate-800'
                            }`}
                          >
                            {em.icon}
                            <span>{em.label}</span>
                          </button>
                        );
                      })}
                      {stats.activeEmote !== 'none' && (
                        <button
                          type="button"
                          onClick={() => {
                            onTriggerEmote('none');
                            setEmoteMenuOpen(false);
                          }}
                          className="mt-0.5 flex w-full items-center gap-2 border-t border-slate-800 px-2 py-1.5 text-left text-[10.5px] text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                        >
                          <X className="h-3 w-3" />
                          <span>Reset Pose</span>
                        </button>
                      )}
                    </div>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setEmoteMenuOpen((o) => !o)}
                  title="Ekspresi & Pose Karakter"
                  aria-label="Ekspresi dan Pose Karakter"
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-[11px] font-medium shadow-lg transition-colors md:px-2.5 md:py-2 md:text-xs ${
                    stats.activeEmote !== 'none' || emoteMenuOpen
                      ? 'border-sky-400/70 bg-sky-500/20 text-sky-200'
                      : 'border-slate-800 bg-[#0b1017]/95 text-slate-200 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <Smile className="h-3.5 w-3.5 text-amber-300 md:h-4 md:w-4" />
                  <span className="hidden sm:inline">Pose</span>
                </button>
              </div>
            )}

            {onTogglePhotoMode && (
              <button
                type="button"
                onClick={onTogglePhotoMode}
                title="Mode Foto tanpa HUD"
                aria-label="Mode Foto tanpa HUD"
                className="inline-flex items-center justify-center rounded-md border border-slate-800 bg-[#0b1017]/95 p-1.5 text-sky-300 shadow-lg transition-colors hover:border-sky-400/60 hover:text-sky-200 md:p-2"
              >
                <Camera className="h-3.5 w-3.5 md:h-4 md:w-4" />
              </button>
            )}

            <div
              className={`shrink-0 items-center gap-1.5 rounded-md border border-slate-800 bg-[#0b1017]/95 px-2.5 py-1.5 text-[11px] shadow-lg md:flex md:gap-2 md:px-3 md:py-2 md:text-xs ${
                stats.hasCableInHand ? 'flex' : 'hidden'
              }`}
            >
              <Cable
                className={`h-3.5 w-3.5 md:h-4 md:w-4 ${
                  stats.hasCableInHand ? 'text-sky-400' : 'text-slate-500'
                }`}
              />
              <div className="text-left">
                <div className="hidden text-[10px] uppercase tracking-wider text-slate-500 md:block">
                  Dibawa Teknisi
                </div>
                <div
                  className={`font-medium ${
                    stats.hasCableInHand ? 'text-sky-300' : 'text-slate-300'
                  }`}
                >
                  {stats.hasCableInHand ? 'Kabel Cat6' : 'Tangan Kosong'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Staff Incident Ticket Diagnostic Modal */}
      {activeTicket && stats.phase === 'playing' && onSelectTicket && onAnswerTicket && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-3 md:p-4">
          <div className="max-h-[calc(var(--app-vh,100dvh)*0.9)] w-full max-w-md overflow-y-auto rounded-xl border border-amber-500/45 bg-[#0b1017] p-4 shadow-2xl md:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 font-mono-tabular text-[10.5px] uppercase tracking-wider text-amber-300">
                  <span>{activeTicket.roomLabel}</span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300">
                    Honor +{formatRupiah(activeTicket.rewardRp)}
                  </span>
                </div>
                <h3 className="mt-1 text-base font-semibold text-slate-100">
                  {activeTicket.title}
                </h3>
                <div className="text-[11px] text-slate-400">Dari: {activeTicket.senderName}</div>
              </div>
              <button
                type="button"
                onClick={() => onSelectTicket(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Tutup Detail Tiket"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/75 p-3 text-xs leading-relaxed text-slate-200">
              “{activeTicket.message}”
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onSelectTicket(null);
                  onWalkToRoom(activeTicket.room);
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-300 transition-colors hover:bg-sky-500/20"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Datangi {activeTicket.roomLabel}</span>
              </button>
            </div>

            <div className="mt-3 border-t border-slate-800 pt-3">
              <div className="text-xs font-semibold text-slate-100">
                {activeTicket.questionPrompt}
              </div>
              <div className="mt-2 space-y-2">
                {activeTicket.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onAnswerTicket(activeTicket.id, opt.id)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-left text-xs text-slate-200 transition-colors hover:border-amber-400/60 hover:bg-slate-800"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {ticketFeedback[activeTicket.id] && (
              <div
                className={`mt-3 rounded-lg border p-2.5 text-xs ${
                  ticketFeedback[activeTicket.id].correct
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                }`}
              >
                <div className="font-semibold">
                  {ticketFeedback[activeTicket.id].correct
                    ? `Berhasil! +${formatRupiah(activeTicket.rewardRp)} masuk ke dompet.`
                    : 'Kurang tepat, coba pilih solusi lainnya:'}
                </div>
                <div className="mt-1 text-[11px] opacity-90">
                  “{ticketFeedback[activeTicket.id].reply}”
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Session Report Modal */}
      {stats.phase === 'ended' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-3 md:p-4">
          <div className="max-h-[calc(var(--app-vh,100dvh)*0.92)] w-full max-w-lg overflow-y-auto rounded-lg border border-slate-700 bg-[#0b1017] p-4 shadow-2xl md:p-6">
            <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-sky-400">
              Laporan Penyelesaian Studi Kasus
            </div>
            <h2 className="mt-1 text-lg font-semibold text-slate-100 md:text-xl">
              Seluruh Infrastruktur &amp; PC Karyawan Pulih
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Seluruh jaringan kabel, Wi-Fi Access Point, Rak Server, layanan DHCP, PC karyawan telah pulih, dan laporan akhir sudah diserahkan ke Direktur Utama di R.15 Lapor ke Atasan.
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2.5 rounded-md border border-slate-800 bg-[#070a0f] p-2.5 text-xs md:mt-4 md:p-3">
              <div>
                <div className="text-slate-500">Tugas Selesai</div>
                <div className="mt-0.5 font-mono-tabular text-sm font-semibold text-emerald-400">
                  {completedCount}/{tasks.length} Langkah
                </div>
              </div>
              <div>
                <div className="text-slate-500">Akurasi Diagnosa</div>
                <div className="mt-0.5 font-mono-tabular text-sm font-semibold text-sky-300">
                  {learningAccuracyPct}% ({stats.learningCorrectCount}/{Math.max(1, stats.learningAttemptsCount)})
                </div>
              </div>
              <div>
                <div className="text-slate-500">Komunikasi Staf</div>
                <div className="mt-0.5 font-mono-tabular text-sm font-semibold text-amber-300">
                  {stats.consultedNpcs.length}/{OFFICE_NPC_LIST.length} Staf
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-1 border-t border-slate-800 pt-2.5 text-xs md:mt-4 md:space-y-1.5 md:pt-3">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between gap-2">
                  <span className="truncate text-slate-300">{task.label}</span>
                  <span
                    className={`shrink-0 font-mono-tabular ${
                      task.done ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {task.done ? 'OK' : 'PENDING'}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-end gap-2 md:mt-5">
              <button
                type="button"
                onClick={onBackToTitle}
                className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:text-white"
              >
                <Home className="h-3.5 w-3.5" />
                Kembali ke Judul
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-2 rounded-md bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ulangi Simulasi
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
