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
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class CheckoutTest extends TestCase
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

    public function test_guest_cannot_checkout(): void
    {
        $this->postJson('/api/v1/checkout', [
            'offer_ids' => [1],
            'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
            'checkout_token' => (string) Str::uuid(),
        ])->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);
    }

    public function test_checkout_validates_request_shape_only(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/v1/checkout', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['offer_ids', 'payment_method_token', 'checkout_token']);

        $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])->assertUnprocessable()
            ->assertJsonValidationErrors(['offer_ids']);

        $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [1, 1],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])->assertUnprocessable()
            ->assertJsonValidationErrors(['offer_ids.0', 'offer_ids.1']);

        $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => ['abc'],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])->assertUnprocessable()
            ->assertJsonValidationErrors(['offer_ids.0']);

        $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => range(1, 21),
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])->assertUnprocessable()
            ->assertJsonValidationErrors(['offer_ids']);

        $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [1],
                'payment_method_token' => 'tok_invalid',
                'checkout_token' => (string) Str::uuid(),
            ])->assertUnprocessable()
            ->assertJsonValidationErrors(['payment_method_token']);

        $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [1],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => 'not-a-uuid',
            ])->assertUnprocessable()
            ->assertJsonValidationErrors(['checkout_token']);
    }

    public function test_paid_checkout_returns_201_no_store_and_allocates_encrypted_keys(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $productOne = $this->createProduct('Elden Ring', 'elden-ring-pc', true);
        [$offerOne, $keysOne] = $this->createOfferWithKeys($productOne, 2499, true, ['DEMO-ER-0001-AAAA', 'DEMO-ER-0002-BBBB']);

        $productTwo = $this->createProduct('The Witcher 3', 'witcher-3-pc', true);
        [$offerTwo, $keysTwo] = $this->createOfferWithKeys($productTwo, 1499, true, ['DEMO-W3-0001-CCCC']);

        $checkoutToken = (string) Str::uuid();

        $response = $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerTwo->id, $offerOne->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => $checkoutToken,
            ]);

        $response->assertCreated()
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.total', ['amount_cents' => 3998, 'currency' => 'EUR'])
            ->assertJsonCount(2, 'data.items')
            ->assertJsonPath('data.items.0', [
                'product_title' => 'The Witcher 3',
                'product_slug' => 'witcher-3-pc',
                'platform' => 'PC',
                'region' => 'Global',
                'seller_name' => 'Nordic Keys',
                'price' => ['amount_cents' => 1499, 'currency' => 'EUR'],
                'digital_key' => 'DEMO-W3-0001-CCCC',
            ])
            ->assertJsonPath('data.items.1', [
                'product_title' => 'Elden Ring',
                'product_slug' => 'elden-ring-pc',
                'platform' => 'PC',
                'region' => 'Global',
                'seller_name' => 'Nordic Keys',
                'price' => ['amount_cents' => 2499, 'currency' => 'EUR'],
                'digital_key' => 'DEMO-ER-0001-AAAA',
            ]);

        $this->assertNotNull($response->json('data.paid_at'));
        $this->assertNotNull($response->json('data.created_at'));
        $this->assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));

        $this->assertDatabaseHas('digital_keys', ['id' => $keysTwo[0]->id, 'status' => 'sold']);
        $this->assertDatabaseHas('digital_keys', ['id' => $keysOne[0]->id, 'status' => 'sold']);
        $this->assertDatabaseHas('digital_keys', ['id' => $keysOne[1]->id, 'status' => 'available']);

        $rawEncrypted = DB::table('digital_keys')->where('id', $keysOne[0]->id)->value('key_value');
        $this->assertIsString($rawEncrypted);
        $this->assertNotSame('DEMO-ER-0001-AAAA', $rawEncrypted);

        $this->assertStringNotContainsString('key_hash', $response->getContent());
    }

    public function test_declined_checkout_returns_402_creates_failed_order_and_leaves_keys_available(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $product = $this->createProduct('Cyberpunk 2077', 'cyberpunk-2077-pc', true);
        [$offer, $keys] = $this->createOfferWithKeys($product, 2999, true, ['DEMO-CP-0001-AAAA']);

        $checkoutToken = (string) Str::uuid();

        $response = $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offer->id],
                'payment_method_token' => MockPaymentService::TOKEN_DECLINE,
                'checkout_token' => $checkoutToken,
            ]);

        $response->assertStatus(402)
            ->assertJsonPath('message', 'Payment declined (simulated).')
            ->assertJsonStructure(['message', 'data' => ['order_id']]);

        $orderId = $response->json('data.order_id');
        $this->assertStringNotContainsString('DEMO-CP-0001-AAAA', $response->getContent());

        $order = Order::with('items')->findOrFail($orderId);
        $this->assertSame('failed', $order->status);
        $this->assertNull($order->paid_at);
        $this->assertSame(2999, $order->total_cents);
        $this->assertCount(1, $order->items);
        $this->assertNull($order->items->first()->digital_key_id);

        $this->assertDatabaseHas('digital_keys', ['id' => $keys[0]->id, 'status' => 'available']);
    }

    public function test_checkout_returns_409_for_missing_inactive_and_out_of_stock_offers_without_creating_order(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $activeProduct = $this->createProduct('Hades', 'hades-pc', true);
        [$validOffer, $validKeys] = $this->createOfferWithKeys($activeProduct, 1499, true, ['DEMO-HA-0001-AAAA']);
        [$inactiveOffer, $inactiveOfferKeys] = $this->createOfferWithKeys($activeProduct, 999, false, ['DEMO-HA-0002-BBBB'], 'EU');
        [$outOfStockOffer] = $this->createOfferWithKeys($activeProduct, 1199, true, [], 'US');

        $inactiveProduct = $this->createProduct('Hidden Game', 'hidden-game-pc', false);
        [$inactiveProductOffer, $inactiveProductKeys] = $this->createOfferWithKeys($inactiveProduct, 799, true, ['DEMO-HG-0001-AAAA']);

        $missingOfferId = 999999;

        $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$missingOfferId, $inactiveOffer->id, $inactiveProductOffer->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertStatus(409)
            ->assertExactJson([
                'message' => 'Some items in your cart are unavailable.',
                'errors' => [
                    'items' => [
                        ['offer_id' => $missingOfferId, 'problem' => 'not_found'],
                        ['offer_id' => $inactiveOffer->id, 'problem' => 'inactive'],
                        ['offer_id' => $inactiveProductOffer->id, 'problem' => 'inactive'],
                    ],
                ],
            ]);

        $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$validOffer->id, $outOfStockOffer->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertStatus(409)
            ->assertExactJson([
                'message' => 'Some items in your cart are unavailable.',
                'errors' => [
                    'items' => [
                        ['offer_id' => $outOfStockOffer->id, 'problem' => 'out_of_stock'],
                    ],
                ],
            ]);

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('order_items', 0);
        $this->assertDatabaseHas('digital_keys', ['id' => $validKeys[0]->id, 'status' => 'available']);
        $this->assertDatabaseHas('digital_keys', ['id' => $inactiveOfferKeys[0]->id, 'status' => 'available']);
        $this->assertDatabaseHas('digital_keys', ['id' => $inactiveProductKeys[0]->id, 'status' => 'available']);
    }

    public function test_paid_checkout_replay_with_same_token_and_offers_returns_200_idempotently(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $productOne = $this->createProduct('Hollow Knight', 'hollow-knight-pc', true);
        [$offerOne] = $this->createOfferWithKeys($productOne, 999, true, ['DEMO-HK-0001-AAAA', 'DEMO-HK-0002-BBBB']);

        $productTwo = $this->createProduct('Celeste', 'celeste-pc', true);
        [$offerTwo] = $this->createOfferWithKeys($productTwo, 799, true, ['DEMO-CE-0001-AAAA', 'DEMO-CE-0002-BBBB']);

        $checkoutToken = (string) Str::uuid();

        $first = $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerOne->id, $offerTwo->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => $checkoutToken,
            ])->assertCreated();

        $replay = $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerTwo->id, $offerOne->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => strtoupper($checkoutToken),
            ]);

        $replay->assertOk()
            ->assertJsonPath('data.id', $first->json('data.id'))
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.items.0.digital_key', 'DEMO-HK-0001-AAAA')
            ->assertJsonPath('data.items.1.digital_key', 'DEMO-CE-0001-AAAA');

        $this->assertStringContainsString('no-store', (string) $replay->headers->get('Cache-Control'));
        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('order_items', 2);
        $this->assertSame(2, DigitalKey::where('status', 'sold')->count());
        $this->assertSame(2, DigitalKey::where('status', 'available')->count());
    }

    public function test_failed_checkout_replay_with_same_token_and_offers_returns_402_idempotently(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $product = $this->createProduct('Balatro', 'balatro-pc', true);
        [$offer, $keys] = $this->createOfferWithKeys($product, 1299, true, ['DEMO-BA-0001-AAAA']);

        $checkoutToken = (string) Str::uuid();

        $first = $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offer->id],
                'payment_method_token' => MockPaymentService::TOKEN_DECLINE,
                'checkout_token' => $checkoutToken,
            ])->assertStatus(402);

        $replay = $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offer->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => $checkoutToken,
            ])->assertStatus(402);

        $replay->assertExactJson([
            'message' => 'Payment declined (simulated).',
            'data' => [
                'order_id' => $first->json('data.order_id'),
            ],
        ]);

        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseHas('digital_keys', ['id' => $keys[0]->id, 'status' => 'available']);
    }

    public function test_reusing_checkout_token_with_different_offers_returns_409_and_is_scoped_per_user(): void
    {
        $userA = User::factory()->create();
        $tokenA = $userA->createToken('api')->plainTextToken;

        $userB = User::factory()->create();
        $tokenB = $userB->createToken('api')->plainTextToken;

        $productOne = $this->createProduct('Disco Elysium', 'disco-elysium-pc', true);
        [$offerOne] = $this->createOfferWithKeys($productOne, 1499, true, ['DEMO-DE-0001-AAAA', 'DEMO-DE-0002-BBBB']);

        $productTwo = $this->createProduct('Factorio', 'factorio-pc', true);
        [$offerTwo] = $this->createOfferWithKeys($productTwo, 3200, true, ['DEMO-FA-0001-AAAA', 'DEMO-FA-0002-BBBB']);

        $paidToken = (string) Str::uuid();
        $this->withToken($tokenA)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerOne->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => $paidToken,
            ])->assertCreated();

        $this->withToken($tokenA)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerTwo->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => $paidToken,
            ])
            ->assertStatus(409)
            ->assertExactJson([
                'message' => 'Checkout token already used for different items.',
            ]);

        $failedToken = (string) Str::uuid();
        $this->withToken($tokenA)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerTwo->id],
                'payment_method_token' => MockPaymentService::TOKEN_DECLINE,
                'checkout_token' => $failedToken,
            ])->assertStatus(402);

        $this->withToken($tokenA)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerOne->id, $offerTwo->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => $failedToken,
            ])
            ->assertStatus(409)
            ->assertExactJson([
                'message' => 'Checkout token already used for different items.',
            ]);

        // Same checkout_token UUID is allowed for a different user.
        $this->app['auth']->forgetGuards();

        $this->withToken($tokenB)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offerTwo->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => $paidToken,
            ])->assertCreated();
    }

    public function test_sequential_last_key_exhaustion_sells_to_first_buyer_and_returns_409_to_second(): void
    {
        $userA = User::factory()->create();
        $tokenA = $userA->createToken('api')->plainTextToken;

        $userB = User::factory()->create();
        $tokenB = $userB->createToken('api')->plainTextToken;

        $product = $this->createProduct('Stardew Valley', 'stardew-valley-switch', true);
        [$offer, $keys] = $this->createOfferWithKeys($product, 1399, true, ['DEMO-SV-0001-LAST']);

        $this->withToken($tokenA)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offer->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertCreated()
            ->assertJsonPath('data.items.0.digital_key', 'DEMO-SV-0001-LAST');

        $this->withToken($tokenB)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offer->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertStatus(409)
            ->assertExactJson([
                'message' => 'Some items in your cart are unavailable.',
                'errors' => [
                    'items' => [
                        ['offer_id' => $offer->id, 'problem' => 'out_of_stock'],
                    ],
                ],
            ]);

        $this->assertDatabaseCount('orders', 1);
        $this->assertSame(0, Order::where('user_id', $userB->id)->count());
        $this->assertDatabaseHas('digital_keys', ['id' => $keys[0]->id, 'status' => 'sold']);
    }

    public function test_checkout_uses_database_price_authority_and_ignores_client_tampering(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $product = $this->createProduct('Portal 2', 'portal-2-pc', true);
        [$offer] = $this->createOfferWithKeys($product, 499, true, ['DEMO-P2-0001-AAAA']);

        $offer->update(['price_cents' => 899]);

        $response = $this->withToken($token)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offer->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
                'total_cents' => 1,
                'price_cents' => 1,
                'status' => 'paid',
            ]);

        $response->assertCreated()
            ->assertJsonPath('data.total', ['amount_cents' => 899, 'currency' => 'EUR'])
            ->assertJsonPath('data.items.0.price', ['amount_cents' => 899, 'currency' => 'EUR']);

        $this->assertDatabaseHas('orders', [
            'id' => $response->json('data.id'),
            'total_cents' => 899,
        ]);
        $this->assertDatabaseHas('order_items', [
            'order_id' => $response->json('data.id'),
            'price_cents' => 899,
        ]);
    }

    public function test_checkout_endpoint_is_rate_limited_to_10_requests_per_minute_per_user(): void
    {
        $userA = User::factory()->create();
        $tokenA = $userA->createToken('api')->plainTextToken;

        $userB = User::factory()->create();
        $tokenB = $userB->createToken('api')->plainTextToken;

        $product = $this->createProduct('Terraria', 'terraria-pc', true);
        [$offer] = $this->createOfferWithKeys($product, 999, true, ['DEMO-TR-0001-AAAA']);

        $sharedDeclineToken = (string) Str::uuid();

        for ($i = 0; $i < 10; $i++) {
            $this->withToken($tokenA)
                ->postJson('/api/v1/checkout', [
                    'offer_ids' => [$offer->id],
                    'payment_method_token' => MockPaymentService::TOKEN_DECLINE,
                    'checkout_token' => $sharedDeclineToken,
                ])
                ->assertStatus(402);
        }

        $this->withToken($tokenA)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offer->id],
                'payment_method_token' => MockPaymentService::TOKEN_DECLINE,
                'checkout_token' => $sharedDeclineToken,
            ])
            ->assertStatus(429)
            ->assertExactJson(['message' => 'Too many requests.']);

        $this->app['auth']->forgetGuards();

        $this->withToken($tokenB)
            ->postJson('/api/v1/checkout', [
                'offer_ids' => [$offer->id],
                'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                'checkout_token' => (string) Str::uuid(),
            ])
            ->assertCreated();
    }

    private function createProduct(string $title, string $slug, bool $isActive): Product
    {
        return Product::create([
            'platform_id' => $this->pc->id,
            'category_id' => $this->rpg->id,
            'title' => $title,
            'slug' => $slug,
            'description' => 'Test description',
            'image_url' => "/images/products/{$slug}.svg",
            'list_price_cents' => 5999,
            'popularity' => 50,
            'is_active' => $isActive,
        ]);
    }

    /**
     * @param  array<int, string>  $plainKeys
     * @return array{0: Offer, 1: array<int, DigitalKey>}
     */
    private function createOfferWithKeys(
        Product $product,
        int $priceCents,
        bool $isActive,
        array $plainKeys,
        string $region = 'Global',
    ): array {
        $offer = Offer::create([
            'product_id' => $product->id,
            'seller_id' => $this->seller->id,
            'price_cents' => $priceCents,
            'region' => $region,
            'is_active' => $isActive,
        ]);

        $keys = [];
        foreach ($plainKeys as $plain) {
            $keys[] = DigitalKey::create([
                'offer_id' => $offer->id,
                'key_value' => $plain,
                'key_hash' => hash('sha256', $plain),
                'status' => 'available',
            ]);
        }

        return [$offer, $keys];
    }
}
