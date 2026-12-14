<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@pos.local'],
            [
                'name' => 'Sam',
                'password' => Hash::make('password123'),
                'role' => 'admin',
            ]
        );

        User::firstOrCreate(
            ['email' => 'cashier@pos.local'],
            [
                'name' => 'Cashier 1',
                'password' => Hash::make('password123'),
                'role' => 'cashier',
            ]
        );

        $shirts = Category::firstOrCreate(['name' => 'Shirts']);
        $pants = Category::firstOrCreate(['name' => 'Pants']);
        $dresses = Category::firstOrCreate(['name' => 'Dresses']);

        $tshirt = Product::firstOrCreate(
            ['name' => 'Basic T-Shirt'],
            [
                'category_id' => $shirts->id,
                'brand' => 'Urban',
                'season' => 'Summer',
                'price' => 12.00,
                'status' => 'Active',
            ]
        );

        foreach ([
            ['S', 'Black', 'TS-S-BLK', 10, 3],
            ['S', 'White', 'TS-S-WHT', 6, 3],
            ['S', 'Blue', 'TS-S-BLU', 12, 3],
            ['M', 'Black', 'TS-M-BLK', 8, 3],
            ['M', 'White', 'TS-M-WHT', 2, 3],
            ['M', 'Blue', 'TS-M-BLU', 9, 3],
            ['L', 'Black', 'TS-L-BLK', 7, 3],
            ['L', 'White', 'TS-L-WHT', 5, 3],
            ['L', 'Blue', 'TS-L-BLU', 0, 3],
            ['XL', 'Black', 'TS-XL-BLK', 4, 3],
            ['XL', 'White', 'TS-XL-WHT', 11, 3],
            ['XL', 'Blue', 'TS-XL-BLU', 3, 3],
        ] as [$size, $color, $sku, $qty, $min]) {
            $variant = ProductVariant::firstOrCreate(
                ['sku' => $sku],
                [
                    'product_id' => $tshirt->id,
                    'size' => $size,
                    'color' => $color,
                    'quantity' => $qty,
                    'min_stock' => $min,
                ]
            );

            if ($variant->wasRecentlyCreated && $qty > 0) {
                StockMovement::create([
                    'product_variant_id' => $variant->id,
                    'user_id' => $admin->id,
                    'movement_type' => 'in',
                    'quantity' => $qty,
                    'reason' => 'Initial seeded stock',
                ]);
            }
        }

        $jeans = Product::firstOrCreate(
            ['name' => 'Blue Jeans'],
            [
                'category_id' => $pants->id,
                'brand' => 'Denim Co',
                'season' => 'All Season',
                'price' => 35.00,
                'status' => 'Active',
            ]
        );

        $jeansVariant = ProductVariant::firstOrCreate(
            ['sku' => 'BJ-32-DBL'],
            [
                'product_id' => $jeans->id,
                'size' => '32',
                'color' => 'Dark blue',
                'quantity' => 0,
                'min_stock' => 3,
            ]
        );

        if ($jeansVariant->wasRecentlyCreated && $jeansVariant->quantity > 0) {
            StockMovement::create([
                'product_variant_id' => $jeansVariant->id,
                'user_id' => $admin->id,
                'movement_type' => 'in',
                'quantity' => $jeansVariant->quantity,
                'reason' => 'Initial seeded stock',
            ]);
        }

        $dress = Product::firstOrCreate(
            ['name' => 'Summer Dress'],
            [
                'category_id' => $dresses->id,
                'brand' => 'Bloom',
                'season' => 'Summer',
                'price' => 28.00,
                'status' => 'Active',
            ]
        );

        $dressVariant = ProductVariant::firstOrCreate(
            ['sku' => 'SD-S-RED'],
            [
                'product_id' => $dress->id,
                'size' => 'S',
                'color' => 'Red',
                'quantity' => 2,
                'min_stock' => 3,
            ]
        );

        if ($dressVariant->wasRecentlyCreated && $dressVariant->quantity > 0) {
            StockMovement::create([
                'product_variant_id' => $dressVariant->id,
                'user_id' => $admin->id,
                'movement_type' => 'in',
                'quantity' => $dressVariant->quantity,
                'reason' => 'Initial seeded stock',
            ]);
        }
    }
}
