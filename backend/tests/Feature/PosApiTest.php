<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PosApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_returns_the_users_role_and_api_requires_authentication(): void
    {
        $user = User::factory()->create([
            'email' => 'admin@example.com',
            'password' => 'password',
            'role' => 'admin',
        ]);

        $this->postJson('/api/login', [
            'email' => 'admin@example.com',
            'password' => 'password',
        ])->assertOk()
            ->assertJsonPath('user.role', 'admin')
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'role']]);

        $this->getJson('/api/products')->assertUnauthorized();
        $this->postJson('/api/sales', [])->assertUnauthorized();
    }

    public function test_only_administrators_can_manage_products(): void
    {
        $cashier = User::factory()->create(['role' => 'cashier']);

        $this->actingAs($cashier)->postJson('/api/products', [])->assertForbidden();
    }

    public function test_product_search_is_case_insensitive_and_works_with_sqlite(): void
    {
        $user = User::factory()->create();
        $product = Product::create([
            'name' => 'Basic T-Shirt',
            'price' => 12,
            'status' => 'Active',
        ]);
        $product->variants()->create([
            'size' => 'M',
            'color' => 'Black',
            'sku' => 'TS-M-BLK',
            'quantity' => 4,
            'min_stock' => 2,
        ]);

        $this->actingAs($user)->getJson('/api/products?search=shirt')
            ->assertOk()
            ->assertJsonPath('0.name', 'Basic T-Shirt');
    }

    public function test_administrator_can_add_variants_and_record_stock_movements(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $product = Product::create([
            'name' => 'Basic T-Shirt',
            'price' => 12,
            'status' => 'Active',
        ]);
        $this->actingAs($admin);

        $response = $this->postJson("/api/products/{$product->id}/variants", [
            'size' => 'M',
            'color' => 'Black',
            'sku' => 'TS-M-BLK',
            'quantity' => 2,
            'min_stock' => 1,
        ])->assertCreated();
        $variantId = $response->json('id');

        $this->postJson("/api/variants/{$variantId}/stock-movements", [
            'movement_type' => 'out',
            'quantity' => 1,
            'reason' => 'Damaged item',
        ])->assertCreated()
            ->assertJsonPath('variant.quantity', 1);
        $this->assertDatabaseHas('stock_movements', [
            'product_variant_id' => $variantId,
            'movement_type' => 'in',
            'quantity' => 2,
            'reason' => 'Initial stock',
        ]);

        $this->postJson("/api/variants/{$variantId}/stock-movements", [
            'movement_type' => 'out',
            'quantity' => 2,
        ])->assertUnprocessable();

        $this->assertDatabaseHas('product_variants', [
            'id' => $variantId,
            'quantity' => 1,
        ]);
    }

    public function test_sale_records_payment_and_reduces_stock(): void
    {
        $cashier = User::factory()->create(['role' => 'cashier']);
        $category = Category::create(['name' => 'Shirts']);
        $product = Product::create([
            'name' => 'Basic T-Shirt',
            'category_id' => $category->id,
            'price' => 12,
            'status' => 'Active',
        ]);
        $variant = ProductVariant::create([
            'product_id' => $product->id,
            'size' => 'M',
            'color' => 'Black',
            'sku' => 'TS-M-BLK',
            'quantity' => 5,
            'min_stock' => 2,
        ]);

        $this->actingAs($cashier)->postJson('/api/sales', [
            'items' => [['variant_id' => $variant->id, 'qty' => 2]],
            'payment_method' => 'Cash',
            'amount_received' => 30,
        ])->assertCreated()
            ->assertJsonPath('sale.total', 24)
            ->assertJsonPath('sale.user.name', $cashier->name)
            ->assertJsonPath('change_given', 6);

        $this->assertDatabaseHas('product_variants', [
            'id' => $variant->id,
            'quantity' => 3,
        ]);
        $this->assertDatabaseHas('payments', [
            'method' => 'Cash',
            'amount' => 30,
            'change_given' => 6,
        ]);
        $this->assertDatabaseHas('stock_movements', [
            'product_variant_id' => $variant->id,
            'movement_type' => 'out',
            'quantity' => 2,
        ]);
    }

    public function test_sale_rejects_duplicate_variants_and_discounts_above_subtotal(): void
    {
        $cashier = User::factory()->create(['role' => 'cashier']);
        $product = Product::create([
            'name' => 'Basic T-Shirt',
            'price' => 12,
            'status' => 'Active',
        ]);
        $variant = ProductVariant::create([
            'product_id' => $product->id,
            'size' => 'M',
            'color' => 'Black',
            'sku' => 'TS-M-BLK',
            'quantity' => 5,
            'min_stock' => 2,
        ]);
        $this->actingAs($cashier);

        $this->postJson('/api/sales', [
            'items' => [
                ['variant_id' => $variant->id, 'qty' => 1],
                ['variant_id' => $variant->id, 'qty' => 1],
            ],
            'payment_method' => 'Card',
        ])->assertUnprocessable();

        $this->postJson('/api/sales', [
            'items' => [['variant_id' => $variant->id, 'qty' => 1]],
            'discount' => 13,
            'payment_method' => 'Card',
        ])->assertUnprocessable();

        $this->assertDatabaseHas('product_variants', [
            'id' => $variant->id,
            'quantity' => 5,
        ]);
    }
}
