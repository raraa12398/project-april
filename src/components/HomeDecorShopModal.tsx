import React, { useState } from 'react';
import { Bike, Check, Home, Lamp, Paintbrush, Palette, Sparkles, Wallet, X } from 'lucide-react';
import {
  BEDROOM_WALL_COLORS,
  HOME_DECOR_ITEMS,
  SCOOTER_COLORS,
} from '../data/homeDecorCatalog';
import { formatRupiah } from '../data/minimarketCatalog';
import {
  BedroomWallColorId,
  HomeDecorId,
  HomeUpgradeState,
  ScooterColorId,
} from '../types/game';

interface HomeDecorShopModalProps {
  open: boolean;
  walletBalance: number;
  upgrades: HomeUpgradeState;
  onClose: () => void;
  onBuyOrToggleDecor: (id: HomeDecorId) => void;
  onBuyOrApplyWallColor: (id: BedroomWallColorId) => void;
  onBuyOrApplyScooterColor: (id: ScooterColorId) => void;
  onGoHomePreview?: () => void;
}

type ShopTab = 'decor' | 'wall' | 'scooter';

export const HomeDecorShopModal: React.FC<HomeDecorShopModalProps> = ({
  open,
  walletBalance,
  upgrades,
  onClose,
  onBuyOrToggleDecor,
  onBuyOrApplyWallColor,
  onBuyOrApplyScooterColor,
  onGoHomePreview,
}) => {
  const [tab, setTab] = useState<ShopTab>('decor');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Toko Dekorasi & Upgrade Rumah"
      onClick={onClose}
    >
      <div
        className="flex max-h-[min(calc(var(--app-vh,100dvh)-2rem),620px)] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-700/90 bg-[#0b1017]/98 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-white sm:text-base">
              Toko Dekorasi &amp; Upgrade
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Pakai gaji dan honor tiket untuk mempercantik Rumah Mbak IT &amp; warna skuter.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">
              <Wallet className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-mono-tabular font-semibold">
                {formatRupiah(walletBalance)}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
              aria-label="Tutup Toko Dekorasi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Segmented Tabs */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-1">
            <button
              type="button"
              onClick={() => setTab('decor')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === 'decor'
                  ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Lamp className="h-3.5 w-3.5" />
              <span>Furnitur &amp; Hewan</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('wall')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === 'wall'
                  ? 'bg-pink-500/20 text-pink-200 ring-1 ring-pink-400/40'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Paintbrush className="h-3.5 w-3.5" />
              <span>Cat Kamar</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('scooter')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === 'scooter'
                  ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Bike className="h-3.5 w-3.5" />
              <span>Warna Skuter</span>
            </button>
          </div>

          {onGoHomePreview && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoHomePreview();
              }}
              className="hidden items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-pink-400/50 hover:text-pink-200 sm:inline-flex"
            >
              <Home className="h-3.5 w-3.5 text-pink-300" />
              <span>Lihat di Rumah</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 sm:px-5">
          {tab === 'decor' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {HOME_DECOR_ITEMS.map((item) => {
                const owned = upgrades.ownedDecor.includes(item.id);
                const enabled = upgrades.enabledDecor.includes(item.id);
                const canAfford = walletBalance >= item.priceRp;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between gap-3 rounded-lg border p-3.5 transition-colors ${
                      enabled
                        ? 'border-emerald-500/50 bg-emerald-500/5'
                        : 'border-slate-800 bg-slate-900/55'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] text-slate-400">{item.zone}</div>
                          <h3 className="mt-0.5 text-sm font-semibold text-white">
                            {item.name}
                          </h3>
                        </div>
                        <span
                          className="mt-0.5 h-3 w-3 shrink-0 rounded-full ring-2 ring-slate-800"
                          style={{ backgroundColor: item.accentHex }}
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
                      <span className="font-mono-tabular text-xs font-semibold text-emerald-300">
                        {owned ? (enabled ? 'Terpasang' : 'Dimiliki') : formatRupiah(item.priceRp)}
                      </span>
                      <button
                        type="button"
                        disabled={!owned && !canAfford}
                        onClick={() => onBuyOrToggleDecor(item.id)}
                        className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                          owned
                            ? enabled
                              ? 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                              : 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                            : canAfford
                              ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                              : 'cursor-not-allowed bg-slate-800 text-slate-500'
                        }`}
                      >
                        {owned ? (
                          enabled ? (
                            'Simpan'
                          ) : (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Pasang
                            </>
                          )
                        ) : canAfford ? (
                          'Beli & Pasang'
                        ) : (
                          'Saldo Kurang'
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'wall' && (
            <div>
              <p className="mb-3 text-xs text-slate-400">
                Ubah warna cat dinding atas dan panel wainscot Kamar Tidur secara langsung.
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {BEDROOM_WALL_COLORS.map((color) => {
                  const owned = upgrades.ownedWallColors.includes(color.id);
                  const active = upgrades.activeWallColor === color.id;
                  const canAfford = walletBalance >= color.priceRp;
                  return (
                    <div
                      key={color.id}
                      className={`flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors ${
                        active
                          ? 'border-pink-400/60 bg-pink-500/10'
                          : 'border-slate-800 bg-slate-900/55'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="h-10 w-10 shrink-0 rounded-md border border-white/25 shadow-inner"
                          style={{ backgroundColor: color.swatchHex }}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">
                            {color.name}
                          </div>
                          <div className="mt-0.5 font-mono-tabular text-[11px] text-slate-400">
                            {active
                              ? 'Sedang dipakai'
                              : owned
                                ? 'Sudah dimiliki'
                                : formatRupiah(color.priceRp)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={active || (!owned && !canAfford)}
                        onClick={() => onBuyOrApplyWallColor(color.id)}
                        className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-pink-400/20 text-pink-200'
                            : owned
                              ? 'bg-pink-400 text-slate-950 hover:bg-pink-300'
                              : canAfford
                                ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                                : 'cursor-not-allowed bg-slate-800 text-slate-500'
                        }`}
                      >
                        {active ? 'Aktif' : owned ? 'Pakai' : canAfford ? 'Beli' : 'Kurang'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'scooter' && (
            <div>
              <p className="mb-3 text-xs text-slate-400">
                Cat ulang bodi Skuter Mbak IT di teras rumah &amp; parkiran kantor.
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {SCOOTER_COLORS.map((color) => {
                  const owned = upgrades.ownedScooterColors.includes(color.id);
                  const active = upgrades.activeScooterColor === color.id;
                  const canAfford = walletBalance >= color.priceRp;
                  return (
                    <div
                      key={color.id}
                      className={`flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors ${
                        active
                          ? 'border-cyan-400/60 bg-cyan-500/10'
                          : 'border-slate-800 bg-slate-900/55'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/25 shadow-inner"
                          style={{ backgroundColor: color.swatchHex }}
                        >
                          <Palette className="h-4 w-4 text-slate-950/65" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">
                            {color.name}
                          </div>
                          <div className="mt-0.5 font-mono-tabular text-[11px] text-slate-400">
                            {active
                              ? 'Sedang dipakai'
                              : owned
                                ? 'Sudah dimiliki'
                                : formatRupiah(color.priceRp)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={active || (!owned && !canAfford)}
                        onClick={() => onBuyOrApplyScooterColor(color.id)}
                        className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-cyan-400/20 text-cyan-200'
                            : owned
                              ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                              : canAfford
                                ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                                : 'cursor-not-allowed bg-slate-800 text-slate-500'
                        }`}
                      >
                        {active ? 'Aktif' : owned ? 'Pakai' : canAfford ? 'Beli' : 'Kurang'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer tip */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/50 px-4 py-2.5 text-[11px] text-slate-400 sm:px-5">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Selesaikan tiket, kerja remote di kamar, atau pulihkan UPS untuk tambah saldo.</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
