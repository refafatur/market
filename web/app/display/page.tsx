"use client";

import { useEffect, useState } from "react";
import realtimeServer from "@/lib/realtime-server";
import { formatRupiah } from "@/lib/currency";
import { ShoppingCart, RefreshCw, CheckCircle, Package, Hash, Receipt } from "lucide-react";

interface CartItem {
  product_id: number;
  product_name: string;
  product_sku: string;
  product_image?: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface Transaction {
  transaction_id?: number;
  customer_name: string;
  payment_method: string;
  total: number;
  items: CartItem[];
  timestamp: string;
}

export default function DisplayPage() {
  const [displayCart, setDisplayCart] = useState<CartItem[]>([]);
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(
    null,
  );
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  useEffect(() => {
    console.log("[Display] Subscribing to realtime events");

    // Subscribe to cart updates
    const unsubscribeCart = realtimeServer.subscribe(
      "cartUpdated",
      (cartData: CartItem[]) => {
        console.log("[Display] Received cartUpdated event:", cartData);
        setDisplayCart(cartData);
      },
    );

    // Subscribe to transaction completion
    const unsubscribeTransaction = realtimeServer.subscribe(
      "transactionCompleted",
      (transactionData: Transaction) => {
        console.log(
          "[Display] Received transactionCompleted event:",
          transactionData,
        );
        setLastTransaction(transactionData);
        setShowPrintPreview(true);
        // Auto-hide print preview after 5 seconds
        const timer = setTimeout(() => {
          setShowPrintPreview(false);
          setLastTransaction(null);
        }, 5000);
        return () => clearTimeout(timer);
      },
    );

    // Subscribe to display clear
    const unsubscribeClear = realtimeServer.subscribe("displayClear", () => {
      console.log("[Display] Received displayClear event");
      setDisplayCart([]);
    });

    return () => {
      console.log("[Display] Unsubscribing from realtime events");
      unsubscribeCart();
      unsubscribeTransaction();
      unsubscribeClear();
    };
  }, []);

  const calculateTotal = () => {
    const total = displayCart.reduce((sum, item) => {
      const itemSubtotal = Number(item.subtotal) || 0;
      return sum + itemSubtotal;
    }, 0);
    return total;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-indigo-50/30 p-6 lg:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-3 bg-white rounded-2xl px-6 py-3 shadow-sm border border-slate-100 mb-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <ShoppingCart size={20} className="text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-xl font-bold text-slate-900">
                Display Outlet
              </h1>
              <p className="text-xs text-slate-500 font-medium">Real-time Product Display</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Current Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 lg:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <Package size={20} className="text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Produk Terjual
                  </h2>
                  <p className="text-xs text-slate-500">{displayCart.length} items</p>
                </div>
              </div>

              {displayCart.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <RefreshCw
                      size={28}
                      className="text-slate-400 animate-spin"
                    />
                  </div>
                  <p className="text-lg text-slate-600 font-semibold mb-1">
                    Menunggu produk...
                  </p>
                  <p className="text-sm text-slate-400">
                    Tambahkan produk di dashboard untuk melihatnya di sini
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {displayCart.map((item, index) => (
                    <div
                      key={`${item.product_id}-${index}`}
                      className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all animate-fade-in"
                    >
                      {/* Product Image */}
                      {item.product_image ? (
                        <img
                          src={`${process.env.NEXT_PUBLIC_APP_URL}/storage/${item.product_image}`}
                          alt={item.product_name}
                          className="h-16 w-16 rounded-xl object-cover flex-shrink-0 border border-slate-200"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0 border border-slate-200">
                          <Package size={20} className="text-slate-400" />
                        </div>
                      )}

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-semibold text-slate-900 truncate">
                          {item.product_name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          SKU: {item.product_sku}
                        </p>
                      </div>

                      {/* Quantity */}
                      <div className="text-center">
                        <p className="text-[10px] font-semibold text-slate-500 uppercase">Qty</p>
                        <p className="text-2xl font-bold text-indigo-600">
                          {item.quantity}
                        </p>
                      </div>

                      {/* Unit Price */}
                      <div className="text-right hidden md:block">
                        <p className="text-[10px] font-semibold text-slate-500 uppercase">Harga</p>
                        <p className="text-sm font-medium text-slate-700">
                          {formatRupiah(item.unit_price)}
                        </p>
                      </div>

                      {/* Subtotal */}
                      <div className="text-right min-w-[110px]">
                        <p className="text-[10px] font-semibold text-slate-500 uppercase">Subtotal</p>
                        <p className="text-lg font-bold text-emerald-600">
                          {formatRupiah(item.subtotal)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          <div>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-6">
              <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
                <Receipt size={18} className="text-slate-500" />
                Summary
              </h3>

              <div className="space-y-3 mb-6">
                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                  <p className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">Total Items</p>
                  <p className="text-3xl font-bold text-indigo-600 mt-1">
                    {displayCart.length}
                  </p>
                </div>

                <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
                  <p className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider">Total Quantity</p>
                  <p className="text-3xl font-bold text-emerald-600 mt-1">
                    {displayCart.reduce((sum, item) => sum + item.quantity, 0)}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 p-4 rounded-xl">
                  <p className="text-[10px] font-semibold text-amber-700 uppercase tracking-wider mb-1">Total Harga</p>
                  <p className="text-3xl font-bold text-amber-600">
                    {formatRupiah(calculateTotal())}
                  </p>
                </div>
              </div>

              {displayCart.length > 0 && (
                <div className="bg-indigo-600 text-white rounded-xl p-4 text-center shadow-lg shadow-indigo-600/20">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-200">Status</p>
                  <p className="text-sm font-bold mt-0.5">Menunggu pembayaran...</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Thank You Modal */}
        {showPrintPreview && lastTransaction && (
          <div className="fixed inset-0 modal-overlay flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 text-center border border-slate-100">
              <div className="mb-6">
                <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto">
                  <CheckCircle
                    size={42}
                    className="text-emerald-500 animate-pulse"
                  />
                </div>
              </div>

              <h2 className="text-3xl font-bold text-slate-900 mb-1">
                Terima Kasih!
              </h2>
              <p className="text-base text-slate-500 mb-6">
                Telah berbelanja di toko kami
              </p>

              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-2xl p-6 mb-6 border border-indigo-100">
                <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Total Pembayaran</p>
                <p className="text-3xl font-bold text-indigo-600">
                  {formatRupiah(lastTransaction.total)}
                </p>
                <p className="text-xs text-slate-500 mt-3">
                  {lastTransaction.items.length} Item |{" "}
                  {lastTransaction.items.reduce(
                    (sum: number, item: CartItem) => sum + item.quantity,
                    0,
                  )}{" "}
                  Produk
                </p>
              </div>

              <div className="space-y-1 mb-6">
                <p className="text-base font-semibold text-slate-900">
                  {lastTransaction.customer_name}
                </p>
                <p className="text-xs text-slate-500">
                  {new Date(lastTransaction.timestamp).toLocaleString("id-ID")}
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm font-semibold mb-4">
                <CheckCircle size={16} />
                Pembayaran Berhasil
              </div>

              <p className="text-sm text-slate-400 italic">
                Sampai jumpa kembali dan terima kasih atas kunjungan Anda
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
