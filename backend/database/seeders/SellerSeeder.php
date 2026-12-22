<?php

namespace Database\Seeders;

use App\Models\Seller;
use Illuminate\Database\Seeder;

class SellerSeeder extends Seeder
{
    public function run(): void
    {
        $sellers = [
            ['slug' => 'keyvault-digital', 'name' => 'KeyVault Digital'],
            ['slug' => 'nordic-keys', 'name' => 'NordicKeys'],
            ['slug' => 'pixelforge-store', 'name' => 'PixelForge Store'],
            ['slug' => 'gamepulse-eu', 'name' => 'GamePulse EU'],
        ];

        foreach ($sellers as $seller) {
            Seller::updateOrCreate(
                ['slug' => $seller['slug']],
                ['name' => $seller['name']]
            );
        }
    }
}
