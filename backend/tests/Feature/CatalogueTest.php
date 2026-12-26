<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogueTest extends TestCase
{
    use RefreshDatabase;

    private Platform $pc;
    private Platform $ps5;
    private Category $rpg;
    private Seller $sellerOne;
    private Seller $sellerTwo;

    protected function setUp(): void
    {
        parent::setUp();

        $this->pc = Platform::create(['name' => 'PC', 'slug' => 'pc']);
        $this->ps5 = Platform::create(['name' => 'PlayStation 5', 'slug' => 'ps5']);
        $this->rpg = Category::create(['name' => 'RPG', 'slug' => 'rpg']);
        $this->sellerOne = Seller::create(['name' => 'Nordic Keys', 'slug' => 'nordic-keys']);
        $this->sellerTwo = Seller::create(['name' => 'Baltic Digital', 'slug' => 'baltic-digital']);
    }

    public function test_products_endpoint_returns_paginated_active_products_with_lowest_purchasable_price_and_discount(): void
    {
        $witcher = $this->createProduct('The Witcher 3: Wild Hunt', 'the-witcher-3-pc', $this->pc, 3999, 100);
        // Inactive cheaper offer should be ignored
        $this->createOffer($witcher, $this->sellerOne, 499, 'Global', false, 2);
        // Sold-out cheaper offer should be ignored
        $soldOutOffer = $this->createOffer($witcher, $this->sellerTwo, 599, 'Europe', true, 0);
        $this->addKey($soldOutOffer, 'DEMO-SOLD-0001-0001', 'sold');
        // Active in-stock offer (1499 cents)
        $cheapestOffer = $this->createOffer($witcher, $this->sellerOne, 1499, 'Europe', true, 2);
        $this->createOffer($witcher, $this->sellerTwo, 1999, 'Global', true, 1);

        // Product where lowest_price >= list_price -> discount_percent is null
        $noDiscount = $this->createProduct('Full Price Game', 'full-price-pc', $this->pc, 1999, 50);
        $this->createOffer($noDiscount, $this->sellerOne, 1999, 'Global', true, 1);

        // Inactive product -> excluded
        $inactive = $this->createProduct('Hidden Game', 'hidden-pc', $this->pc, 2999, 200, false);
        $this->createOffer($inactive, $this->sellerOne, 999, 'Global', true, 1);

        $response = $this->getJson('/api/v1/products?per_page=1');

        $response->assertOk()
            ->assertJsonStructure([
                'data' => [
                    [
                        'id',
                        'slug',
                        'title',
                        'platform' => ['slug', 'name'],
                        'image_url',
                        'lowest_price' => ['amount_cents', 'currency'],
                        'lowest_offer_id',
                        'list_price' => ['amount_cents', 'currency'],
                        'discount_percent',
                        'in_stock',
                    ],
                ],
                'meta' => ['current_page', 'last_page', 'per_page', 'total'],
            ])
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('meta.per_page', 1)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonPath('data.0.slug', 'the-witcher-3-pc')
            ->assertJsonPath('data.0.lowest_price.amount_cents', 1499)
            ->assertJsonPath('data.0.lowest_price.currency', 'EUR')
            ->assertJsonPath('data.0.lowest_offer_id', $cheapestOffer->id)
            ->assertJsonPath('data.0.discount_percent', 63)
            ->assertJsonPath('data.0.in_stock', true);

        $pageTwo = $this->getJson('/api/v1/products?per_page=1&page=2');
        $pageTwo->assertOk()
            ->assertJsonPath('data.0.slug', 'full-price-pc')
            ->assertJsonPath('data.0.discount_percent', null);

        $raw = $response->getContent();
        $this->assertStringNotContainsString('DEMO-', $raw);
        $this->assertStringNotContainsString('key_value', $raw);
        $this->assertStringNotContainsString('key_hash', $raw);
    }

    public function test_search_supports_partial_ilike_typo_tolerance_and_escapes_wildcards(): void
    {
        $witcher = $this->createProduct('The Witcher 3: Wild Hunt', 'the-witcher-3-pc', $this->pc, 3999, 100);
        $this->createOffer($witcher, $this->sellerOne, 1499, 'Global', true, 1);

        $cyberpunk = $this->createProduct('Cyberpunk 2077', 'cyberpunk-2077-pc', $this->pc, 5999, 90);
        $this->createOffer($cyberpunk, $this->sellerOne, 2999, 'Global', true, 1);

        // Partial case-insensitive ILIKE match
        $this->getJson('/api/v1/products?q=witcher')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'the-witcher-3-pc');

        // Typo-tolerant pg_trgm match ("wticher")
        $this->getJson('/api/v1/products?q=wticher')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'the-witcher-3-pc');

        // Wildcard characters must be escaped and not match everything
        $this->getJson('/api/v1/products?q='.urlencode('%'))
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson('/api/v1/products?q='.urlencode('_'))
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson('/api/v1/products?q='.urlencode('\\'))
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_search_ranks_in_stock_and_ilike_matches_before_sold_out_and_trigram_only(): void
    {
        // Sold-out exact ILIKE match should still appear after in-stock results
        $soldOutWitcher = $this->createProduct('Witcher 2: Assassins of Kings', 'witcher-2-pc', $this->pc, 1999, 200);
        $this->createOffer($soldOutWitcher, $this->sellerOne, 499, 'Global', true, 0);

        // In-stock trigram-only match (does not contain literal "witcher" substring if we search "witcher", wait: test "wicher")
        $inStockExact = $this->createProduct('Wicher Tales', 'wicher-tales-pc', $this->pc, 1999, 10);
        $this->createOffer($inStockExact, $this->sellerOne, 999, 'Global', true, 1);

        $inStockTrigram = $this->createProduct('The Witcher 3: Wild Hunt', 'the-witcher-3-pc', $this->pc, 3999, 100);
        $this->createOffer($inStockTrigram, $this->sellerOne, 1499, 'Global', true, 1);

        // Searching "wicher":
        // - wicher-tales-pc: in_stock=true, ILIKE=true
        // - the-witcher-3-pc: in_stock=true, ILIKE=false (trigram match)
        // - witcher-2-pc: in_stock=false (sold out, always last)
        $response = $this->getJson('/api/v1/products?q=wicher');

        $response->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.slug', 'wicher-tales-pc')
            ->assertJsonPath('data.1.slug', 'the-witcher-3-pc')
            ->assertJsonPath('data.2.slug', 'witcher-2-pc');
    }

    public function test_platform_price_filters_and_sorting_with_sold_out_always_last(): void
    {
        $cheapPc = $this->createProduct('Cheap PC', 'cheap-pc', $this->pc, 1999, 10);
        $this->createOffer($cheapPc, $this->sellerOne, 999, 'Global', true, 1);

        $midPc = $this->createProduct('Mid PC', 'mid-pc', $this->pc, 3999, 50);
        $this->createOffer($midPc, $this->sellerOne, 2499, 'Global', true, 1);

        $soldOutPc = $this->createProduct('Sold Out PC', 'sold-out-pc', $this->pc, 2999, 999);
        $this->createOffer($soldOutPc, $this->sellerOne, 199, 'Global', true, 0);

        $ps5Game = $this->createProduct('PS5 Game', 'ps5-game', $this->ps5, 6999, 80);
        $this->createOffer($ps5Game, $this->sellerOne, 4999, 'Global', true, 1);

        // Platform filter
        $this->getJson('/api/v1/products?platform=ps5')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'ps5-game');

        // Price filters exclude sold-out products
        $this->getJson('/api/v1/products?min_price=1000&max_price=3000')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'mid-pc');

        // Popular sort puts sold-out last despite popularity=999
        $this->getJson('/api/v1/products?platform=pc&sort=popular')
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'mid-pc')
            ->assertJsonPath('data.1.slug', 'cheap-pc')
            ->assertJsonPath('data.2.slug', 'sold-out-pc')
            ->assertJsonPath('data.2.lowest_price', null)
            ->assertJsonPath('data.2.lowest_offer_id', null)
            ->assertJsonPath('data.2.discount_percent', null)
            ->assertJsonPath('data.2.in_stock', false);

        // price_asc puts sold-out last
        $this->getJson('/api/v1/products?platform=pc&sort=price_asc')
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'cheap-pc')
            ->assertJsonPath('data.1.slug', 'mid-pc')
            ->assertJsonPath('data.2.slug', 'sold-out-pc');

        // price_desc puts sold-out last
        $this->getJson('/api/v1/products?platform=pc&sort=price_desc')
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'mid-pc')
            ->assertJsonPath('data.1.slug', 'cheap-pc')
            ->assertJsonPath('data.2.slug', 'sold-out-pc');
    }

    public function test_products_endpoint_validates_query_parameters(): void
    {
        $this->getJson('/api/v1/products?per_page=49')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['per_page']);

        $this->getJson('/api/v1/products?sort=invalid')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['sort']);
    }

    public function test_product_detail_returns_active_offers_sorted_with_out_of_stock_last_and_404_for_inactive_or_missing(): void
    {
        $product = $this->createProduct('Elden Ring', 'elden-ring-pc', $this->pc, 5999, 100);

        // Out-of-stock active offer (cheapest price, must appear last)
        $outOfStock = $this->createOffer($product, $this->sellerTwo, 1999, 'Europe', true, 0);
        // Inactive offer (must be excluded)
        $this->createOffer($product, $this->sellerOne, 999, 'Asia', false, 2);
        // In-stock expensive offer
        $expensive = $this->createOffer($product, $this->sellerTwo, 3999, 'Global', true, 1);
        // In-stock cheaper offer
        $cheaper = $this->createOffer($product, $this->sellerOne, 3499, 'Global', true, 2);

        $response = $this->getJson('/api/v1/products/elden-ring-pc');

        $response->assertOk()
            ->assertJsonPath('data.slug', 'elden-ring-pc')
            ->assertJsonPath('data.platform.slug', 'pc')
            ->assertJsonPath('data.category.slug', 'rpg')
            ->assertJsonPath('data.list_price.amount_cents', 5999)
            ->assertJsonCount(3, 'data.offers')
            ->assertJsonPath('data.offers.0.id', $cheaper->id)
            ->assertJsonPath('data.offers.0.in_stock', true)
            ->assertJsonPath('data.offers.1.id', $expensive->id)
            ->assertJsonPath('data.offers.1.in_stock', true)
            ->assertJsonPath('data.offers.2.id', $outOfStock->id)
            ->assertJsonPath('data.offers.2.in_stock', false);

        $raw = $response->getContent();
        $this->assertStringNotContainsString('DEMO-', $raw);
        $this->assertStringNotContainsString('digital_keys', $raw);
        $this->assertStringNotContainsString('key_value', $raw);
        $this->assertStringNotContainsString('key_hash', $raw);

        // Inactive product returns 404
        $inactive = $this->createProduct('Inactive Game', 'inactive-pc', $this->pc, 2999, 10, false);
        $this->createOffer($inactive, $this->sellerOne, 1499, 'Global', true, 1);

        $this->getJson('/api/v1/products/inactive-pc')
            ->assertNotFound()
            ->assertExactJson(['message' => 'Not found.']);

        // Unknown slug returns 404
        $this->getJson('/api/v1/products/does-not-exist')
            ->assertNotFound()
            ->assertExactJson(['message' => 'Not found.']);
    }

    public function test_category_filter_and_validation(): void
    {
        $shooter = Category::create(['name' => 'FPS & Shooter', 'slug' => 'fps-shooter']);

        $rpgPc = $this->createProduct('RPG PC Game', 'rpg-pc', $this->pc, 3999, 50, true, $this->rpg);
        $this->createOffer($rpgPc, $this->sellerOne, 1999, 'Global', true, 1);

        $shooterPc = $this->createProduct('Shooter PC Game', 'shooter-pc', $this->pc, 4999, 60, true, $shooter);
        $this->createOffer($shooterPc, $this->sellerOne, 2999, 'Global', true, 1);

        $shooterPs5 = $this->createProduct('Shooter PS5 Game', 'shooter-ps5', $this->ps5, 5999, 70, true, $shooter);
        $this->createOffer($shooterPs5, $this->sellerOne, 3999, 'Global', true, 1);

        // Single category filter
        $this->getJson('/api/v1/products?category=fps-shooter')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.slug', 'shooter-ps5')
            ->assertJsonPath('data.1.slug', 'shooter-pc');

        // Combined platform + category filter
        $this->getJson('/api/v1/products?platform=pc&category=fps-shooter')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'shooter-pc');

        // Unknown category returns empty result set
        $this->getJson('/api/v1/products?category=non-existent')
            ->assertOk()
            ->assertJsonCount(0, 'data')
            ->assertJsonPath('meta.total', 0);

        // Validation: category longer than 60 chars
        $this->getJson('/api/v1/products?category='.str_repeat('a', 61))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['category']);
    }

    public function test_filters_endpoint_returns_platforms_and_purchasable_price_range(): void
    {
        Category::create(['name' => 'Action', 'slug' => 'action']);

        $activeProduct = $this->createProduct('Active Game', 'active-pc', $this->pc, 4999, 50);
        $this->createOffer($activeProduct, $this->sellerOne, 1299, 'Global', true, 1);
        $this->createOffer($activeProduct, $this->sellerTwo, 3499, 'Europe', true, 1);
        // Inactive / sold-out offers should not affect range
        $this->createOffer($activeProduct, $this->sellerOne, 199, 'Asia', false, 1);
        $this->createOffer($activeProduct, $this->sellerTwo, 9999, 'US', true, 0);

        $inactiveProduct = $this->createProduct('Inactive Game', 'inactive-ps5', $this->ps5, 5999, 10, false);
        $this->createOffer($inactiveProduct, $this->sellerOne, 50, 'Global', true, 1);

        $this->getJson('/api/v1/filters')
            ->assertOk()
            ->assertExactJson([
                'data' => [
                    'platforms' => [
                        ['slug' => 'pc', 'name' => 'PC'],
                        ['slug' => 'ps5', 'name' => 'PlayStation 5'],
                    ],
                    'categories' => [
                        ['slug' => 'action', 'name' => 'Action'],
                        ['slug' => 'rpg', 'name' => 'RPG'],
                    ],
                    'price_range' => [
                        'min_cents' => 1299,
                        'max_cents' => 3499,
                    ],
                ],
            ]);
    }

    private function createProduct(
        string $title,
        string $slug,
        Platform $platform,
        int $listPriceCents,
        int $popularity,
        bool $isActive = true,
        ?Category $category = null,
    ): Product {
        return Product::create([
            'platform_id' => $platform->id,
            'category_id' => ($category ?? $this->rpg)->id,
            'title' => $title,
            'slug' => $slug,
            'description' => 'Test description for '.$title,
            'image_url' => '/images/products/'.$slug.'.svg',
            'list_price_cents' => $listPriceCents,
            'popularity' => $popularity,
            'is_active' => $isActive,
        ]);
    }

    private function createOffer(
        Product $product,
        Seller $seller,
        int $priceCents,
        string $region,
        bool $isActive,
        int $availableKeysCount,
    ): Offer {
        $offer = Offer::create([
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'price_cents' => $priceCents,
            'region' => $region,
            'is_active' => $isActive,
        ]);

        for ($i = 0; $i < $availableKeysCount; $i++) {
            $this->addKey($offer, sprintf('DEMO-%d-%d-%d', $offer->id, $i, random_int(1000, 9999)), 'available');
        }

        return $offer;
    }

    private function addKey(Offer $offer, string $plaintext, string $status): void
    {
        DigitalKey::create([
            'offer_id' => $offer->id,
            'key_value' => $plaintext,
            'key_hash' => hash('sha256', $plaintext),
            'status' => $status,
        ]);
    }
}
