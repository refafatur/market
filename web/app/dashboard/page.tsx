"use client";

import { useEffect, useState, useRef } from "react";
import api from "@/lib/api";
import realtimeServer from "@/lib/realtime-server";
import { formatRupiah, formatCurrency } from "@/lib/currency";
import {
  BarChart,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Plus,
  Trash2,
  AlertCircle,
  Printer,
  Camera,
  TrendingDown,
  PieChart,
  Package,
  Users,
  Minus,
  X,
} from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import BarcodeScanner from "@/components/BarcodeScanner";
import {
  LineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface Transaction {
  id: number;
  user_id: number;
  reference_number: string;
  type: string;
  customer_name?: string;
  customer_phone?: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  payment_method: string;
  status: string;
  notes?: string;
  created_at: string;
  items: TransactionItem[];
}

interface TransactionItem {
  id: number;
  transaction_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  discount: number;
  subtotal: number;
  product?: {
    id: number;
    name: string;
    cost: number;
    price: number;
  };
}

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  stock: number;
  category_id: number;
  image_path?: string;
}

interface CartItem {
  product_id: number;
  product_name: string;
  product_sku: string;
  product_image?: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface Receipt {
  transaction_id?: number;
  customer_name: string;
  payment_method: string;
  total: number;
  items: CartItem[];
  timestamp: string;
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const isCashier = user?.role === "cashier";
  const isAdmin = user?.role === "admin";
  const isWarehouse = user?.role === "warehouse";

  const [stats, setStats] = useState({
    totalSales: 0, totalTransactions: 0, totalProducts: 0, totalUsers: 0,
    totalRevenue: 0, totalCost: 0, totalProfit: 0, allTransactions: [] as Transaction[],
  });

  const [chartData, setChartData] = useState<Array<{ date: string; revenue: number; cost: number; profit: number; transactions: number; }>>([]);
  const [paymentMethodData, setPaymentMethodData] = useState<Array<{ name: string; value: number; color: string; }>>([]);

  const [warehouseProducts, setWarehouseProducts] = useState<Product[]>([]);
  const [lowStockAlert, setLowStockAlert] = useState<Product[]>([]);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<Receipt | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState("");
  const barcodeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAdmin) { fetchStats(); } else if (isCashier) { fetchCategories(); fetchProducts(); } else if (isWarehouse) { fetchWarehouseProducts(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, isCashier, isWarehouse]);

