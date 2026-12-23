<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Order;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Seller;
use App\Models\User;
use App\Services\MockPaymentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    private Platform $pc;
    private Category $rpg;
    private Seller $seller;

    protected function setUp(): void
    {
        parent::setUp();

        $this->pc = Platform::create(['name' => 'PC', 'slug' => 'pc']);
        $this->rpg = Category::create(['name' => 'RPG', 'slug' => 'rpg']);
        $this->seller = Seller::create(['name' => 'Nordic Keys', 'slug' => 'nordic-keys']);
    }

    public function test_guest_cannot_list_or_view_orders(): void
    {
        $this->getJson('/api/v1/orders')
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);

        $this->getJson('/api/v1/orders/1')
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);
    }

    public function test_user_lists_only_own_orders_newest_first_paginated_without_keys(): void
    {
        $userA = User::factory()->create();
        $tokenA = $userA->createToken('api')->plainTextToken;

        $userB = User::factory()->create();
        $tokenB = $userB->createToken('api')->plainTextToken;

        $productOne = $this->createProduct('Elden Ring', 'elden-ring-pc');
        [$offerOne] = $this->createOfferWithKeys($productOne, 2499, ['DEMO-ER-KEY-0001', 'DEMO-ER-KEY-0002']);

        $productTwo = $this->createProduct('The Witcher 3', 'witcher-3-pc');
        [$offerTwo] = $this->createOfferWithKeys($productTwo, 1499, ['DEMO-W3-KEY-0001', 'DEMO-W3-KEY-0002']);

        $oldestOrderId = $this->withToken($tokenA)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerOne->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertCreated()
            ->json('data.id');

        $middleOrderId = $this->withToken($tokenA)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerTwo->id],
                'payment_method_token' => MockPaymentService::TOKEN_DECLINE,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertStatus(402)
            ->json('data.order_id');

        $newestOrderId = $this->withToken($tokenA)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerOne->id, $offerTwo->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertCreated()
            ->json('data.id');

        $this->app['auth']->forgetGuards();
        $otherUserOrderId = $this->withToken($tokenB)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerTwo->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertCreated()
            ->json('data.id');

        // Ensure deterministic timestamp ordering across fast test execution.
        Order::whereKey($oldestOrderId)->update(['created_at' => now()->subMinutes(10)]);
        Order::whereKey($middleOrderId)->update(['created_at' => now()->subMinutes(5)]);
        Order::whereKey($newestOrderId)->update(['created_at' => now()->subMinute()]);

        $this->app['auth']->forgetGuards();
        $pageOne = $this->withToken($tokenA)
            ->getJson('/api/v1/orders?per_page=2&page=1')
            ->assertOk()
            ->assertJsonPath('meta', [
                'current_page' => 1,
                'last_page' => 2,
                'per_page' => 2,
                'total' => 3,
            ])
            ->assertJsonCount(2, 'data');

        $pageOneData = $pageOne->json('data');
        $this->assertSame($newestOrderId, $pageOneData[0]['id']);
        $this->assertSame('paid', $pageOneData[0]['status']);
        $this->assertSame(['amount_cents' => 3998, 'currency' => 'EUR'], $pageOneData[0]['total']);
        $this->assertSame(2, $pageOneData[0]['item_count']);
        $this->assertNotNull($pageOneData[0]['created_at']);
        $this->assertSame(['id', 'status', 'total', 'item_count', 'created_at'], array_keys($pageOneData[0]));

        $this->assertSame($middleOrderId, $pageOneData[1]['id']);
        $this->assertSame('failed', $pageOneData[1]['status']);
        $this->assertSame(1, $pageOneData[1]['item_count']);

        $pageOneRaw = $pageOne->getContent();
        $this->assertStringNotContainsString('digital_key', $pageOneRaw);
        $this->assertStringNotContainsString('"items"', $pageOneRaw);
        $this->assertStringNotContainsString('checkout_token', $pageOneRaw);
        $this->assertStringNotContainsString('key_hash', $pageOneRaw);
        $this->assertStringNotContainsString('DEMO-ER-KEY-0001', $pageOneRaw);
        $this->assertStringNotContainsString('DEMO-ER-KEY-0002', $pageOneRaw);
        $this->assertStringNotContainsString('DEMO-W3-KEY-0001', $pageOneRaw);
        $this->assertStringNotContainsString('DEMO-W3-KEY-0002', $pageOneRaw);

        $pageTwo = $this->withToken($tokenA)
            ->getJson('/api/v1/orders?per_page=2&page=2')
            ->assertOk()
            ->assertJsonPath('meta', [
                'current_page' => 2,
                'last_page' => 2,
                'per_page' => 2,
                'total' => 3,
            ])
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $oldestOrderId);

        $returnedIds = [
            $pageOneData[0]['id'],
            $pageOneData[1]['id'],
            $pageTwo->json('data.0.id'),
        ];
        $this->assertNotContains($otherUserOrderId, $returnedIds);
    }

    public function test_list_orders_validates_pagination_params(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/v1/orders?per_page=100&page=0')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['per_page', 'page']);
    }

    public function test_owner_sees_decrypted_key_and_no_store_header_on_paid_order(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $productOne = $this->createProduct('Cyberpunk 2077', 'cyberpunk-2077-pc');
        [$offerOne] = $this->createOfferWithKeys($productOne, 2999, ['DEMO-CP-0001-XXXX']);

        $productTwo = $this->createProduct('Baldur\'s Gate 3', 'baldurs-gate-3-pc');
        [$offerTwo] = $this->createOfferWithKeys($productTwo, 4499, ['DEMO-BG-0001-YYYY']);

        $orderId = $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerOne->id, $offerTwo->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertCreated()
            ->json('data.id');

        $response = $this->withToken($token)
            ->getJson("/api/v1/orders/{$orderId}");

        $response->assertOk()
            ->assertJsonPath('data.id', $orderId)
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.total', ['amount_cents' => 7498, 'currency' => 'EUR'])
            ->assertJsonCount(2, 'data.items')
            ->assertJsonPath('data.items.0', [
                'product_title' => 'Cyberpunk 2077',
                'product_slug' => 'cyberpunk-2077-pc',
                'platform' => 'PC',
                'region' => 'Global',
                'seller_name' => 'Nordic Keys',
                'price' => ['amount_cents' => 2999, 'currency' => 'EUR'],
                'digital_key' => 'DEMO-CP-0001-XXXX',
            ])
            ->assertJsonPath('data.items.1', [
                'product_title' => 'Baldur\'s Gate 3',
                'product_slug' => 'baldurs-gate-3-pc',
                'platform' => 'PC',
                'region' => 'Global',
                'seller_name' => 'Nordic Keys',
                'price' => ['amount_cents' => 4499, 'currency' => 'EUR'],
                'digital_key' => 'DEMO-BG-0001-YYYY',
            ]);

        $this->assertNotNull($response->json('data.paid_at'));
        $this->assertNotNull($response->json('data.created_at'));
        $this->assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));
        $this->assertStringNotContainsString('key_hash', $response->getContent());
    }

    public function test_owner_sees_null_key_on_failed_order(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $product = $this->createProduct('Hades', 'hades-pc');
        [$offer] = $this->createOfferWithKeys($product, 1299, ['DEMO-HD-0001-SECRET']);

        $orderId = $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offer->id],
                'payment_method_token' => MockPaymentService::TOKEN_DECLINE,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertStatus(402)
            ->json('data.order_id');

        $response = $this->withToken($token)
            ->getJson("/api/v1/orders/{$orderId}");

        $response->assertOk()
            ->assertJsonPath('data.id', $orderId)
            ->assertJsonPath('data.status', 'failed')
            ->assertJsonPath('data.paid_at', null)
            ->assertJsonPath('data.total', ['amount_cents' => 1299, 'currency' => 'EUR'])
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.items.0.digital_key', null)
            ->assertJsonPath('data.items.0.product_slug', 'hades-pc');

        $this->assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));
        $this->assertStringNotContainsString('DEMO-HD-0001-SECRET', $response->getContent());
    }

    public function test_another_user_receives_404_for_unowned_order(): void
    {
        $owner = User::factory()->create();
        $ownerToken = $owner->createToken('api')->plainTextToken;

        $otherUser = User::factory()->create();
        $otherToken = $otherUser->createToken('api')->plainTextToken;

        $product = $this->createProduct('Hollow Knight', 'hollow-knight-pc');
        [$offer] = $this->createOfferWithKeys($product, 999, ['DEMO-HK-0001-PRIVATE']);

        $orderId = $this->withToken($ownerToken)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offer->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertCreated()
            ->json('data.id');

        $this->app['auth']->forgetGuards();
        $response = $this->withToken($otherToken)
            ->getJson("/api/v1/orders/{$orderId}");

        $response->assertNotFound()
            ->assertExactJson(['message' => 'Not found.']);

        $this->assertStringNotContainsString('DEMO-HK-0001-PRIVATE', $response->getContent());
    }

    public function test_nonexistent_and_invalid_order_ids_return_404(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        foreach (['999999', 'abc', '99999999999999999999999', '0'] as $invalidId) {
            $this->withToken($token)
                ->getJson("/api/v1/orders/{$invalidId}")
                ->assertNotFound()
                ->assertExactJson(['message' => 'Not found.']);
        }
    }

    private function createProduct(string $title, string $slug): Product
    {
        return Product::create([
            'title' => $title,
            'slug' => $slug,
            'description' => "Description for {$title}.",
            'image_url' => "/images/products/{$slug}.svg",
            'platform_id' => $this->pc->id,
            'category_id' => $this->rpg->id,
            'list_price_cents' => 4999,
            'popularity' => 100,
            'is_active' => true,
        ]);
    }

    /**
     * @param  array<int, string>  $plainKeys
     * @return array{0: Offer, 1: array<int, DigitalKey>}
     */
    private function createOfferWithKeys(Product $product, int $priceCents, array $plainKeys): array
    {
        $offer = Offer::create([
            'product_id' => $product->id,
            'seller_id' => $this->seller->id,
            'price_cents' => $priceCents,
            'region' => 'Global',
            'is_active' => true,
        ]);

        $keys = [];
        foreach ($plainKeys as $plainKey) {
            $keys[] = DigitalKey::create([
                'offer_id' => $offer->id,
                'key_value' => $plainKey,
                'key_hash' => hash('sha256', $plainKey),
                'status' => 'available',
            ]);
        }

        return [$offer, $keys];
    }
}
