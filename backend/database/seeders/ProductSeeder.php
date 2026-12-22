<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Platform;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $platforms = Platform::pluck('id', 'slug');
        $categories = Category::pluck('id', 'slug');

        $products = [
            [
                'slug' => 'the-witcher-3-wild-hunt-pc',
                'title' => 'The Witcher 3: Wild Hunt',
                'platform' => 'pc',
                'category' => 'action-rpg',
                'list_price_cents' => 3999,
                'popularity' => 98,
                'description' => 'Step into the boots of Geralt of Rivia in a story-driven open-world RPG filled with monster contracts, meaningful choices, and rich expansions.',
            ],
            [
                'slug' => 'the-witcher-3-wild-hunt-ps5',
                'title' => 'The Witcher 3: Wild Hunt',
                'platform' => 'playstation-5',
                'category' => 'action-rpg',
                'list_price_cents' => 4999,
                'popularity' => 86,
                'description' => 'Next-gen PlayStation 5 edition of The Witcher 3: Wild Hunt with enhanced visuals, fast loading, and DualSense support.',
            ],
            [
                'slug' => 'elden-ring-pc',
                'title' => 'Elden Ring',
                'platform' => 'pc',
                'category' => 'action-rpg',
                'list_price_cents' => 5999,
                'popularity' => 100,
                'description' => 'Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring across the vast Lands Between.',
            ],
            [
                'slug' => 'elden-ring-ps5',
                'title' => 'Elden Ring',
                'platform' => 'playstation-5',
                'category' => 'action-rpg',
                'list_price_cents' => 6999,
                'popularity' => 92,
                'description' => 'FromSoftware and George R.R. Martin present a dark fantasy action RPG built for exploration and demanding combat on PS5.',
            ],
            [
                'slug' => 'cyberpunk-2077-pc',
                'title' => 'Cyberpunk 2077',
                'platform' => 'pc',
                'category' => 'action-rpg',
                'list_price_cents' => 5999,
                'popularity' => 94,
                'description' => 'An open-world action-adventure RPG set in Night City, a megalopolis obsessed with power, glamour, and body modification.',
            ],
            [
                'slug' => 'cyberpunk-2077-xbox',
                'title' => 'Cyberpunk 2077',
                'platform' => 'xbox-series-x-s',
                'category' => 'action-rpg',
                'list_price_cents' => 5999,
                'popularity' => 80,
                'description' => 'Experience Night City on Xbox Series X|S with ray-traced visuals, revamped combat, and deep cyberware customization.',
            ],
            [
                'slug' => 'red-dead-redemption-2-pc',
                'title' => 'Red Dead Redemption 2',
                'platform' => 'pc',
                'category' => 'action-adventure',
                'list_price_cents' => 5999,
                'popularity' => 95,
                'description' => 'An epic tale of outlaw life in America at the dawn of the modern age, featuring a vast living frontier.',
            ],
            [
                'slug' => 'red-dead-redemption-2-ps5',
                'title' => 'Red Dead Redemption 2',
                'platform' => 'playstation-5',
                'category' => 'action-adventure',
                'list_price_cents' => 5999,
                'popularity' => 84,
                'description' => 'Follow Arthur Morgan and the Van der Linde gang across America in Rockstar Games’ acclaimed western adventure.',
            ],
            [
                'slug' => 'baldurs-gate-3-pc',
                'title' => "Baldur's Gate 3",
                'platform' => 'pc',
                'category' => 'action-rpg',
                'list_price_cents' => 5999,
                'popularity' => 97,
                'description' => 'Gather your party and return to the Forgotten Realms in a tale of fellowship, betrayal, and tactical turn-based RPG combat.',
            ],
            [
                'slug' => 'baldurs-gate-3-ps5',
                'title' => "Baldur's Gate 3",
                'platform' => 'playstation-5',
                'category' => 'action-rpg',
                'list_price_cents' => 6999,
                'popularity' => 85,
                'description' => 'Award-winning D&D RPG adapted seamlessly for PlayStation 5 with solo and couch co-op support.',
            ],
            [
                'slug' => 'god-of-war-ragnarok-ps5',
                'title' => 'God of War Ragnarök',
                'platform' => 'playstation-5',
                'category' => 'action-adventure',
                'list_price_cents' => 6999,
                'popularity' => 91,
                'description' => 'Embark on an epic and heartfelt journey as Kratos and Atreus struggle with holding on and letting go across the Nine Realms.',
            ],
            [
                'slug' => 'zelda-tears-of-the-kingdom-switch',
                'title' => 'The Legend of Zelda: Tears of the Kingdom',
                'platform' => 'nintendo-switch',
                'category' => 'action-adventure',
                'list_price_cents' => 6999,
                'popularity' => 93,
                'description' => 'Explore the vast land and skies of Hyrule with new Fuse and Ultrahand abilities on Nintendo Switch.',
            ],
            [
                'slug' => 'mario-kart-8-deluxe-switch',
                'title' => 'Mario Kart 8 Deluxe',
                'platform' => 'nintendo-switch',
                'category' => 'sports-racing',
                'list_price_cents' => 5999,
                'popularity' => 89,
                'description' => 'Hit the road with the definitive version of Mario Kart 8, packed with characters, karts, and anti-gravity tracks.',
            ],
            [
                'slug' => 'hades-ii-pc',
                'title' => 'Hades II',
                'platform' => 'pc',
                'category' => 'indie-roguelike',
                'list_price_cents' => 2999,
                'popularity' => 88,
                'description' => 'Battle beyond the Underworld using dark sorcery to take on the Titan of Time in Supergiant Games’ sequel.',
            ],
            [
                'slug' => 'hollow-knight-pc',
                'title' => 'Hollow Knight',
                'platform' => 'pc',
                'category' => 'indie-roguelike',
                'list_price_cents' => 1499,
                'popularity' => 87,
                'description' => 'Forge your own path in Hallownest, a vast ruined kingdom of insects and heroes rendered in hand-drawn 2D art.',
            ],
            [
                'slug' => 'hollow-knight-switch',
                'title' => 'Hollow Knight',
                'platform' => 'nintendo-switch',
                'category' => 'indie-roguelike',
                'list_price_cents' => 1499,
                'popularity' => 76,
                'description' => 'Take the atmospheric action-adventure of Hallownest anywhere on Nintendo Switch.',
            ],
            [
                'slug' => 'forza-horizon-5-pc',
                'title' => 'Forza Horizon 5',
                'platform' => 'pc',
                'category' => 'sports-racing',
                'list_price_cents' => 5999,
                'popularity' => 83,
                'description' => 'Lead breathtaking expeditions across the vibrant and ever-evolving open-world landscapes of Mexico.',
            ],
            [
                'slug' => 'forza-horizon-5-xbox',
                'title' => 'Forza Horizon 5',
                'platform' => 'xbox-series-x-s',
                'category' => 'sports-racing',
                'list_price_cents' => 5999,
                'popularity' => 78,
                'description' => 'Hundreds of the world’s greatest cars await in Horizon Mexico on Xbox Series X|S.',
            ],
            [
                'slug' => 'halo-infinite-xbox',
                'title' => 'Halo Infinite',
                'platform' => 'xbox-series-x-s',
                'category' => 'fps-shooter',
                'list_price_cents' => 4999,
                'popularity' => 72,
                'description' => 'Step inside the armor of humanity’s greatest hero to experience an expansive sci-fi campaign on Zeta Halo.',
            ],
            [
                'slug' => 'doom-eternal-pc',
                'title' => 'DOOM Eternal',
                'platform' => 'pc',
                'category' => 'fps-shooter',
                'list_price_cents' => 3999,
                'popularity' => 82,
                'description' => 'Become the Slayer in an epic single-player campaign to conquer demons across dimensions with relentless push-forward combat.',
            ],
            [
                'slug' => 'civilization-vi-pc',
                'title' => "Sid Meier's Civilization VI",
                'platform' => 'pc',
                'category' => 'strategy-sim',
                'list_price_cents' => 5999,
                'popularity' => 79,
                'description' => 'Build an empire to stand the test of time with active research, dynamic diplomacy, and hex-based tactical warfare.',
            ],
            [
                'slug' => 'stardew-valley-switch',
                'title' => 'Stardew Valley',
                'platform' => 'nintendo-switch',
                'category' => 'indie-roguelike',
                'list_price_cents' => 1499,
                'popularity' => 81,
                'description' => 'Inherit your grandfather’s old farm plot in Stardew Valley and build a thriving homestead on Nintendo Switch.',
            ],
            [
                'slug' => 'ea-sports-fc-25-ps5',
                'title' => 'EA Sports FC 25',
                'platform' => 'playstation-5',
                'category' => 'sports-racing',
                'list_price_cents' => 6999,
                'popularity' => 90,
                'description' => 'More ways to win for the club with 5v5 Rush, FC IQ tactical overhauls, and authentic football leagues on PS5.',
            ],
            [
                'slug' => 'ghost-of-tsushima-pc',
                'title' => "Ghost of Tsushima Director's Cut",
                'platform' => 'pc',
                'category' => 'action-adventure',
                'list_price_cents' => 5999,
                'popularity' => 96,
                'description' => 'Uncover the hidden wonders of Tsushima in this open-world action adventure featuring unlocked framerates and Iki Island.',
            ],
        ];

        foreach ($products as $item) {
            Product::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'platform_id' => $platforms[$item['platform']],
                    'category_id' => $categories[$item['category']],
                    'title' => $item['title'],
                    'description' => $item['description'],
                    'image_url' => '/images/products/'.$item['slug'].'.svg',
                    'list_price_cents' => $item['list_price_cents'],
                    'popularity' => $item['popularity'],
                    'is_active' => true,
                ]
            );
        }
    }
}
