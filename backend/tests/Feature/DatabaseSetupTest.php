<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class DatabaseSetupTest extends TestCase
{
    use RefreshDatabase;

    public function test_uses_dedicated_postgres_test_database(): void
    {
        $connection = DB::connection();

        $this->assertSame('pgsql', $connection->getDriverName());
        $this->assertSame('marketplace_test', $connection->getDatabaseName());
    }

    public function test_pg_trgm_extension_is_enabled(): void
    {
        $ext = DB::selectOne("SELECT extname FROM pg_extension WHERE extname = 'pg_trgm'");

        $this->assertNotNull($ext);
        $this->assertSame('pg_trgm', $ext->extname);
    }

    public function test_digital_key_encrypts_key_value_and_hides_sensitive_fields(): void
    {
        $platform = Platform::create(['name' => 'PC', 'slug' => 'pc']);
        $category = Category::create(['name' => 'RPG', 'slug' => 'rpg']);
        $seller = Seller::create(['name' => 'KeyHub', 'slug' => 'keyhub']);
        $product = Product::create([
            'platform_id' => $platform->id,
            'category_id' => $category->id,
            'title' => 'The Witcher 3',
            'slug' => 'witcher-3-pc',
            'description' => 'RPG',
            'list_price_cents' => 3999,
            'popularity' => 100,
            'is_active' => true,
        ]);
        $offer = Offer::create([
            'product_id' => $product->id,
            'seller_id' => $seller->id,
            'price_cents' => 1999,
            'region' => 'Global',
            'is_active' => true,
        ]);

        $plaintext = 'DEMO-1111-2222-3333';
        $key = DigitalKey::create([
            'offer_id' => $offer->id,
            'key_value' => $plaintext,
            'key_hash' => hash('sha256', $plaintext),
            'status' => 'available',
        ]);

        $raw = DB::table('digital_keys')->where('id', $key->id)->value('key_value');
        $this->assertNotSame($plaintext, $raw);
        $this->assertSame($plaintext, $key->fresh()->key_value);

        $serialized = $key->toArray();
        $this->assertArrayNotHasKey('key_value', $serialized);
        $this->assertArrayNotHasKey('key_hash', $serialized);
    }
}
