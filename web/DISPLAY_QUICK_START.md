# Quick Start - Display & Receipt Printing

## 3 Files Modified/Created:

### 1. `lib/realtime-server.js` - Real-time Event System

- Event emitter untuk sinkronisasi antar halaman
- Methods: `subscribe()`, `emit()`, `notifyCartUpdated()`, `notifyTransactionCompleted()`, `notifyDisplayClear()`

### 2. `app/dashboard/page.tsx` - Dashboard Update

- Import realtime server
- Emit event saat cart update
- Print modal dengan preview struk
- Function: `getReceiptHTML()`, `handlePrint()`

### 3. `app/display/page.tsx` - NEW Display Page

- Listen ke real-time events
- Tampilkan produk yang dijual
- Auto-print preview saat transaksi selesai
- Summary stats

## URLs

- **Dashboard**: http://localhost:3000/dashboard
- **Display**: http://localhost:3000/display

## Quick Test

1. Open 2 browser windows
2. Window 1: http://localhost:3000/dashboard (login as cashier)
3. Window 2: http://localhost:3000/display
4. Add items in dashboard → see realtime on display
5. Complete transaction → receipt preview on display + print modal on dashboard

## Key Features

✅ Real-time product sync  
✅ Print receipt with modal preview  
✅ Auto-dismiss receipt on display  
✅ TypeScript type-safe  
✅ Mobile responsive display

## Note

This implementation uses in-memory event emitter. For production with real servers:

- Replace with WebSocket for network communication
- Store receipts in database
- Support multiple physical displays
