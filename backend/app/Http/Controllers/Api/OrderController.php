<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Exception;

class OrderController extends Controller
{
    /**
     * Display a listing of orders
     */
    public function index()
    {
        $orders = Order::with(['customer', 'user', 'items.product'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($orders);
    }

    /**
     * Store a newly created order
     */
    public function store(Request $request)
    {
        // ✅ Validation supports either existing OR walk‑in customer
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'customer.name' => 'required_without:customer_id|string|max:255',
            'customer.address' => 'nullable|string|max:255',
            'customer.phone' => 'nullable|string|max:50',

            'total_amount' => 'required|numeric|min:0',
            'status' => 'nullable|in:pending,completed,cancelled',

            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        DB::beginTransaction();

        try {
            /**
             * ✅ Handle customer
             * - Use existing customer if customer_id is provided
             * - Otherwise create a new (walk‑in) customer
             */
            if ($request->customer_id) {
                $customerId = $request->customer_id;
            } else {
                $customer = Customer::create([
                    'name' => $request->customer['name'],
                    'address' => $request->customer['address'] ?? null,
                    'phone' => $request->customer['phone'] ?? null,
                ]);

                $customerId = $customer->id;
            }

            /**
             * ✅ Create Order
             */
            $order = Order::create([
                'customer_id'  => $customerId,
                'user_id'      => $request->user()->id,
                'order_number' => 'ORD-' . time(),
                'total_amount' => $validated['total_amount'],
                'status'       => $validated['status'] ?? 'pending',
                'order_date'   => now(),
            ]);

            /**
             * ✅ Process Order Items
             */
            foreach ($validated['items'] as $item) {
                $product = Product::findOrFail($item['product_id']);

                // ❌ Prevent expired products
                if ($product->expiry_date && $product->expiry_date->isPast()) {
                    throw new Exception("Product {$product->name} has expired.");
                }

                // ❌ Prevent overselling
                if ($product->quantity < $item['quantity']) {
                    throw new Exception(
                        "Insufficient stock for {$product->name}. Available: {$product->quantity}"
                    );
                }

                // ✅ Create order item
                OrderItem::create([
                    'order_id'   => $order->id,
                    'product_id' => $product->id,
                    'quantity'   => $item['quantity'],
                    'unit_price'=> $item['unit_price'],
                    'total_price'=> $item['quantity'] * $item['unit_price'],
                ]);

                // ✅ Deduct stock
                $product->decrement('quantity', $item['quantity']);
            }

            DB::commit();

            return response()->json(
                $order->load(['customer', 'user', 'items.product']),
                Response::HTTP_CREATED
            );

        } catch (Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Order failed',
                'error'   => $e->getMessage(),
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }

    /**
     * Show a single order
     */
    public function show($id)
    {
        $order = Order::with(['customer', 'user', 'items.product'])
            ->findOrFail($id);

        return response()->json($order);
    }

    /**
     * Update order (status / notes)
     */
    public function update(Request $request, $id)
    {
        $order = Order::findOrFail($id);

        $validated = $request->validate([
            'status' => 'sometimes|in:pending,completed,cancelled',
        ]);

        $order->update($validated);

        return response()->json($order);
    }

    /**
     * Delete an order
     */
    public function destroy($id)
    {
        $order = Order::findOrFail($id);

        $order->items()->delete();
        $order->delete();

        return response()->json(null, Response::HTTP_NO_CONTENT);
    }
}