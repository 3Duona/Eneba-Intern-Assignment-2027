<?php

namespace Tests\Feature;

use App\Models\Banner;
use App\Models\Category;
use App\Models\DigitalKey;
use App\Models\HomepageSection;
use App\Models\Offer;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_seeder_is_idempotent_and_meets_catalogue_requirements(): void
    {
        $this->seed();

        $this->assertSame(4, Platform::count());
        $this->assertSame(6, Category::count());
        $this->assertSame(4, Seller::count());
        $this->assertSame(24, Product::count());
        $this->assertSame(3, HomepageSection::count());
        $this->assertSame(3, Banner::count());

        $this->assertTrue(Product::where('slug', 'the-witcher-3-wild-hunt-pc')->exists());

        $offers = Offer::withCount('digitalKeys')->get();
        $this->assertGreaterThan(0, $offers->count());
        $this->assertTrue($offers->every(fn (Offer $offer) => $offer->digital_keys_count >= 1));
        $this->assertTrue($offers->contains(fn (Offer $offer) => $offer->digital_keys_count === 1));

        foreach (Product::all() as $product) {
            $this->assertStringStartsWith('/images/products/', (string) $product->image_url);
        }

        foreach (Banner::all() as $banner) {
            $this->assertStringStartsWith('/images/banners/', (string) $banner->image_url);
        }

        $sampleKey = DigitalKey::firstOrFail();
        $rawValue = DB::table('digital_keys')->where('id', $sampleKey->id)->value('key_value');
        $this->assertNotSame($sampleKey->key_value, $rawValue);
        $this->assertStringStartsWith('DEMO-', $sampleKey->key_value);
        $this->assertSame(hash('sha256', $sampleKey->key_value), $sampleKey->key_hash);

        $expectedCounts = [
            'platforms' => Platform::count(),
            'categories' => Category::count(),
            'sellers' => Seller::count(),
            'products' => Product::count(),
            'offers' => Offer::count(),
            'digital_keys' => DigitalKey::count(),
            'homepage_sections' => HomepageSection::count(),
            'banners' => Banner::count(),
        ];

        $this->seed();

        $this->assertSame($expectedCounts['platforms'], Platform::count());
        $this->assertSame($expectedCounts['categories'], Category::count());
        $this->assertSame($expectedCounts['sellers'], Seller::count());
        $this->assertSame($expectedCounts['products'], Product::count());
        $this->assertSame($expectedCounts['offers'], Offer::count());
        $this->assertSame($expectedCounts['digital_keys'], DigitalKey::count());
        $this->assertSame($expectedCounts['homepage_sections'], HomepageSection::count());
        $this->assertSame($expectedCounts['banners'], Banner::count());
    }

    public function test_re_seeding_never_restocks_sold_keys(): void
    {
        $this->seed();

        $demoProduct = Product::where('slug', 'stardew-valley-switch')->firstOrFail();
        $offer = $demoProduct->offers()->firstOrFail();

        $this->assertSame(1, $offer->digitalKeys()->count());

        $offer->digitalKeys()->update(['status' => 'sold']);
        $this->assertSame(0, $offer->digitalKeys()->where('status', 'available')->count());

        $this->seed();

        $this->assertSame(0, $offer->digitalKeys()->where('status', 'available')->count());
        $this->assertSame(1, $offer->digitalKeys()->count());
    }
}
