<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['slug' => 'action-rpg', 'name' => 'Action RPG'],
            ['slug' => 'action-adventure', 'name' => 'Action Adventure'],
            ['slug' => 'fps-shooter', 'name' => 'FPS & Shooter'],
            ['slug' => 'strategy-sim', 'name' => 'Strategy & Sim'],
            ['slug' => 'sports-racing', 'name' => 'Sports & Racing'],
            ['slug' => 'indie-roguelike', 'name' => 'Indie & Roguelike'],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],
                ['name' => $category['name']]
            );
        }
    }
}
