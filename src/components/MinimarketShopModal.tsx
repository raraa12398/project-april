import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  Store,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import {
  formatRupiah,
  MINIMARKET_CATEGORIES,
  MINIMARKET_PRODUCTS,
  MinimarketCategoryId,
  MinimarketProduct,
} from '../data/minimarketCatalog';
import { sfx } from '../audio/sfx';

export interface MinimarketReceiptData {
  receiptCode: string;
  timestamp: string;
  paymentMethod: 'QRIS' | 'Tunai';
  items: Array<{ id: string; name: string; qty: number; price: number }>;
  total: number;
  remainingBalance: number;
}

interface MinimarketShopModalProps {
  open: boolean;
  walletBalance: number;
  purchasedCounts: Record<string, number>;
  onClose: () => void;
  onConsumePurchasedItem?: (productId: string) => void;
  onCompletePurchase: (
    cartItems: Array<{ id: string; name: string; qty: number; price: number }>,
    totalCost: number
  ) => void;
}

const ProductPackThumb: React.FC<{ product: MinimarketProduct }> = ({ product }) => {
  const { packStyle, accentHex } = product;
  return (
    <div
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-slate-700/80 bg-[#0b121c]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="h-9 w-9">
        {packStyle === 'bottle' && (
          <>
            <rect x="16" y="4" width="8" height="4" rx="1" fill="#e2e8f0" />
            <path d="M15 8 L25 8 L27 14 L27 34 Q27 36 25 36 L15 36 Q13 36 13 34 L13 14 Z" fill="#1e293b" stroke={accentHex} strokeWidth="1.6" />
            <rect x="13.5" y="17" width="13" height="9" fill={accentHex} />
            <rect x="15.5" y="19.5" width="9" height="2" rx="1" fill="#ffffff" opacity="0.85" />
          </>
        )}
        {packStyle === 'cup' && (
          <>
            <rect x="19" y="3" width="2.2" height="7" fill="#38bdf8" />
            <rect x="10" y="9" width="20" height="3.5" rx="1.5" fill="#f8fafc" />
            <path d="M12 12.5 L28 12.5 L25.5 35 L14.5 35 Z" fill="#3b2316" stroke={accentHex} strokeWidth="1.4" />
            <rect x="13.2" y="18" width="13.6" height="8" rx="1" fill={accentHex} />
            <circle cx="20" cy="22" r="2.2" fill="#fef3c7" />
          </>
        )}
        {packStyle === 'pouch' && (
          <>
            <rect x="10" y="6" width="20" height="28" rx="3" fill={accentHex} />
            <rect x="10" y="6" width="20" height="3.5" rx="1" fill="#fef3c7" opacity="0.85" />
            <rect x="10" y="30.5" width="20" height="3.5" rx="1" fill="#fef3c7" opacity="0.85" />
            <circle cx="20" cy="20" r="6" fill="#fef08a" />
            <rect x="14" y="18.5" width="12" height="3" rx="1" fill="#7c2d12" />
          </>
        )}
        {packStyle === 'box' && (
          <>
            <rect x="9" y="7" width="22" height="4" rx="1" fill="#fef3c7" />
            <path d="M10 11 L30 11 L27 34 L13 34 Z" fill="#f8fafc" stroke={accentHex} strokeWidth="1.6" />
            <rect x="11.5" y="15" width="17" height="9" fill={accentHex} />
            <rect x="14" y="18" width="12" height="3" rx="1" fill="#fef08a" />
          </>
        )}
        {packStyle === 'bread' && (
          <>
            <rect x="8" y="11" width="24" height="21" rx="4" fill="#fde68a" stroke={accentHex} strokeWidth="1.5" />
            <path d="M11 17 Q20 12 29 17" fill="none" stroke="#92400e" strokeWidth="2.4" strokeLinecap="round" />
            <rect x="13" y="21" width="14" height="6" rx="1.5" fill={accentHex} />
          </>
        )}
        {packStyle === 'cone' && (
          <>
            <circle cx="20" cy="14" r="7.5" fill={accentHex} />
            <circle cx="20" cy="9" r="4.5" fill="#a7f3d0" />
            <path d="M13 19 L27 19 L20 36 Z" fill="#d97706" stroke="#92400e" strokeWidth="1.2" />
          </>
        )}
        {packStyle === 'battery' && (
          <>
            <rect x="10" y="9" width="8.5" height="24" rx="1.5" fill="#1e293b" stroke={accentHex} strokeWidth="1.4" />
            <rect x="12.5" y="6.5" width="3.5" height="2.5" fill="#cbd5e1" />
            <rect x="10.5" y="11" width="7.5" height="9" fill={accentHex} />
            <rect x="21.5" y="9" width="8.5" height="24" rx="1.5" fill="#1e293b" stroke={accentHex} strokeWidth="1.4" />
            <rect x="24" y="6.5" width="3.5" height="2.5" fill="#cbd5e1" />
            <rect x="22" y="11" width="7.5" height="9" fill={accentHex} />
          </>
        )}
      </svg>
    </div>
  );
};

export const MinimarketShopModal: React.FC<MinimarketShopModalProps> = ({
  open,
  walletBalance,
  purchasedCounts,
  onClose,
  onConsumePurchasedItem,
  onCompletePurchase,
}) => {
  const [category, setCategory] = useState<MinimarketCategoryId>('all');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'Tunai'>('QRIS');
  const [receipt, setReceipt] = useState<MinimarketReceiptData | null>(null);

  const visibleProducts = useMemo(() => {
    if (category === 'all') return MINIMARKET_PRODUCTS;
    return MINIMARKET_PRODUCTS.filter((item) => item.category === category);
  }, [category]);

  const cartEntries = useMemo(() => {
    return MINIMARKET_PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0).map((p) => ({
      product: p,
      qty: cart[p.id] ?? 0,
    }));
  }, [cart]);

  const totalCost = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.product.price * entry.qty, 0),
    [cartEntries]
  );

  const totalCartItems = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.qty, 0),
    [cartEntries]
  );

  const totalPurchasedCount = useMemo(
    () => Object.values(purchasedCounts).reduce((sum, count) => sum + count, 0),
    [purchasedCounts]
  );

  if (!open) return null;

  const adjustQty = (productId: string, delta: number, maxStock: number) => {
    setReceipt(null);
    setCart((prev) => {
      const current = prev[productId] ?? 0;
      const next = Math.max(0, Math.min(maxStock, current + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  };

  const handlePay = () => {
    if (cartEntries.length === 0 || totalCost > walletBalance) return;
    const boughtItems = cartEntries.map((entry) => ({
      id: entry.product.id,
      name: entry.product.name,
      qty: entry.qty,
      price: entry.product.price,
    }));
    const nextBalance = walletBalance - totalCost;
    sfx.playPowerRestore();
    onCompletePurchase(boughtItems, totalCost);
    setReceipt({
      receiptCode: `SM-${String(Math.floor(1000 + Math.random() * 9000))}`,
      timestamp: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      paymentMethod,
      items: boughtItems,
      total: totalCost,
      remainingBalance: nextBalance,
    });
    setCart({});
  };

  const insufficientBalance = totalCost > walletBalance;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-2.5 sm:p-4">
      <div className="flex max-h-[min(calc(var(--app-vh,100dvh)*0.92),680px)] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700/90 bg-[#0b1017] text-slate-100 shadow-2xl">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-500/40 bg-sky-500/10 text-sky-300">
              <Store className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white sm:text-base">
                Solo Mart 24J · Kasir Mbak Sari
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span>Jl. Slamet Riyadi Seberang Kantor</span>
                <span aria-hidden="true">·</span>
                <span>Rumah Kasir di Sebelah Timur Toko</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs">
              <Wallet className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-slate-300">Saldo</span>
              <span className="font-mono-tabular font-semibold text-emerald-300">
                {formatRupiah(walletBalance)}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
              aria-label="Tutup Kasir Minimarket"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-slate-800 overflow-y-auto md:grid-cols-[1.45fr_1fr] md:divide-x md:divide-y-0 md:overflow-hidden">
          {/* Left: Product Catalog */}
          <div className="flex min-h-0 flex-col p-3.5 sm:p-4 md:overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#070a0f] p-1 border border-slate-800">
                {MINIMARKET_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      category === cat.id
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              {totalPurchasedCount > 0 && (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <ShoppingBag className="h-3.5 w-3.5 text-amber-400" />
                  <span>Di tas:</span>
                  <span className="font-mono-tabular font-semibold text-amber-300">
                    {totalPurchasedCount} item
                  </span>
                </div>
              )}
            </div>

            <div className="grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto pr-0.5 sm:grid-cols-2">
              {visibleProducts.map((product) => {
                const inCart = cart[product.id] ?? 0;
                const alreadyOwned = purchasedCounts[product.id] ?? 0;
                return (
                  <div
                    key={product.id}
                    className="flex flex-col justify-between gap-2.5 rounded-lg border border-slate-800 bg-[#070a0f]/90 p-3 transition-colors hover:border-slate-700"
                  >
                    <div className="flex items-start gap-2.5">
                      <ProductPackThumb product={product} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-[10.5px] text-slate-400">
                          <span>{product.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{product.unit}</span>
                        </div>
                        <h3 className="mt-0.5 text-xs font-semibold leading-snug text-slate-100">
                          {product.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                          {product.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
                      <div>
                        <div className="font-mono-tabular text-xs font-semibold text-sky-300">
                          {formatRupiah(product.price)}
                        </div>
                        {alreadyOwned > 0 && (
                          <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-emerald-400">
                            <span>Di tas: {alreadyOwned}</span>
                            {onConsumePurchasedItem && product.category !== 'kebutuhan' && (
                              <button
                                type="button"
                                onClick={() => onConsumePurchasedItem(product.id)}
                                className="rounded border border-emerald-500/45 bg-emerald-500/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-emerald-200 hover:bg-emerald-500 hover:text-slate-950"
                              >
                                {product.category === 'minuman' || product.id === 'kopi_gula_aren'
                                  ? 'Minum'
                                  : 'Makan'}
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {inCart === 0 ? (
                        <button
                          type="button"
                          onClick={() => adjustQty(product.id, 1, product.stock)}
                          className="inline-flex items-center gap-1 rounded-md border border-sky-500/45 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 transition-colors hover:bg-sky-500 hover:text-slate-950 whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-3 w-3" />
                          Tambah
                        </button>
                      ) : (
                        <div className="flex items-center gap-1 rounded-md border border-sky-500/45 bg-sky-500/10 p-0.5">
                          <button
                            type="button"
                            onClick={() => adjustQty(product.id, -1, product.stock)}
                            className="flex h-6 w-6 items-center justify-center rounded text-slate-200 hover:bg-slate-800"
                            aria-label={`Kurangi ${product.name}`}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[1.5rem] text-center font-mono-tabular text-xs font-semibold text-white">
                            {inCart}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustQty(product.id, 1, product.stock)}
                            className="flex h-6 w-6 items-center justify-center rounded text-slate-200 hover:bg-slate-800"
                            aria-label={`Tambah ${product.name}`}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Checkout Counter & Receipt */}
          <div className="flex min-h-0 flex-col justify-between bg-[#080c12] p-3.5 sm:p-4 md:overflow-hidden">
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <ShoppingCart className="h-3.5 w-3.5 text-sky-400" />
                  <span>Keranjang Kasir</span>
                </div>
                <span className="font-mono-tabular text-[11px] text-slate-400">
                  {totalCartItems} barang
                </span>
              </div>

              {receipt && cartEntries.length === 0 ? (
                <div className="mt-3 flex-1 overflow-y-auto rounded-lg border border-emerald-500/40 bg-[#0b1412] p-3.5">
                  <div className="flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold">Pembayaran Berhasil</div>
                      <div className="text-[10.5px] text-emerald-200/80">
                        Struk #{receipt.receiptCode} · {receipt.timestamp} · {receipt.paymentMethod}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 border-y border-emerald-500/20 py-2.5 text-[11px]">
                    {receipt.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-2">
                        <span className="truncate text-slate-200">
                          {item.name} ×{item.qty}
                        </span>
                        <span className="shrink-0 font-mono-tabular text-slate-100">
                          {formatRupiah(item.price * item.qty)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between font-semibold text-white">
                      <span>Total Dibayar</span>
                      <span className="font-mono-tabular text-emerald-300">
                        {formatRupiah(receipt.total)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Sisa Saldo</span>
                      <span className="font-mono-tabular text-slate-200">
                        {formatRupiah(receipt.remainingBalance)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-[11px] text-slate-300">
                    Terima kasih sudah belanja di Solo Mart 24J! Barang sudah masuk ke tas belanja.
                  </p>
                </div>
              ) : cartEntries.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
                  <Receipt className="h-8 w-8 text-slate-600" />
                  <p className="mt-2 text-xs font-medium text-slate-300">
                    Keranjang masih kosong
                  </p>
                  <p className="mt-1 max-w-[220px] text-[11px] text-slate-500">
                    Pilih minuman dingin, kopi, roti, atau snack dari rak sebelah kiri lalu bayar di kasir.
                  </p>
                </div>
              ) : (
                <div className="mt-2.5 flex-1 divide-y divide-slate-800/70 overflow-y-auto pr-0.5">
                  {cartEntries.map(({ product, qty }) => (
                    <div key={product.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium text-slate-100">{product.name}</div>
                        <div className="font-mono-tabular text-[10.5px] text-slate-400">
                          {qty} × {formatRupiah(product.price)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-tabular text-xs font-semibold text-sky-300">
                          {formatRupiah(product.price * qty)}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustQty(product.id, -qty, product.stock)}
                          className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                          aria-label={`Hapus ${product.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Payment Footer */}
            <div className="mt-3 border-t border-slate-800 pt-3">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Metode Bayar</span>
                <div className="flex items-center gap-1 rounded border border-slate-800 bg-[#0b1017] p-0.5">
                  {(['QRIS', 'Tunai'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`rounded px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap ${
                        paymentMethod === method
                          ? 'bg-sky-500 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-sm font-semibold">
                <span className="text-slate-200">Total Tagihan</span>
                <span
                  className={`font-mono-tabular ${
                    insufficientBalance ? 'text-rose-400' : 'text-emerald-300'
                  }`}
                >
                  {formatRupiah(totalCost)}
                </span>
              </div>

              {insufficientBalance && (
                <p className="mt-1 text-[11px] text-rose-400">
                  Saldo kurang {formatRupiah(totalCost - walletBalance)} — kurangi beberapa item dulu.
                </p>
              )}

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  disabled={cartEntries.length === 0 || insufficientBalance}
                  onClick={handlePay}
                  className="flex-1 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 whitespace-nowrap"
                >
                  {cartEntries.length === 0
                    ? 'Pilih Barang Dulu'
                    : `Bayar di Kasir (${formatRupiah(totalCost)})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
