<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = Transaction::with('user', 'items.product');

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->date_from) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->date_to) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        return response()->json([
            'data' => $query->orderByDesc('created_at')->paginate($request->per_page ?? 15),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'nullable|string|max:255',
            'customer_phone' => 'nullable|string|max:20',
            'payment_method' => 'required|in:cash,card,transfer',
            'discount' => 'nullable|numeric|min:0',
            'tax' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.subtotal' => 'nullable|numeric|min:0',
            'items.*.discount' => 'nullable|numeric|min:0',
        ]);

        DB::beginTransaction();

        try {
            // Generate reference number
            $refNumber = 'TRX-' . date('YmdHis') . '-' . random_int(1000, 9999);

            // Calculate totals
            $subtotal = 0;
            foreach ($validated['items'] as $item) {
                $itemSubtotal = ($item['unit_price'] * $item['quantity']) - ($item['discount'] ?? 0);
                $subtotal += $itemSubtotal;
            }

            $tax = $validated['tax'] ?? 0;
            $discount = $validated['discount'] ?? 0;
            $total = $subtotal + $tax - $discount;

            // Create transaction
            $transaction = Transaction::create([
                'user_id' => auth()->id(),
                'reference_number' => $refNumber,
                'type' => 'sale',
                'customer_name' => $validated['customer_name'] ?? null,
                'customer_phone' => $validated['customer_phone'] ?? null,
                'subtotal' => $subtotal,
                'tax' => $tax,
                'discount' => $discount,
                'total' => $total,
                'payment_method' => $validated['payment_method'],
                'status' => 'completed',
                'notes' => $validated['notes'] ?? null,
            ]);

            // Create transaction items and update inventory
            foreach ($validated['items'] as $item) {
                $product = Product::find($item['product_id']);

                if (!$product) {
                    throw new \Exception("Produk tidak ditemukan: {$item['product_id']}");
                }

                if ($product->stock < $item['quantity']) {
                    throw new \Exception("Stok {$product->name} tidak cukup. Tersedia: {$product->stock}");
                }

                TransactionItem::create([
                    'transaction_id' => $transaction->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'discount' => $item['discount'] ?? 0,
                    'subtotal' => ($item['unit_price'] * $item['quantity']) - ($item['discount'] ?? 0),
                ]);

                // Update stock
                $product->decrement('stock', $item['quantity']);
            }

            DB::commit();

            return response()->json([
                'message' => 'Transaksi berhasil dibuat',
                'data' => $transaction->load('items', 'user'),
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    public function show(Transaction $transaction)
    {
        return response()->json([
            'data' => $transaction->load('user', 'items.product'),
        ]);
    }

    public function getSalesReport(Request $request)
    {
        $query = Transaction::where('type', 'sale');

        if ($request->date_from) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->date_to) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $totalSales = $query->sum('total');
        $totalTransactions = $query->count();
        $totalDiscount = $query->sum('discount');
        $totalTax = $query->sum('tax');

        $salesByPaymentMethod = $query->groupBy('payment_method')
            ->selectRaw('payment_method, COUNT(*) as count, SUM(total) as total')
            ->get();

        return response()->json([
            'data' => [
                'period' => [
                    'from' => $request->date_from,
                    'to' => $request->date_to,
                ],
                'total_sales' => $totalSales,
                'total_transactions' => $totalTransactions,
                'total_discount' => $totalDiscount,
                'total_tax' => $totalTax,
                'sales_by_payment_method' => $salesByPaymentMethod,
            ],
        ]);
    }
}