  useEffect(() => {
    if (!showScanner && isCashier) { setTimeout(() => { barcodeInputRef.current?.focus(); }, 100); }
  }, [showScanner, isCashier]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [transactionsRes, productsRes, usersRes] = await Promise.all([
        api.get("/transactions?per_page=500"), api.get("/products?per_page=1"), api.get("/users?per_page=1"),
      ]);
      const transactions = transactionsRes.data.data.data || [];
      let totalRevenue = 0; let totalCost = 0; let totalTransactionCount = 0;
      const dailyData: { [key: string]: { revenue: number; cost: number; profit: number; transactions: number; }; } = {};
      const paymentMethods: { [key: string]: number; } = {};

      for (const transaction of transactions) {
        if (transaction.type !== "sale") continue;
        totalRevenue += transaction.total; totalTransactionCount++;
        let transactionCost = 0;
        if (transaction.items && Array.isArray(transaction.items)) { for (const item of transaction.items) { transactionCost += (item.product?.cost || 0) * item.quantity; } }
        totalCost += transactionCost;
        const date = new Date(transaction.created_at);
        const dateKey = date.toLocaleDateString("id-ID", { year: "numeric", month: "2-digit", day: "2-digit" });
        if (!dailyData[dateKey]) { dailyData[dateKey] = { revenue: 0, cost: 0, profit: 0, transactions: 0 }; }
        dailyData[dateKey].revenue += transaction.total; dailyData[dateKey].cost += transactionCost;
        dailyData[dateKey].profit = dailyData[dateKey].revenue - dailyData[dateKey].cost; dailyData[dateKey].transactions++;
        const method = transaction.payment_method || "cash";
        paymentMethods[method] = (paymentMethods[method] || 0) + transaction.total;
      }

      const chartDataArray = Object.entries(dailyData).map(([date, data]) => ({ date, ...data })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-14);
      const paymentColors: { [key: string]: string } = { cash: "#10b981", tunai: "#10b981", card: "#6366f1", kartu: "#6366f1", transfer: "#8b5cf6" };
      const paymentData = Object.entries(paymentMethods).map(([method, value]) => ({ name: method.charAt(0).toUpperCase() + method.slice(1), value, color: paymentColors[method.toLowerCase()] || "#6366f1" }));

      setStats({ totalSales: totalRevenue, totalTransactions: totalTransactionCount, totalProducts: productsRes.data.data.total || 0, totalUsers: usersRes.data.data.total || 0, totalRevenue, totalCost, totalProfit: totalRevenue - totalCost, allTransactions: transactions });
      setChartData(chartDataArray); setPaymentMethodData(paymentData);
    } catch (error) { console.error("Error fetching stats:", error); } finally { setLoading(false); }
  };

  const fetchCategories = async () => { try { const response = await api.get("/categories"); setCategories(response.data.data || []); } catch (error) { console.error("Error fetching categories:", error); } };

  const fetchProducts = async () => {
    try { setLoading(true); const response = await api.get("/products"); setProducts(response.data.data.data || response.data.data || []);
      if (response.data.data && response.data.data.length > 0 && !selectedCategory) { setSelectedCategory(response.data.data[0].category_id); }
    } catch (error) { console.error("Error fetching products:", error); } finally { setLoading(false); }
  };

  const getFilteredProducts = () => { if (!selectedCategory) return products; return products.filter((p) => p.category_id === selectedCategory); };

  const fetchWarehouseProducts = async () => {
    try { setLoading(true); const response = await api.get("/products?per_page=1000"); const allProducts = response.data.data.data || response.data.data || [];
      setWarehouseProducts(allProducts); const low = allProducts.filter((p: Product) => p.stock <= 10); setLowStockAlert(low.sort((a: Product, b: Product) => a.stock - b.stock));
    } catch (error) { console.error("Error fetching warehouse products:", error); } finally { setLoading(false); }
  };

  const addToCart = (product: Product) => {
    if (product.stock === 0) { setError("Produk stok habis"); return; }
    const unitPrice = Number(product.price);
    const existingItem = cart.find((item) => item.product_id === product.id);
    let newCart: CartItem[];
    if (existingItem) {
      newCart = cart.map((item) => item.product_id === product.id ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.unit_price } : item);
    } else {
      newCart = [...cart, { product_id: product.id, product_name: product.name, product_sku: product.sku, product_image: product.image_path, quantity: 1, unit_price: unitPrice, subtotal: unitPrice }];
    }
    setCart(newCart); setError(""); realtimeServer.notifyCartUpdated(newCart);
  };

  const removeFromCart = (productId: number) => { const newCart = cart.filter((item) => item.product_id !== productId); setCart(newCart); realtimeServer.notifyCartUpdated(newCart); };

  const updateQuantity = (productId: number, newQuantity: number) => {
    const validQuantity = parseInt(String(newQuantity)) || 0;
    if (validQuantity <= 0) { removeFromCart(productId); return; }
    const newCart = cart.map((item) => item.product_id === productId ? { ...item, quantity: validQuantity, subtotal: validQuantity * Number(item.unit_price) } : item);
    setCart(newCart); realtimeServer.notifyCartUpdated(newCart);
  };

  const calculateTotal = () => cart.reduce((sum, item) => sum + (Number(item.subtotal) || 0), 0);

  const handleScan = async (barcode: string) => {
    try {
      const response = await api.get(`/products/barcode/${barcode}`); const product = response.data.data;
      if (product) { addToCart({ id: product.id, name: product.name, sku: product.sku, price: product.price, stock: product.stock, category_id: product.category_id, image_path: product.image_path }); setShowScanner(false); setBarcodeInput(""); setError(""); }
    } catch (error: unknown) { const err = error as Record<string, unknown> & { response?: { data?: Record<string, unknown> } }; setError((err.response?.data?.message as string) || "Produk dengan barcode ini tidak ditemukan"); setBarcodeInput(""); }
  };

  const getReceiptHTML = (receipt: Receipt) => {
    const itemsHTML = receipt.items.map((item: CartItem) => `
      <div style="display: flex; justify-content: space-between; font-size: 11px; margin: 4px 0; border-bottom: 1px solid #eee; padding-bottom: 4px;">
        <span style="flex: 1; max-width: 120px; word-wrap: break-word;">${item.product_name}</span>
        <span style="text-align: center; min-width: 40px;">${item.quantity}x</span>
        <span style="text-align: right; min-width: 70px;">Rp ${item.subtotal.toLocaleString("id-ID", { minimumFractionDigits: 0 })}</span>
      </div>
    `).join("");
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Struk Pembelian</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Courier New',monospace;background:#f5f5f5;padding:10mm}.receipt{width:80mm;background:white;margin:0 auto;padding:8mm;box-shadow:0 0 10px rgba(0,0,0,0.1)}.header{text-align:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:8px}.store-name{font-size:18px;font-weight:bold;margin-bottom:2px}.store-info{font-size:10px;color:#555}.transaction-info{font-size:10px;margin:8px 0;padding-bottom:8px;border-bottom:1px dashed #000;line-height:1.5}.info-row{display:flex;justify-content:space-between;margin:2px 0}.info-label{font-weight:bold;min-width:60px}.items-section{margin:8px 0;padding-bottom:8px;border-bottom:1px dashed #000}.items-header{display:flex;justify-content:space-between;font-size:10px;font-weight:bold;margin-bottom:4px;border-bottom:1px solid #000;padding-bottom:2px}.total-section{margin:8px 0;padding-top:8px;border-top:2px solid #000}.total-row{display:flex;justify-content:space-between;font-size:11px;margin:3px 0;font-weight:bold}.final-total{display:flex;justify-content:space-between;font-size:13px;font-weight:bold;margin:5px 0;padding:5px 0;border-top:1px solid #000;border-bottom:1px solid #000}.footer{text-align:center;margin-top:12px;font-size:10px;line-height:1.6;color:#555}.thank-you{font-size:12px;font-weight:bold;color:#000;margin-bottom:4px}@media print{body{margin:0;padding:0;background:white}.receipt{width:80mm;box-shadow:none;margin:0;padding:5mm}}</style></head><body><div class="receipt"><div class="header"><div class="store-name">MARKET TOKO</div><div class="store-info">Supermarket</div></div><div class="transaction-info"><div class="info-row"><span class="info-label">Tanggal:</span><span>${new Date(receipt.timestamp).toLocaleString("id-ID", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span></div><div class="info-row"><span class="info-label">Kasir:</span><span>${receipt.customer_name || "Umum"}</span></div><div class="info-row"><span class="info-label">Metode:</span><span>${["cash", "tunai"].includes(receipt.payment_method.toLowerCase()) ? "Tunai" : ["card", "kartu"].includes(receipt.payment_method.toLowerCase()) ? "Kartu" : "Transfer"}</span></div></div><div class="items-section"><div class="items-header"><span class="item-name">Produk</span><span class="item-qty">Qty</span><span class="item-price">Harga</span></div>${itemsHTML}</div><div class="total-section"><div class="total-row"><span>Subtotal:</span><span>Rp ${receipt.total.toLocaleString("id-ID", { minimumFractionDigits: 0 })}</span></div><div class="final-total"><span>TOTAL:</span><span>Rp ${receipt.total.toLocaleString("id-ID", { minimumFractionDigits: 0 })}</span></div></div><div class="footer"><div class="thank-you">✓ Transaksi Sukses</div><div style="margin-top:6px;">Terima kasih telah berbelanja</div><div>Selamat datang kembali</div></div></div></body></html>`;
  };

  const handlePrint = (receipt: Receipt) => {
    const printWindow = window.open("", "", "height=600,width=800");
    if (printWindow) { printWindow.document.write(getReceiptHTML(receipt)); printWindow.document.close(); setTimeout(() => { printWindow.print(); printWindow.close(); }, 250); }
  };

  const handleCompleteTransaction = async () => {
    if (cart.length === 0) { setError("Tambahkan minimal 1 produk ke keranjang"); return; }
    try {
      setError(""); setSubmitting(true);
      const items = cart.map((item) => ({ product_id: item.product_id, quantity: item.quantity, unit_price: item.unit_price, subtotal: item.subtotal }));
      const payload = { customer_name: customerName || null, payment_method: paymentMethod, total: calculateTotal(), items };
      const response = await api.post("/transactions", payload);
      const receiptData = { transaction_id: response.data.data?.id, customer_name: customerName || "Umum", payment_method: paymentMethod, total: calculateTotal(), items: cart, timestamp: new Date().toISOString() };
      setLastReceipt(receiptData); setShowPrintModal(true); realtimeServer.notifyTransactionCompleted(receiptData);
      setCart([]); setCustomerName(""); setPaymentMethod("cash"); setError(""); realtimeServer.notifyDisplayClear(); await fetchProducts();
    } catch (error: unknown) {
      const err = error as Record<string, unknown> & { response?: { data?: unknown } };
      const errorData = err.response?.data as Record<string, unknown>;
      setError((errorData?.message as string) || (errorData?.errors ? JSON.stringify(errorData.errors) : "Gagal membuat transaksi"));
    } finally { setSubmitting(false); }
  };

  const statCards = [
    { label: "Total Pendapatan", value: `Rp ${stats.totalRevenue.toLocaleString("id-ID")}`, icon: DollarSign, color: "bg-emerald-500", lightBg: "bg-emerald-50", textColor: "text-emerald-600" },
    { label: "Total Biaya", value: `Rp ${stats.totalCost.toLocaleString("id-ID")}`, icon: TrendingDown, color: "bg-rose-500", lightBg: "bg-rose-50", textColor: "text-rose-600" },
    { label: "Keuntungan", value: `Rp ${stats.totalProfit.toLocaleString("id-ID")}`, icon: TrendingUp, color: "bg-indigo-500", lightBg: "bg-indigo-50", textColor: "text-indigo-600" },
    { label: "Transaksi", value: stats.totalTransactions, icon: ShoppingCart, color: "bg-amber-500", lightBg: "bg-amber-50", textColor: "text-amber-600" },
  ];

  // ==================== CASHIER POS VIEW ====================
  if (isCashier) {
    return (
      <div className="animate-fade-in">
        {error && (
          <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-rose-700 text-sm font-medium animate-fade-in">
            <AlertCircle size={16} className="flex-shrink-0" /><span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-4 gap-5">
          {/* Kategori & Produk */}
          <div className="col-span-3">
            {/* Kategori */}
            <div className="mb-5 bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
              <h2 className="text-sm font-bold text-slate-900 mb-3">Kategori</h2>
              <div className="flex gap-2 overflow-x-auto pb-1">
                <button onClick={() => setSelectedCategory(null)} className={`px-4 py-2 rounded-xl whitespace-nowrap text-sm font-medium transition-all ${selectedCategory === null ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  Semua
                </button>
                {categories.map((category) => (
                  <button key={category.id} onClick={() => setSelectedCategory(category.id)} className={`px-4 py-2 rounded-xl whitespace-nowrap text-sm font-medium transition-all ${selectedCategory === category.id ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid Produk */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
              <h2 className="text-sm font-bold text-slate-900 mb-4">Produk</h2>
              {loading ? (
                <div className="text-center py-12"><div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div><p className="text-sm text-slate-500">Loading...</p></div>
              ) : getFilteredProducts().length === 0 ? (
                <div className="text-center py-12"><div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3"><Package size={20} className="text-slate-400" /></div><p className="text-sm text-slate-500">Tidak ada produk dalam kategori ini</p></div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {getFilteredProducts().map((product) => (
                    <div key={product.id} className="border border-slate-100 rounded-xl p-3 hover:border-indigo-200 hover:shadow-md transition-all group">
                      {product.image_path ? (
                        <img src={`${process.env.NEXT_PUBLIC_APP_URL}/storage/${product.image_path}`} alt={product.name} className="h-28 rounded-lg mb-2.5 w-full object-cover" />
                      ) : (
                        <div className="bg-slate-50 h-28 rounded-lg mb-2.5 flex items-center justify-center border border-slate-100"><Package size={28} className="text-slate-300" /></div>
                      )}
                      <h3 className="font-semibold text-slate-900 text-xs mb-0.5 truncate">{product.name}</h3>
                      <p className="text-[10px] text-slate-400 mb-1.5 font-mono">{product.sku}</p>
                      <p className="text-sm font-bold text-indigo-600 mb-1.5">{formatRupiah(product.price)}</p>
                      <p className="text-[10px] text-slate-500 mb-2.5">Stok: <span className={product.stock <= 5 ? "text-rose-600 font-bold" : "text-slate-600"}>{product.stock}</span></p>
                      <button onClick={() => addToCart(product)} disabled={product.stock === 0} className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-sm">
                        <Plus size={13} /> Tambah
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Keranjang */}
          <div className="col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 h-screen sticky top-0 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShoppingCart size={16} className="text-indigo-600" /> Keranjang ({cart.length})
                </h2>
              </div>

              {/* Items */}
              <div className="border border-slate-100 rounded-xl bg-slate-50/50 flex-1 overflow-y-auto mb-3 min-h-0">
                {cart.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-xs">Keranjang kosong</div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {cart.map((item) => (
                      <div key={item.product_id} className="p-3 bg-white">
                        <div className="flex gap-2 mb-2">
                          {item.product_image ? (
                            <img src={`${process.env.NEXT_PUBLIC_APP_URL}/storage/${item.product_image}`} alt={item.product_name} className="h-12 w-12 rounded-lg object-cover flex-shrink-0 border border-slate-100" />
                          ) : (
                            <div className="h-12 w-12 rounded-lg bg-slate-50 flex items-center justify-center flex-shrink-0 border border-slate-100"><Package size={14} className="text-slate-400" /></div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-[11px] text-slate-900 truncate">{item.product_name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{item.product_sku}</p>
                          </div>
                          <button onClick={() => removeFromCart(item.product_id)} className="text-slate-400 hover:text-rose-500 p-1 flex-shrink-0 transition-colors"><Trash2 size={12} /></button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-0.5 border border-slate-200 rounded-lg overflow-hidden">
                            <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)} className="px-2 py-1 text-slate-500 hover:bg-slate-50 text-xs"><Minus size={10} /></button>
                            <input type="number" value={item.quantity} onChange={(e) => updateQuantity(item.product_id, parseInt(e.target.value) || 0)} className="w-8 text-center text-xs border-0 outline-none bg-transparent font-semibold" min="1" />
                            <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)} className="px-2 py-1 text-slate-500 hover:bg-slate-50 text-xs"><Plus size={10} /></button>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-slate-400">{formatRupiah(item.unit_price)}</p>
                            <p className="font-bold text-xs text-slate-900">{formatRupiah(item.subtotal)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form */}
              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-1">Scan/Input Barcode</label>
                  <div className="flex gap-1.5">
                    <input ref={barcodeInputRef} type="text" value={barcodeInput} onChange={(e) => setBarcodeInput(e.target.value)} onKeyPress={(e) => { if (e.key === "Enter" && barcodeInput.trim()) { handleScan(barcodeInput.trim()); } }} placeholder="Scan barcode..." className="flex-1 px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-slate-900 placeholder:text-slate-400 bg-white transition-all" />
                    <button onClick={() => setShowScanner(true)} className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all flex-shrink-0 shadow-sm" title="Scan barcode"><Camera size={14} /></button>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-1">Nama Pelanggan</label>
                  <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Opsional" className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-slate-900 placeholder:text-slate-400 bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-1">Pembayaran</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-slate-900 bg-white transition-all">
                    <option value="cash">Tunai</option><option value="card">Kartu</option><option value="transfer">Transfer</option>
                  </select>
                </div>
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3">
                  <p className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">Total</p>
                  <p className="text-2xl font-bold text-indigo-600">{formatCurrency(calculateTotal())}</p>
                </div>
                <button onClick={handleCompleteTransaction} disabled={submitting || cart.length === 0} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-indigo-600/20">
                  {submitting ? "Memproses..." : "Selesaikan"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Print Modal */}
        {showPrintModal && lastReceipt && (
          <div className="fixed inset-0 modal-overlay flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-96 overflow-auto p-6 border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-900">Cetak Struk</h3>
                <button onClick={() => { setShowPrintModal(false); setLastReceipt(null); }} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition-colors"><X size={18} /></button>
              </div>
              <p className="text-sm text-slate-500 mb-4">Total: <span className="font-bold text-lg text-emerald-600">{formatRupiah(lastReceipt.total)}</span></p>
              <div className="flex gap-3">
                <button onClick={() => { handlePrint(lastReceipt); setShowPrintModal(false); setLastReceipt(null); }} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20">
                  <Printer size={16} /> Cetak
                </button>
                <button onClick={() => { setShowPrintModal(false); setLastReceipt(null); }} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-sm transition-all">
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {showScanner && (<BarcodeScanner onScan={handleScan} onClose={() => setShowScanner(false)} />)}
      </div>
    );
  }

  // ==================== WAREHOUSE VIEW ====================
  if (isWarehouse) {
    const totalProducts = warehouseProducts.length;
    const totalStock = warehouseProducts.reduce((sum, p) => sum + p.stock, 0);
    const outOfStock = warehouseProducts.filter((p) => p.stock === 0).length;
    const lowStock = lowStockAlert.length;

    const warehouseStats = [
      { label: "Total Produk", value: totalProducts, icon: Package, lightBg: "bg-indigo-50", textColor: "text-indigo-600", iconBg: "bg-indigo-100" },
      { label: "Total Stok", value: totalStock.toLocaleString("id-ID"), icon: TrendingUp, lightBg: "bg-emerald-50", textColor: "text-emerald-600", iconBg: "bg-emerald-100" },
      { label: "Stok Rendah", value: lowStock, icon: AlertCircle, lightBg: "bg-amber-50", textColor: "text-amber-600", iconBg: "bg-amber-100", sub: "(≤ 10 unit)" },
      { label: "Habis", value: outOfStock, icon: AlertCircle, lightBg: "bg-rose-50", textColor: "text-rose-600", iconBg: "bg-rose-100", sub: "perlu restock" },
    ];

    return (
      <div className="animate-fade-in">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-0.5">Selamat datang, {user?.name}! 👋</h1>
          <p className="text-sm text-slate-500">Dashboard Manajemen Gudang</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {warehouseStats.map((stat) => { const Icon = stat.icon; return (
            <div key={stat.label} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</p>
                  <p className={`text-2xl font-bold ${stat.textColor} mt-1`}>{stat.value}</p>
                  {stat.sub && <p className="text-[10px] text-slate-400 mt-0.5">{stat.sub}</p>}
                </div>
                <div className={`${stat.iconBg} p-3 rounded-xl`}><Icon size={22} className={stat.textColor} /></div>
              </div>
            </div>
          ); })}
        </div>

        {/* Low Stock Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-amber-500 to-rose-500 px-5 py-3.5">
            <h2 className="text-base font-bold text-white flex items-center gap-2"><AlertCircle size={18} /> Produk Stok Rendah / Habis</h2>
          </div>
          {lowStockAlert.length === 0 ? (
            <div className="p-8 text-center"><div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-3"><TrendingUp size={20} className="text-emerald-600" /></div><p className="text-sm text-slate-500">Semua produk stoknya mencukupi</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="bg-slate-50/50 border-b border-slate-100">
                  {["Produk","SKU","Stok Saat Ini","Status"].map(h => (<th key={h} className={`px-5 py-3 ${h === "Stok Saat Ini" ? "text-center" : h === "Status" ? "text-right" : "text-left"} text-xs font-semibold text-slate-500 uppercase tracking-wider`}>{h}</th>))}
                </tr></thead>
                <tbody className="divide-y divide-slate-50">
                  {lowStockAlert.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-3.5 text-sm font-medium text-slate-900">{product.name}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-500 font-mono">{product.sku}</td>
                      <td className="px-5 py-3.5 text-center"><span className="text-base font-bold text-slate-900">{product.stock}</span></td>
                      <td className="px-5 py-3.5 text-right">
                        {product.stock === 0 ? (<span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold">🔴 Habis</span>)
                        : product.stock <= 5 ? (<span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold">⚠️ Sangat Rendah</span>)
                        : (<span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-semibold">🟠 Rendah</span>)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* All Products */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 px-5 py-3.5">
            <h2 className="text-base font-bold text-white">Daftar Semua Produk</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="bg-slate-50/50 border-b border-slate-100">
                {["Produk","SKU","Stok","Harga"].map(h => (<th key={h} className={`px-5 py-3 ${h === "Stok" ? "text-center" : h === "Harga" ? "text-right" : "text-left"} text-xs font-semibold text-slate-500 uppercase tracking-wider`}>{h}</th>))}
              </tr></thead>
              <tbody className="divide-y divide-slate-50">
                {warehouseProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-medium text-slate-900">{product.name}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 font-mono">{product.sku}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${product.stock === 0 ? "bg-rose-50 text-rose-700 border border-rose-200" : product.stock <= 10 ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}>
                        {product.stock} unit
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-sm font-semibold text-slate-900">{formatRupiah(product.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ==================== ADMIN VIEW ====================
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-slate-900 mb-0.5">Selamat datang, {user?.name}! 👋</h1>
        <p className="text-sm text-slate-500">Kelola inventaris dan penjualan supermarket Anda</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => { const Icon = card.icon; const isProfit = card.label === "Keuntungan"; return (
          <div key={card.label} className={`bg-white rounded-2xl shadow-sm border ${isProfit ? "border-indigo-200 ring-1 ring-indigo-100" : "border-slate-100"} p-5 hover:shadow-md transition-all`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{card.label}</p>
                <p className={`text-xl font-bold mt-1.5 ${isProfit ? "text-indigo-600" : "text-slate-900"}`}>{loading ? "..." : card.value}</p>
              </div>
              <div className={`${card.lightBg} p-3 rounded-xl`}><Icon size={20} className={card.textColor} /></div>
            </div>
          </div>
        ); })}
      </div>

      {/* Sub Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Margin Keuntungan</p>
          <p className="text-2xl font-bold text-emerald-600">{stats.totalRevenue > 0 ? ((stats.totalProfit / stats.totalRevenue) * 100).toFixed(2) : "0.00"}%</p>
          <p className="text-[10px] text-slate-400 mt-1">dari total pendapatan</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Rata-rata per Transaksi</p>
          <p className="text-2xl font-bold text-indigo-600">{stats.totalTransactions > 0 ? `Rp ${Math.round(stats.totalRevenue / stats.totalTransactions).toLocaleString("id-ID")}` : "Rp 0"}</p>
          <p className="text-[10px] text-slate-400 mt-1">nilai transaksi</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Efisiensi Biaya</p>
          <p className="text-2xl font-bold text-violet-600">{stats.totalRevenue > 0 ? ((stats.totalCost / stats.totalRevenue) * 100).toFixed(2) : "0.00"}%</p>
          <p className="text-[10px] text-slate-400 mt-1">dari pendapatan</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-5 flex items-center gap-2"><TrendingUp size={18} className="text-emerald-600" /> Tren Keuntungan (14 Hari Terakhir)</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" style={{ fontSize: "11px" }} stroke="#94a3b8" />
                <YAxis style={{ fontSize: "11px" }} stroke="#94a3b8" />
                <Tooltip formatter={(value) => `Rp ${Number(value).toLocaleString("id-ID")}`} labelFormatter={(label) => `Tanggal: ${label}`} contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" name="Pendapatan" strokeWidth={2} dot={{ fill: "#10b981", r: 3 }} />
                <Line type="monotone" dataKey="cost" stroke="#f43f5e" name="Biaya" strokeWidth={2} dot={{ fill: "#f43f5e", r: 3 }} />
                <Line type="monotone" dataKey="profit" stroke="#6366f1" name="Keuntungan" strokeWidth={2} dot={{ fill: "#6366f1", r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (<div className="flex items-center justify-center h-[280px] text-sm text-slate-400">Tidak ada data transaksi</div>)}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-5 flex items-center gap-2"><PieChart size={18} className="text-indigo-600" /> Metode Pembayaran</h2>
          {paymentMethodData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <RechartsPieChart>
                <Pie data={paymentMethodData} cx="50%" cy="50%" labelLine={false} label={({ name, percent }: { name?: string; percent?: number }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`} outerRadius={80} fill="#8884d8" dataKey="value" style={{ fontSize: "11px" }}>
                  {paymentMethodData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                </Pie>
                <Tooltip formatter={(value) => `Rp ${Number(value).toLocaleString("id-ID")}`} contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} />
              </RechartsPieChart>
            </ResponsiveContainer>
          ) : (<div className="flex items-center justify-center h-[280px] text-sm text-slate-400">Tidak ada data</div>)}
        </div>
      </div>

      {/* Bottom */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2"><BarChart size={16} className="text-indigo-600" /> Volume Transaksi</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <RechartsBarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" style={{ fontSize: "11px" }} stroke="#94a3b8" />
                <YAxis style={{ fontSize: "11px" }} stroke="#94a3b8" />
                <Tooltip formatter={(value) => `${Number(value)} transaksi`} contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                <Bar dataKey="transactions" fill="#6366f1" name="Jumlah Transaksi" radius={[6, 6, 0, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
          ) : (<div className="flex items-center justify-center h-[220px] text-sm text-slate-400">Tidak ada data</div>)}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2"><ShoppingCart size={16} className="text-amber-600" /> Info Sistem</h2>
          <div className="space-y-3">
            {[{ label: "Total Produk", value: stats.totalProducts }, { label: "Total Pengguna", value: stats.totalUsers }, { label: "Total Transaksi", value: stats.totalTransactions }].map((item) => (
              <div key={item.label} className="flex justify-between items-center pb-2.5 border-b border-slate-50">
                <span className="text-xs text-slate-500">{item.label}</span>
                <span className="font-bold text-sm text-slate-900">{item.value}</span>
              </div>
            ))}
            <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[10px] text-slate-500">ℹ️ Data ditampilkan dari {chartData.length} hari terakhir dengan aktivitas transaksi</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
