<?php

namespace Database\Seeders;

use App\Models\Platform;
use Illuminate\Database\Seeder;

class PlatformSeeder extends Seeder
{
    public function run(): void
    {
        $platforms = [
            ['slug' => 'pc', 'name' => 'PC'],
            ['slug' => 'playstation-5', 'name' => 'PlayStation 5'],
            ['slug' => 'xbox-series-x-s', 'name' => 'Xbox Series X|S'],
            ['slug' => 'nintendo-switch', 'name' => 'Nintendo Switch'],
        ];

        foreach ($platforms as $platform) {
            Platform::updateOrCreate(
                ['slug' => $platform['slug']],
                ['name' => $platform['name']]
            );
        }
    }
}
