<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\TransactionItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CustomerController extends Controller
{
    /**
     * Browse products - paginated, filterable by category and search
     */
    public function products(Request $request)
    {
        $query = Product::with('category')
            ->where('is_active', true);

        if ($request->category_id) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->sort === 'price_low') {
            $query->orderBy('price', 'asc');
        } elseif ($request->sort === 'price_high') {
            $query->orderBy('price', 'desc');
        } elseif ($request->sort === 'newest') {
            $query->orderBy('created_at', 'desc');
        } else {
            $query->orderBy('name', 'asc');
        }

        return response()->json([
            'data' => $query->paginate($request->per_page ?? 20),
        ]);
    }

    /**
     * Get a single product detail
     */
    public function productDetail(Product $product)
    {
        if (!$product->is_active) {
            return response()->json(['message' => 'Product not found'], 404);
        }

        return response()->json([
            'data' => $product->load('category'),
        ]);
    }

    /**
     * List all categories with product count
     */
    public function categories()
    {
        $categories = Category::withCount(['products' => function ($query) {
            $query->where('is_active', true);
        }])->get();

        return response()->json([
            'data' => $categories,
        ]);
    }

    /**
     * Featured products (e.g., newest or most stocked)
     */
    public function featuredProducts()
    {
        $featured = Product::with('category')
            ->where('is_active', true)
            ->where('stock', '>', 0)
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return response()->json([
            'data' => $featured,
        ]);
    }

    /**
     * Place an order from customer cart
     */
    public function placeOrder(Request $request)
    {
        $validated = $request->validate([
            'payment_method' => 'required|in:cash,card,transfer',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        DB::beginTransaction();

        try {
            $subtotal = 0;
            $itemsData = [];

            foreach ($validated['items'] as $item) {
                $product = Product::find($item['product_id']);

                if (!$product || !$product->is_active) {
                    throw new \Exception("Produk tidak tersedia: {$item['product_id']}");
                }

                if ($product->stock < $item['quantity']) {
                    throw new \Exception("Stok {$product->name} tidak cukup. Tersedia: {$product->stock}");
                }

                $itemSubtotal = $product->price * $item['quantity'];
                $subtotal += $itemSubtotal;

                $itemsData[] = [
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'unit_price' => $product->price,
                    'discount' => 0,
                    'subtotal' => $itemSubtotal,
                ];
            }

            $refNumber = 'CUST-' . date('YmdHis') . '-' . random_int(1000, 9999);

            $transaction = Transaction::create([
                'user_id' => auth()->id(),
                'reference_number' => $refNumber,
                'type' => 'sale',
                'customer_name' => auth()->user()->name,
                'customer_phone' => null,
                'subtotal' => $subtotal,
                'tax' => 0,
                'discount' => 0,
                'total' => $subtotal,
                'payment_method' => $validated['payment_method'],
                'status' => 'completed',
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($itemsData as $itemData) {
                TransactionItem::create(array_merge($itemData, [
                    'transaction_id' => $transaction->id,
                ]));

                // Decrement stock
                Product::where('id', $itemData['product_id'])
                    ->decrement('stock', $itemData['quantity']);
            }

            DB::commit();

            return response()->json([
                'message' => 'Order berhasil dibuat',
                'data' => $transaction->load('items.product'),
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Get customer's own order history
     */
    public function orders(Request $request)
    {
        $orders = Transaction::with('items.product')
            ->where('user_id', auth()->id())
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 15);

        return response()->json([
            'data' => $orders,
        ]);
    }

    /**
     * Get a single order detail (only if it belongs to the customer)
     */
    public function orderDetail(Transaction $transaction)
    {
        if ($transaction->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json([
            'data' => $transaction->load('items.product'),
        ]);
    }
}
