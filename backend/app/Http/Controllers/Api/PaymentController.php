<?php

namespace App\Http\Controllers\Api;

use App\Models\Payment;
use App\Models\Receipt;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;

class PaymentController extends BaseController
{
    /**
     * Get all payments
     */
    public function index()
    {
        $payments = Payment::with('order', 'user')->latest()->get();
        return response()->json($payments);
    }

    /**
     * Create payment for an order
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|in:cash,card,cheque,online',
            'notes' => 'nullable|string',
        ]);

        $order = Order::findOrFail($validated['order_id']);

        // Verify amount matches order total
        if ($validated['amount'] != $order->total_amount) {
            return response()->json([
                'message' => 'Payment amount does not match order total',
                'order_total' => $order->total_amount,
                'payment_amount' => $validated['amount']
            ], 422);
        }

        // Generate receipt number
        $receiptNumber = Payment::generateReceiptNumber();

        $payment = Payment::create([
            'order_id' => $validated['order_id'],
            'user_id' => auth()->id(),
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'],
            'receipt_number' => $receiptNumber,
            'notes' => $validated['notes'] ?? null,
            'status' => 'completed'
        ]);

        // Create receipt
        $receipt = Receipt::create([
            'payment_id' => $payment->id,
            'receipt_number' => $receiptNumber,
            'customer_name' => $order->customer->name,
            'customer_phone' => $order->customer->phone,
            'issued_by' => auth()->id(),
            'issued_date' => now(),
            'total_amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'],
            'notes' => $validated['notes'] ?? null
        ]);

        // Update order status to completed
        $order->update(['status' => 'completed']);

        return response()->json([
            'message' => 'Payment processed and receipt issued successfully',
            'payment' => $payment->load('order', 'user'),
            'receipt' => $receipt->load('issuedBy')
        ], 201);
    }

    /**
     * Get payment details
     */
    public function show($id)
    {
        $payment = Payment::with('order', 'user', 'receipt')->findOrFail($id);
        return response()->json($payment);
    }

    /**
     * Get receipt for a payment
     */
    public function getReceipt($paymentId)
    {
        $receipt = Receipt::where('payment_id', $paymentId)->with('issuedBy')->firstOrFail();
        return response()->json($receipt);
    }

    /**
     * Get all receipts issued by a pharmacist
     */
    public function getPharmacistReceipts()
    {
        $receipts = Receipt::where('issued_by', auth()->id())
            ->with('issuedBy')
            ->latest()
            ->get();

        return response()->json($receipts);
    }

    /**
     * Refund a payment
     */
    public function refund($id)
    {
        $payment = Payment::findOrFail($id);

        // Check if user is admin or issued this payment
        if (auth()->user()->role !== 'admin' && $payment->user_id !== auth()->id()) {
            return response()->json([
                'message' => 'Unauthorized to refund this payment'
            ], 403);
        }

        $payment->update(['status' => 'cancelled']);
        $payment->order->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Payment refunded successfully',
            'payment' => $payment
        ]);
    }
}