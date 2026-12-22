<?php

namespace Database\Seeders;

use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Database\Seeder;

class OfferAndKeySeeder extends Seeder
{
    public function run(): void
    {
        $sellers = Seller::orderBy('id')->get()->keyBy('slug');
        $sellerSlugs = ['keyvault-digital', 'nordic-keys', 'pixelforge-store', 'gamepulse-eu'];
        $products = Product::orderBy('id')->get();

        foreach ($products as $index => $product) {
            // Sold-out demo product: single offer with exactly 1 key (PROJECT_SPEC §11).
            if ($product->slug === 'stardew-valley-switch') {
                $offer = Offer::updateOrCreate(
                    [
                        'product_id' => $product->id,
                        'seller_id' => $sellers['keyvault-digital']->id,
                        'region' => 'Global',
                    ],
                    [
                        'price_cents' => 1199,
                        'is_active' => true,
                    ]
                );

                $this->seedKeysIfEmpty($offer, $product->slug, 'keyvault-digital', 'Global', 1);

                continue;
            }

            // 2-4 offers per product across the 4 sellers, with realistic discounts off list_price_cents.
            $offerCount = ($index % 3) + 2; // cycles 2, 3, 4
            $discountPercent = match ($index % 4) {
                0 => 45,
                1 => 25,
                2 => 60,
                default => 15,
            };

            $basePrice = (int) max(499, round($product->list_price_cents * (100 - $discountPercent) / 100));

            for ($i = 0; $i < $offerCount; $i++) {
                $sellerSlug = $sellerSlugs[($index + $i) % count($sellerSlugs)];
                $region = $i % 2 === 0 ? 'Global' : 'Europe';
                $priceCents = $basePrice + ($i * 150);

                $offer = Offer::updateOrCreate(
                    [
                        'product_id' => $product->id,
                        'seller_id' => $sellers[$sellerSlug]->id,
                        'region' => $region,
                    ],
                    [
                        'price_cents' => $priceCents,
                        'is_active' => true,
                    ]
                );

                $keyCount = 3 + (($index + $i) % 3); // 3, 4, or 5 keys
                $this->seedKeysIfEmpty($offer, $product->slug, $sellerSlug, $region, $keyCount);
            }
        }
    }

    private function seedKeysIfEmpty(Offer $offer, string $productSlug, string $sellerSlug, string $region, int $count): void
    {
        // Check ALL statuses (available + sold) so re-seeding never restocks sold-out offers.
        if ($offer->digitalKeys()->count() > 0) {
            return;
        }

        for ($k = 1; $k <= $count; $k++) {
            $token = strtoupper(substr(hash('sha256', "{$productSlug}|{$sellerSlug}|{$region}|{$k}"), 0, 12));
            $plainKey = sprintf(
                'DEMO-%s-%s-%s',
                substr($token, 0, 4),
                substr($token, 4, 4),
                substr($token, 8, 4)
            );

            DigitalKey::create([
                'offer_id' => $offer->id,
                'key_value' => $plainKey,
                'key_hash' => hash('sha256', $plainKey),
                'status' => 'available',
            ]);
        }
    }
}
