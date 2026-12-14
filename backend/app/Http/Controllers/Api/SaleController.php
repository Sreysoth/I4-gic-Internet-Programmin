<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class SaleController extends Controller
{
    public function index()
    {
        return response()->json(
            Sale::with(['items.variant.product', 'payments', 'user'])
                ->latest()
                ->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.variant_id' => 'required|integer|distinct|exists:product_variants,id',
            'items.*.qty' => 'required|integer|min:1',
            'discount' => 'nullable|numeric|min:0',
            'payment_method' => 'required|in:Cash,Card,QR',
            'amount_received' => 'required_if:payment_method,Cash|nullable|numeric|min:0',
        ]);

        return DB::transaction(function () use ($data, $request) {
            $subtotal = 0;
            $lineRows = [];

            foreach ($data['items'] as $item) {
                $variant = ProductVariant::with('product')
                    ->lockForUpdate()
                    ->findOrFail($item['variant_id']);

                if ($variant->quantity < $item['qty']) {
                    return response()->json([
                        'message' => "Insufficient stock for {$variant->sku} ({$variant->quantity} left)",
                    ], 422);
                }

                $unitPrice = (float) $variant->product->price;
                $lineTotal = $unitPrice * (int) $item['qty'];
                $subtotal += $lineTotal;

                $lineRows[] = [
                    'variant' => $variant,
                    'qty' => (int) $item['qty'],
                    'unit_price' => $unitPrice,
                    'line_total' => $lineTotal,
                ];
            }

            $discount = (float) ($data['discount'] ?? 0);
            if ($discount > $subtotal) {
                throw ValidationException::withMessages([
                    'discount' => 'Discount cannot exceed the subtotal.',
                ]);
            }

            $total = max(0, $subtotal - $discount);
            $received = $data['payment_method'] === 'Cash'
                ? (float) $data['amount_received']
                : $total;

            if ($data['payment_method'] === 'Cash' && $received < $total) {
                return response()->json([
                    'message' => 'Amount received is less than total',
                ], 422);
            }

            $changeGiven = $data['payment_method'] === 'Cash' ? max(0, $received - $total) : 0;

            $sale = Sale::create([
                'receipt_number' => 'RCP-'.now()->format('Ymd').'-'.Str::upper((string) Str::uuid()),
                'user_id' => $request->user()->id,
                'type' => 'sale',
                'subtotal' => $subtotal,
                'discount' => $discount,
                'total' => $total,
                'status' => 'completed',
            ]);

            foreach ($lineRows as $row) {
                $variant = $row['variant'];
                $qty = $row['qty'];

                SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_variant_id' => $variant->id,
                    'quantity' => $qty,
                    'unit_price' => $row['unit_price'],
                    'line_total' => $row['line_total'],
                ]);

                $variant->decrement('quantity', $qty);

                StockMovement::create([
                    'product_variant_id' => $variant->id,
                    'user_id' => $request->user()->id,
                    'movement_type' => 'out',
                    'quantity' => $qty,
                    'reason' => "Sale {$sale->receipt_number}",
                ]);
            }

            Payment::create([
                'sale_id' => $sale->id,
                'method' => $data['payment_method'],
                'amount' => $received,
                'change_given' => $changeGiven,
            ]);

            return response()->json([
                'sale' => $sale->load(['items.variant.product', 'payments', 'user']),
                'change_given' => $changeGiven,
            ], 201);
        });
    }
}
