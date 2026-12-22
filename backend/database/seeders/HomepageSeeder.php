<?php

namespace Database\Seeders;

use App\Models\Banner;
use App\Models\HomepageSection;
use App\Models\Product;
use Illuminate\Database\Seeder;

class HomepageSeeder extends Seeder
{
    public function run(): void
    {
        $sections = [
            [
                'key' => 'banner',
                'type' => 'banner',
                'title' => 'Featured Promotions',
                'position' => 1,
                'is_active' => true,
            ],
            [
                'key' => 'best-sellers',
                'type' => 'product_carousel',
                'title' => 'Best Sellers',
                'position' => 2,
                'is_active' => true,
            ],
            [
                'key' => 'deals',
                'type' => 'product_carousel',
                'title' => 'Top Deals',
                'position' => 3,
                'is_active' => true,
            ],
        ];

        foreach ($sections as $section) {
            HomepageSection::updateOrCreate(
                ['key' => $section['key']],
                [
                    'type' => $section['type'],
                    'title' => $section['title'],
                    'position' => $section['position'],
                    'is_active' => $section['is_active'],
                ]
            );
        }

        $products = Product::pluck('id', 'slug');

        $banners = [
            [
                'position' => 1,
                'title' => 'Elden Ring — Instant PC Key',
                'subtitle' => 'Compare verified sellers and save on digital delivery',
                'image_url' => '/images/banners/banner-1.svg',
                'cta_label' => 'Buy now',
                'product_id' => $products['elden-ring-pc'] ?? null,
                'is_active' => true,
            ],
            [
                'position' => 2,
                'title' => 'The Witcher 3: Wild Hunt',
                'subtitle' => 'Complete your RPG library with instant key activation',
                'image_url' => '/images/banners/banner-2.svg',
                'cta_label' => 'Explore offers',
                'product_id' => $products['the-witcher-3-wild-hunt-pc'] ?? null,
                'is_active' => true,
            ],
            [
                'position' => 3,
                'title' => 'Cyberpunk 2077 — Night City Awaits',
                'subtitle' => 'Grab top discounts off RRP from trusted sellers',
                'image_url' => '/images/banners/banner-3.svg',
                'cta_label' => 'View deal',
                'product_id' => $products['cyberpunk-2077-pc'] ?? null,
                'is_active' => true,
            ],
        ];

        foreach ($banners as $banner) {
            Banner::updateOrCreate(
                ['position' => $banner['position']],
                [
                    'title' => $banner['title'],
                    'subtitle' => $banner['subtitle'],
                    'image_url' => $banner['image_url'],
                    'cta_label' => $banner['cta_label'],
                    'product_id' => $banner['product_id'],
                    'is_active' => $banner['is_active'],
                ]
            );
        }
    }
}
