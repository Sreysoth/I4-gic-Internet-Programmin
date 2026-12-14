<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category', 'supplier', 'variants']);

        if ($request->filled('search')) {
            $s = mb_strtolower($request->search);
            $query->where(function ($q) use ($s) {
                $pattern = "%{$s}%";
                $q->whereRaw('LOWER(name) LIKE ?', [$pattern])
                    ->orWhereRaw('LOWER(brand) LIKE ?', [$pattern])
                    ->orWhereHas('variants', fn ($v) => $v->whereRaw('LOWER(sku) LIKE ?', [$pattern])
                        ->orWhereRaw('LOWER(size) LIKE ?', [$pattern])
                        ->orWhereRaw('LOWER(color) LIKE ?', [$pattern]));
            });
        }

        if ($request->filled('category_id') && $request->category_id !== 'All') {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('status') && $request->status !== 'All') {
            $query->where('status', $request->status);
        }

        return response()->json($query->orderBy('id')->get());
    }

    public function show($id)
    {
        $product = Product::with(['category', 'supplier', 'variants'])->findOrFail($id);

        return response()->json($product);
    }

    public function store(Request $request)
    {
        $this->authorizeInventoryManagement($request);

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'category_id' => 'nullable|exists:categories,id',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'brand' => 'nullable|string|max:100',
            'season' => 'nullable|string|max:100',
            'price' => 'required|numeric|min:0',
            'status' => 'nullable|in:Active,Inactive',
            'variants' => 'required|array|min:1',
            'variants.*.size' => 'required|string|max:50',
            'variants.*.color' => 'required|string|max:50',
            'variants.*.sku' => 'required|string|distinct|unique:product_variants,sku',
            'variants.*.quantity' => 'required|integer|min:0',
            'variants.*.min_stock' => 'nullable|integer|min:0',
        ]);

        return DB::transaction(function () use ($data, $request) {
            $product = Product::create([
                'name' => $data['name'],
                'category_id' => $data['category_id'] ?? null,
                'supplier_id' => $data['supplier_id'] ?? null,
                'brand' => $data['brand'] ?? null,
                'season' => $data['season'] ?? null,
                'price' => $data['price'],
                'status' => $data['status'] ?? 'Active',
            ]);

            foreach ($data['variants'] as $v) {
                $qty = (int) $v['quantity'];
                $variant = ProductVariant::create([
                    'product_id' => $product->id,
                    'size' => $v['size'],
                    'color' => $v['color'],
                    'sku' => $v['sku'],
                    'quantity' => $qty,
                    'min_stock' => $v['min_stock'] ?? 3,
                ]);

                if ($qty > 0) {
                    StockMovement::create([
                        'product_variant_id' => $variant->id,
                        'user_id' => $request->user()?->id,
                        'movement_type' => 'in',
                        'quantity' => $qty,
                        'reason' => 'Initial stock',
                    ]);
                }
            }

            return response()->json($product->load('variants'), 201);
        });
    }

    public function update(Request $request, $id)
    {
        $this->authorizeInventoryManagement($request);

        $product = Product::findOrFail($id);

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'category_id' => 'nullable|exists:categories,id',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'brand' => 'nullable|string|max:100',
            'season' => 'nullable|string|max:100',
            'price' => 'sometimes|required|numeric|min:0',
            'status' => 'sometimes|required|in:Active,Inactive',
        ]);

        $product->update($data);

        return response()->json($product->load('variants'));
    }

    public function storeVariant(Request $request, Product $product)
    {
        $this->authorizeInventoryManagement($request);

        $data = $request->validate([
            'size' => 'required|string|max:50',
            'color' => 'required|string|max:50',
            'sku' => 'required|string|max:255|unique:product_variants,sku',
            'quantity' => 'required|integer|min:0',
            'min_stock' => 'nullable|integer|min:0',
        ]);

        return DB::transaction(function () use ($data, $product, $request) {
            $variant = $product->variants()->create([
                ...$data,
                'min_stock' => $data['min_stock'] ?? 3,
            ]);

            if ($variant->quantity > 0) {
                StockMovement::create([
                    'product_variant_id' => $variant->id,
                    'user_id' => $request->user()->id,
                    'movement_type' => 'in',
                    'quantity' => $variant->quantity,
                    'reason' => 'Initial stock',
                ]);
            }

            return response()->json($variant, 201);
        });
    }

    public function storeStockMovement(Request $request, ProductVariant $variant)
    {
        $this->authorizeInventoryManagement($request);

        $data = $request->validate([
            'movement_type' => 'required|in:in,out,return',
            'quantity' => 'required|integer|min:1',
            'reason' => 'nullable|string|max:255',
        ]);

        return DB::transaction(function () use ($data, $request, $variant) {
            $variant = ProductVariant::whereKey($variant->id)->lockForUpdate()->firstOrFail();
            $quantity = (int) $data['quantity'];
            $isDecrease = $data['movement_type'] === 'out';

            if ($isDecrease && $variant->quantity < $quantity) {
                throw ValidationException::withMessages([
                    'quantity' => "Insufficient stock for {$variant->sku} ({$variant->quantity} left).",
                ]);
            }

            $variant->update([
                'quantity' => $variant->quantity + ($isDecrease ? -$quantity : $quantity),
            ]);

            $movement = StockMovement::create([
                'product_variant_id' => $variant->id,
                'user_id' => $request->user()->id,
                'movement_type' => $data['movement_type'],
                'quantity' => $quantity,
                'reason' => $data['reason'] ?? null,
            ]);

            return response()->json([
                'variant' => $variant->fresh(),
                'movement' => $movement,
            ], 201);
        });
    }

    public function stockMovements(Request $request)
    {
        $query = StockMovement::with(['variant.product', 'user'])->latest();

        if ($request->filled('variant_id')) {
            $query->where('product_variant_id', $request->integer('variant_id'));
        }

        return response()->json($query->get());
    }

    public function lowStock(Request $request)
    {
        $query = ProductVariant::with('product.category')
            ->where(function ($q) {
                $q->where('quantity', 0)
                    ->orWhereColumn('quantity', '<=', 'min_stock');
            });

        if ($request->filled('category_id') && $request->category_id !== 'All') {
            $query->whereHas('product', fn ($p) => $p->where('category_id', $request->category_id));
        }

        $variants = $query->get()->map(function ($v) {
            return [
                'id' => $v->id,
                'product_id' => $v->product_id,
                'product_name' => $v->product?->name,
                'category_id' => $v->product?->category_id,
                'category_name' => $v->product?->category?->name,
                'sku' => $v->sku,
                'size' => $v->size,
                'color' => $v->color,
                'quantity' => $v->quantity,
                'min_stock' => $v->min_stock,
                'alert_status' => $v->quantity === 0 ? 'Out' : 'Low',
            ];
        });

        if ($request->filled('alert_status') && $request->alert_status !== 'Low + Out') {
            $variants = $variants->where('alert_status', $request->alert_status)->values();
        }

        return response()->json($variants);
    }

    private function authorizeInventoryManagement(Request $request): void
    {
        abort_unless($request->user()?->role === 'admin', 403, 'Only administrators can manage inventory.');
    }
}
