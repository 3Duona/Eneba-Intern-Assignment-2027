<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Seller;
use App\Models\User;
use App\Services\MockPaymentService;
use Illuminate\Foundation\Testing\DatabaseTruncation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class CheckoutConcurrencyTest extends TestCase
{
    use DatabaseTruncation;

    protected function tearDown(): void
    {
        $this->truncateTablesForAllConnections();

        parent::tearDown();
    }

    public function test_skip_locked_skips_in_flight_locked_key_and_allocates_next_available_key(): void
    {
        [$offer, $keys] = $this->seedOfferWithKeys(['DEMO-LOCK-0001-AAAA', 'DEMO-LOCK-0002-BBBB']);

        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $locker = $this->openLockerConnection();
        $locker->beginTransaction();

        try {
            $lockedRow = $locker->selectOne(
                "SELECT id FROM digital_keys WHERE offer_id = ? AND status = 'available' ORDER BY id LIMIT 1 FOR UPDATE",
                [$offer->id]
            );

            $this->assertNotNull($lockedRow);
            $this->assertSame($keys[0]->id, (int) $lockedRow->id);

            $response = $this->withToken($token)
                ->postJson('/api/v1/checkout', [
                    'offer_ids' => [$offer->id],
                    'payment_method_token' => MockPaymentService::TOKEN_SUCCESS,
                    'checkout_token' => (string) Str::uuid(),
                ]);

            $response->assertCreated()
                ->assertJsonPath('data.items.0.digital_key', 'DEMO-LOCK-0002-BBBB');

            $locker->rollBack();

            $this->assertDatabaseHas('digital_keys', ['id' => $keys[0]->id, 'status' => 'available']);
            $this->assertDatabaseHas('digital_keys', ['id' => $keys[1]->id, 'status' => 'sold']);
        } finally {
            if ($locker->transactionLevel() > 0) {
                $locker->rollBack();
            }
            DB::purge('pgsql_locker');
        }
    }

    public function test_skip_locked_returns_409_when_only_key_is_locked_by_another_transaction(): void
    {
        [$offer, $keys] = $this->seedOfferWithKeys(['DEMO-ONLY-0001-AAAA']);

        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $locker = $this->openLockerConnection();
        $locker->beginTransaction();

        try {
            $lockedRow = $locker->selectOne(
                "SELECT id FROM digital_keys WHERE offer_id = ? AND status = 'available' ORDER BY id LIMIT 1 FOR UPDATE",
                [$offer->id]
            );

            $this->assertNotNull($lockedRow);
            $this->assertSame($keys[0]->id, (int) $lockedRow->id);

            $this->withToken($token)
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

            $locker->rollBack();

            $this->assertDatabaseCount('orders', 0);
            $this->assertDatabaseHas('digital_keys', ['id' => $keys[0]->id, 'status' => 'available']);
        } finally {
            if ($locker->transactionLevel() > 0) {
                $locker->rollBack();
            }
            DB::purge('pgsql_locker');
        }
    }

    private function openLockerConnection(): \Illuminate\Database\ConnectionInterface
    {
        config(['database.connections.pgsql_locker' => config('database.connections.pgsql')]);
        DB::purge('pgsql_locker');

        return DB::connection('pgsql_locker');
    }

    /**
     * @param  array<int, string>  $plainKeys
     * @return array{0: Offer, 1: array<int, DigitalKey>}
     */
    private function seedOfferWithKeys(array $plainKeys): array
    {
        $platform = Platform::create(['name' => 'PC', 'slug' => 'pc-'.Str::lower(Str::random(6))]);
        $category = Category::create(['name' => 'Action', 'slug' => 'action-'.Str::lower(Str::random(6))]);
        $seller = Seller::create(['name' => 'Key Vault', 'slug' => 'key-vault-'.Str::lower(Str::random(6))]);

        $product = Product::create([
            'platform_id' => $platform->id,
            'category_id' => $category->id,
            'title' => 'Concurrent Game',
            'slug' => 'concurrent-game-'.Str::lower(Str::random(6)),
            'description' => 'Concurrency test product',
            'image_url' => '/images/products/elden-ring-pc.svg',
            'list_price_cents' => 3999,
            'popularity' => 10,
            'is_active' => true,
        ]);

        $offer = Offer::create([
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'price_cents' => 1999,
            'region' => 'Global',
            'is_active' => true,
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
