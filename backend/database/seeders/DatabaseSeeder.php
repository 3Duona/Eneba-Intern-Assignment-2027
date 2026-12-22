<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            PlatformSeeder::class,
            CategorySeeder::class,
            SellerSeeder::class,
            ProductSeeder::class,
            OfferAndKeySeeder::class,
            HomepageSeeder::class,
        ]);
    }
}
