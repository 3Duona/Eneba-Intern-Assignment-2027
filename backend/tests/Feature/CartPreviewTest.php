<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class CartPreviewTest extends TestCase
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

    public function test_cart_preview_with_empty_array_returns_empty_items_and_zero_total(): void
    {
        $response = $this->postJson('/api/v1/cart/preview', [
            'offer_ids' => [],
        ]);

        $response->assertOk()
            ->assertExactJson([
                'data' => [
                    'items' => [],
                    'total' => [
                        'amount_cents' => 0,
                        'currency' => 'EUR',
                    ],
                ],
            ]);
    }

    public function test_cart_preview_returns_available_items_current_prices_and_server_total(): void
    {
        $productOne = $this->createProduct('Elden Ring', 'elden-ring-pc', true);
        $offerOne = $this->createOffer($productOne, 2499, true, 1);

        $productTwo = $this->createProduct('Baldur Gate 3', 'baldurs-gate-3-pc', true);
        $offerTwo = $this->createOffer($productTwo, 3999, true, 2);

        $response = $this->postJson('/api/v1/cart/preview', [
            'offer_ids' => [$offerTwo->id, $offerOne->id],
        ]);

        $response->assertOk()
            ->assertJsonCount(2, 'data.items')
            ->assertJsonPath('data.items.0', [
                'offer_id' => $offerTwo->id,
                'product_slug' => 'baldurs-gate-3-pc',
                'product_title' => 'Baldur Gate 3',
                'image_url' => '/images/products/baldurs-gate-3-pc.svg',
                'platform' => 'PC',
                'seller_name' => 'Nordic Keys',
                'region' => 'Global',
                'price' => ['amount_cents' => 3999, 'currency' => 'EUR'],
                'available' => true,
                'problem' => null,
            ])
            ->assertJsonPath('data.items.1.offer_id', $offerOne->id)
            ->assertJsonPath('data.total', ['amount_cents' => 6498, 'currency' => 'EUR']);

        $raw = $response->getContent();
        $this->assertStringNotContainsString('DEMO-', $raw);
        $this->assertStringNotContainsString('key_value', $raw);
        $this->assertStringNotContainsString('key_hash', $raw);
    }

    public function test_cart_preview_flags_not_found_inactive_and_out_of_stock_and_excludes_from_total(): void
    {
        $activeProduct = $this->createProduct('Cyberpunk 2077', 'cyberpunk-2077-pc', true);
        $availableOffer = $this->createOffer($activeProduct, 1999, true, 1, 'Global');
        $inactiveOffer = $this->createOffer($activeProduct, 1499, false, 1, 'EU');
        $outOfStockOffer = $this->createOffer($activeProduct, 1299, true, 0, 'US');

        $inactiveProduct = $this->createProduct('Hidden Game', 'hidden-game-pc', false);
        $inactiveProductOffer = $this->createOffer($inactiveProduct, 999, true, 1);

        $missingOfferId = 999999;

        $response = $this->postJson('/api/v1/cart/preview', [
            'offer_ids' => [
                $availableOffer->id,
                $missingOfferId,
                $inactiveOffer->id,
                $inactiveProductOffer->id,
                $outOfStockOffer->id,
            ],
        ]);

        $response->assertOk()
            ->assertJsonCount(5, 'data.items')
            ->assertJsonPath('data.items.0.available', true)
            ->assertJsonPath('data.items.0.problem', null)
            ->assertJsonPath('data.items.1', [
                'offer_id' => $missingOfferId,
                'product_slug' => null,
                'product_title' => null,
                'image_url' => null,
                'platform' => null,
                'seller_name' => null,
                'region' => null,
                'price' => null,
                'available' => false,
                'problem' => 'not_found',
            ])
            ->assertJsonPath('data.items.2.available', false)
            ->assertJsonPath('data.items.2.problem', 'inactive')
            ->assertJsonPath('data.items.3.available', false)
            ->assertJsonPath('data.items.3.problem', 'inactive')
            ->assertJsonPath('data.items.4.available', false)
            ->assertJsonPath('data.items.4.problem', 'out_of_stock')
            ->assertJsonPath('data.total', ['amount_cents' => 1999, 'currency' => 'EUR']);
    }

    public function test_cart_preview_validates_offer_ids_shape_uniqueness_and_max_limit(): void
    {
        $this->postJson('/api/v1/cart/preview', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['offer_ids']);

        $this->postJson('/api/v1/cart/preview', ['offer_ids' => [1, 1]])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['offer_ids.0', 'offer_ids.1']);

        $this->postJson('/api/v1/cart/preview', ['offer_ids' => ['abc']])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['offer_ids.0']);

        $this->postJson('/api/v1/cart/preview', ['offer_ids' => range(1, 21)])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['offer_ids']);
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

    private function createOffer(
        Product $product,
        int $priceCents,
        bool $isActive,
        int $availableKeys,
        string $region = 'Global'
    ): Offer {
        $offer = Offer::create([
            'product_id' => $product->id,
            'seller_id' => $this->seller->id,
            'price_cents' => $priceCents,
            'region' => $region,
            'is_active' => $isActive,
        ]);

        for ($i = 0; $i < $availableKeys; $i++) {
            $plain = 'DEMO-'.strtoupper(Str::random(4)).'-'.strtoupper(Str::random(4)).'-'.strtoupper(Str::random(4));
            DigitalKey::create([
                'offer_id' => $offer->id,
                'key_value' => $plain,
                'key_hash' => hash('sha256', $plain),
                'status' => 'available',
            ]);
        }

        return $offer;
    }
}
