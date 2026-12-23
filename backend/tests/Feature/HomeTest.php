<?php

namespace Tests\Feature;

use App\Models\Banner;
use App\Models\Category;
use App\Models\DigitalKey;
use App\Models\HomepageSection;
use App\Models\Offer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Seller;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class HomeTest extends TestCase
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

    public function test_home_returns_active_sections_ordered_by_position(): void
    {
        HomepageSection::create([
            'key' => 'deals',
            'type' => 'product_carousel',
            'title' => 'Top Deals',
            'position' => 3,
            'is_active' => true,
        ]);
        HomepageSection::create([
            'key' => 'banner',
            'type' => 'banner',
            'title' => 'Featured Promotions',
            'position' => 1,
            'is_active' => true,
        ]);
        HomepageSection::create([
            'key' => 'hidden-section',
            'type' => 'product_carousel',
            'title' => 'Hidden',
            'position' => 2,
            'is_active' => false,
        ]);
        HomepageSection::create([
            'key' => 'best-sellers',
            'type' => 'product_carousel',
            'title' => 'Best Sellers',
            'position' => 2,
            'is_active' => true,
        ]);

        $response = $this->getJson('/api/v1/home');

        $response->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0', ['key' => 'banner', 'type' => 'banner', 'title' => 'Featured Promotions'])
            ->assertJsonPath('data.1', ['key' => 'best-sellers', 'type' => 'product_carousel', 'title' => 'Best Sellers'])
            ->assertJsonPath('data.2', ['key' => 'deals', 'type' => 'product_carousel', 'title' => 'Top Deals']);
    }

    public function test_home_banner_returns_active_banners_ordered_by_position_with_nullable_product_slug(): void
    {
        $activeProduct = $this->createProduct('Elden Ring', 'elden-ring-pc', 5999, 100, true);
        $inactiveProduct = $this->createProduct('Hidden Game', 'hidden-game-pc', 4999, 90, false);

        Banner::create([
            'title' => 'Storewide Sale',
            'subtitle' => 'Browse all PC & console deals',
            'image_url' => '/images/banners/banner-2.svg',
            'cta_label' => 'Shop store',
            'product_id' => null,
            'position' => 2,
            'is_active' => true,
        ]);
        Banner::create([
            'title' => 'Elden Ring Featured',
            'subtitle' => 'Instant digital key',
            'image_url' => '/images/banners/banner-1.svg',
            'cta_label' => 'Buy now',
            'product_id' => $activeProduct->id,
            'position' => 1,
            'is_active' => true,
        ]);
        Banner::create([
            'title' => 'Inactive Product Banner',
            'subtitle' => 'Should null product_slug',
            'image_url' => '/images/banners/banner-3.svg',
            'cta_label' => 'View store',
            'product_id' => $inactiveProduct->id,
            'position' => 3,
            'is_active' => true,
        ]);
        Banner::create([
            'title' => 'Disabled Banner',
            'subtitle' => 'Should not appear',
            'image_url' => '/images/banners/banner-3.svg',
            'cta_label' => 'Hidden',
            'product_id' => $activeProduct->id,
            'position' => 4,
            'is_active' => false,
        ]);

        $response = $this->getJson('/api/v1/home/banner');

        $response->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.title', 'Elden Ring Featured')
            ->assertJsonPath('data.0.product_slug', 'elden-ring-pc')
            ->assertJsonPath('data.1.title', 'Storewide Sale')
            ->assertJsonPath('data.1.product_slug', null)
            ->assertJsonPath('data.2.title', 'Inactive Product Banner')
            ->assertJsonPath('data.2.product_slug', null);
    }

    public function test_home_best_sellers_ranks_by_paid_order_count_then_popularity_and_excludes_unpurchasable(): void
    {
        $user = User::factory()->create();

        // Product A: lower popularity (10) but 2 paid sales -> #1
        $productA = $this->createProduct('Game A', 'game-a', 2999, 10, true);
        $offerA = $this->createOffer($productA, 1999, true, 1);
        $this->recordOrderItem($user, $offerA, $productA, 'paid', 'DEMO-BEST-0001-0001');
        $this->recordOrderItem($user, $offerA, $productA, 'paid', 'DEMO-BEST-0001-0002');

        // Product B: 1 paid sale, popularity 20 -> #2
        $productB = $this->createProduct('Game B', 'game-b', 2999, 20, true);
        $offerB = $this->createOffer($productB, 1999, true, 1);
        $this->recordOrderItem($user, $offerB, $productB, 'paid', 'DEMO-BEST-0002-0001');

        // Product C: 0 paid sales (only 1 failed order), high popularity 90 -> #3
        $productC = $this->createProduct('Game C', 'game-c', 2999, 90, true);
        $offerC = $this->createOffer($productC, 1999, true, 1);
        $this->recordOrderItem($user, $offerC, $productC, 'failed', null);

        // Product D: 0 paid sales, popularity 50 -> #4
        $productD = $this->createProduct('Game D', 'game-d', 2999, 50, true);
        $this->createOffer($productD, 1999, true, 1);

        // Sold-out product with paid sales -> excluded
        $soldOut = $this->createProduct('Sold Out Game', 'sold-out-game', 2999, 999, true);
        $soldOutOffer = $this->createOffer($soldOut, 1999, true, 0);
        $this->recordOrderItem($user, $soldOutOffer, $soldOut, 'paid', 'DEMO-SOLD-0001-0001');

        // Inactive product -> excluded
        $inactive = $this->createProduct('Inactive Game', 'inactive-game', 2999, 999, false);
        $this->createOffer($inactive, 1999, true, 1);

        // Add 7 more purchasable products to verify limit(10)
        for ($i = 1; $i <= 7; $i++) {
            $extra = $this->createProduct("Extra {$i}", "extra-{$i}", 2999, $i, true);
            $this->createOffer($extra, 1999, true, 1);
        }

        $response = $this->getJson('/api/v1/home/best-sellers');

        $response->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('data.0.slug', 'game-a')
            ->assertJsonPath('data.1.slug', 'game-b')
            ->assertJsonPath('data.2.slug', 'game-c')
            ->assertJsonPath('data.3.slug', 'game-d');

        $slugs = collect($response->json('data'))->pluck('slug')->all();
        $this->assertNotContains('sold-out-game', $slugs);
        $this->assertNotContains('inactive-game', $slugs);

        $raw = $response->getContent();
        $this->assertStringNotContainsString('DEMO-', $raw);
        $this->assertStringNotContainsString('key_value', $raw);
        $this->assertStringNotContainsString('key_hash', $raw);
    }

    public function test_home_deals_ranks_by_numeric_discount_ratio_and_filters_invalid_or_unpurchasable(): void
    {
        // 75% off: 1000 / 4000
        $deal75 = $this->createProduct('Deal 75', 'deal-75', 4000, 10, true);
        $this->createOffer($deal75, 1000, true, 1);

        // 50% off: 1000 / 2000
        $deal50 = $this->createProduct('Deal 50', 'deal-50', 2000, 50, true);
        $this->createOffer($deal50, 1000, true, 1);

        // 25% off: 3000 / 4000
        $deal25 = $this->createProduct('Deal 25', 'deal-25', 4000, 90, true);
        $this->createOffer($deal25, 3000, true, 1);

        // list_price_cents = 0 -> excluded
        $zeroList = $this->createProduct('Zero List', 'zero-list', 0, 100, true);
        $this->createOffer($zeroList, 500, true, 1);

        // lowest_price >= list_price_cents -> excluded
        $noDiscount = $this->createProduct('No Discount', 'no-discount', 2000, 100, true);
        $this->createOffer($noDiscount, 2000, true, 1);

        // Sold-out -> excluded
        $soldOut = $this->createProduct('Sold Out Deal', 'sold-out-deal', 5000, 100, true);
        $this->createOffer($soldOut, 500, true, 0);

        // Inactive -> excluded
        $inactive = $this->createProduct('Inactive Deal', 'inactive-deal', 5000, 100, false);
        $this->createOffer($inactive, 500, true, 1);

        // Add 8 more 10% deals to verify limit(10)
        for ($i = 1; $i <= 8; $i++) {
            $extra = $this->createProduct("Small Deal {$i}", "small-deal-{$i}", 1000, $i, true);
            $this->createOffer($extra, 900, true, 1);
        }

        $response = $this->getJson('/api/v1/home/deals');

        $response->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('data.0.slug', 'deal-75')
            ->assertJsonPath('data.0.discount_percent', 75)
            ->assertJsonPath('data.1.slug', 'deal-50')
            ->assertJsonPath('data.1.discount_percent', 50)
            ->assertJsonPath('data.2.slug', 'deal-25')
            ->assertJsonPath('data.2.discount_percent', 25);

        $slugs = collect($response->json('data'))->pluck('slug')->all();
        $this->assertNotContains('zero-list', $slugs);
        $this->assertNotContains('no-discount', $slugs);
        $this->assertNotContains('sold-out-deal', $slugs);
        $this->assertNotContains('inactive-deal', $slugs);

        $raw = $response->getContent();
        $this->assertStringNotContainsString('DEMO-', $raw);
        $this->assertStringNotContainsString('key_value', $raw);
        $this->assertStringNotContainsString('key_hash', $raw);
    }

    private function createProduct(
        string $title,
        string $slug,
        int $listPriceCents,
        int $popularity,
        bool $isActive
    ): Product {
        return Product::create([
            'platform_id' => $this->pc->id,
            'category_id' => $this->rpg->id,
            'title' => $title,
            'slug' => $slug,
            'description' => 'Test description',
            'image_url' => '/images/products/default.svg',
            'list_price_cents' => $listPriceCents,
            'popularity' => $popularity,
            'is_active' => $isActive,
        ]);
    }

    private function createOffer(Product $product, int $priceCents, bool $isActive, int $availableKeys): Offer
    {
        $offer = Offer::create([
            'product_id' => $product->id,
            'seller_id' => $this->seller->id,
            'price_cents' => $priceCents,
            'region' => 'Global',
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

    private function recordOrderItem(
        User $user,
        Offer $offer,
        Product $product,
        string $status,
        ?string $soldKeyPlain
    ): void {
        $digitalKeyId = null;

        if ($soldKeyPlain !== null) {
            $key = DigitalKey::create([
                'offer_id' => $offer->id,
                'key_value' => $soldKeyPlain,
                'key_hash' => hash('sha256', $soldKeyPlain),
                'status' => 'sold',
            ]);
            $digitalKeyId = $key->id;
        }

        $order = Order::create([
            'user_id' => $user->id,
            'status' => $status,
            'total_cents' => $offer->price_cents,
            'checkout_token' => Str::uuid()->toString(),
            'paid_at' => $status === 'paid' ? now() : null,
        ]);

        OrderItem::create([
            'order_id' => $order->id,
            'offer_id' => $offer->id,
            'product_id' => $product->id,
            'product_title' => $product->title,
            'platform_name' => $this->pc->name,
            'seller_name' => $this->seller->name,
            'region' => $offer->region,
            'price_cents' => $offer->price_cents,
            'digital_key_id' => $digitalKeyId,
        ]);
    }
}
