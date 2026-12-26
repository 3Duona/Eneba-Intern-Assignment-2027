<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Platform;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class FilterController extends Controller
{
    public function index(): JsonResponse
    {
        $platforms = Platform::query()
            ->orderBy('name')
            ->get(['slug', 'name'])
            ->map(fn (Platform $platform) => [
                'slug' => $platform->slug,
                'name' => $platform->name,
            ])
            ->values();

        $categories = Category::query()
            ->orderBy('name')
            ->get(['slug', 'name'])
            ->map(fn (Category $category) => [
                'slug' => $category->slug,
                'name' => $category->name,
            ])
            ->values();

        $range = DB::table('offers')
            ->join('products', 'products.id', '=', 'offers.product_id')
            ->where('offers.is_active', true)
            ->where('products.is_active', true)
            ->whereExists(function ($sub) {
                $sub->selectRaw('1')
                    ->from('digital_keys')
                    ->whereColumn('digital_keys.offer_id', 'offers.id')
                    ->where('digital_keys.status', 'available');
            })
            ->selectRaw('MIN(offers.price_cents) AS min_cents, MAX(offers.price_cents) AS max_cents')
            ->first();

        return response()->json([
            'data' => [
                'platforms' => $platforms,
                'categories' => $categories,
                'price_range' => [
                    'min_cents' => $range?->min_cents !== null ? (int) $range->min_cents : 0,
                    'max_cents' => $range?->max_cents !== null ? (int) $range->max_cents : 0,
                ],
            ],
        ]);
    }
}
