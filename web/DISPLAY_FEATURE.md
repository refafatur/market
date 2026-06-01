# Real-time Display & Receipt Printing Feature

## Overview

Sistem ini memungkinkan sinkronisasi real-time antara dashboard (kasir) dan display (outlet/layar) dengan fitur cetak struk otomatis.

## Arsitektur

### 1. Real-time Server (`lib/realtime-server.js`)

Event emitter in-memory yang menghubungkan dashboard dan display:

- `cartUpdated`: Dikirim saat item ditambah/dihapus dari keranjang
- `transactionCompleted`: Dikirim saat transaksi selesai dengan data struk
- `displayClear`: Signal untuk membersihkan tampilan display

### 2. Dashboard (`app/dashboard/page.tsx`)

**Perubahan:**

- Import `realtimeServer` dari `lib/realtime-server`
- Emit event setiap kali cart diupdate
- Tambahkan state `lastReceipt` dan `showPrintModal` untuk tracking receipt
- Logic cetak dengan modal preview

**Event Flow:**

```
User Add Item → addToCart() → emit cartUpdated →
Display menerima & tampilkan → Selesai Transaksi →
emit transactionCompleted → Modal Print → Success
```

### 3. Display Page (`app/display/page.tsx`) - NEW

Halaman yang menampilkan real-time produk yang terjual:

**Features:**

- Listen ke event `cartUpdated` dan tampilkan produk
- Listen ke event `transactionCompleted` dan tampilkan receipt preview
- Tombol print struk dengan format thermal printer (80mm)
- Auto-dismiss receipt preview setelah 5 detik
- Summary stats (total items, qty, harga)

**Lokasi:** `http://localhost:3000/display`

## Cara Menggunakan

### Setup 2 Devices/Windows

**Perangkat 1 (Kasir):**

1. Buka `http://localhost:3000/dashboard`
2. Login sebagai cashier
3. Tambahkan produk ke keranjang
4. Isi nama pelanggan & pilih metode pembayaran
5. Klik "Selesaikan"
6. Modal akan muncul - klik "Cetak" untuk print struk

**Perangkat 2 (Display):**

1. Buka `http://localhost:3000/display` di perangkat/monitor lain
2. Tampilan akan kosong sambil menunggu input dari dashboard
3. Saat kasir menambah produk di dashboard, produk akan muncul real-time di display
4. Saat transaksi selesai, receipt preview muncul di display
5. Auto-dismiss setelah 5 detik

### Flow Lengkap

```
Dashboard:
1. Pilih produk → Tambah ke keranjang
   ↓
   Emit: cartUpdated(cartItems)

Display:
   ↓
   Update displayCart dengan items baru
   Tampilkan di list
   Update summary

Dashboard:
2. Selesaikan transaksi
   ↓
   Emit: transactionCompleted(receiptData)
   Emit: displayClear()

Display:
   ↓
   Tampilkan receipt preview
   Auto-dismiss setelah 5 detik
   Clear display
```

## Fitur Cetak Struk

### Format Receipt

- Thermal printer compatible (80mm width)
- Header: Nama toko & info
- Tanggal, pelanggan, metode pembayaran
- Detail items: nama, qty, harga
- Total amount
- Footer: Thank you message

### Tombol Print Tersedia di:

1. **Dashboard**: Modal muncul setelah transaksi selesai
2. **Display**: Tombol "Cetak Struk" di summary section

### Browser Print Settings

Recommended:

- Margin: Minimal
- Paper size: A4 atau custom
- Printer: Thermal printer atau PDF

## Interface Realtime Server

```typescript
// Subscribe ke event
const unsubscribe = realtimeServer.subscribe("cartUpdated", (cartData) => {
  // Handle cart update
});

// Emit event
realtimeServer.notifyCartUpdated(cartItems);
realtimeServer.notifyTransactionCompleted(receiptData);
realtimeServer.notifyDisplayClear();

// Cleanup
unsubscribe();
```

## Type Definitions

```typescript
interface CartItem {
  product_id: number;
  product_name: string;
  product_sku: string;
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
```

## Tips & Troubleshooting

### Issue: Display tidak update saat tambah item

**Solusi:**

- Pastikan kedua halaman terbuka di browser yang sama atau tab terpisah
- Refresh halaman display
- Check browser console untuk error

### Issue: Print tidak berfungsi

**Solusi:**

- Pastikan browser memiliki akses print dialog
- Cek browser privacy settings
- Pop-up blocker mungkin memblokir print window

### Issue: Data tidak sinkron

**Solusi:**

- Real-time server menggunakan in-memory, hanya valid dalam 1 session browser
- Refresh page akan reset semua data
- Untuk production, pertimbangkan menggunakan WebSocket atau Server-Sent Events

## Future Enhancements

1. **WebSocket Integration**: Replace event emitter dengan WebSocket untuk multi-device support
2. **Network Storage**: Simpan receipt history di database
3. **Thermal Printer Direct**: ESC/POS printing untuk thermal printer langsung
4. **QR Code Receipt**: Tambah QR code untuk reference transaksi
5. **Multi-display Support**: Support lebih dari 1 display screen
6. **Offline Mode**: Queue transaksi jika koneksi terputus
