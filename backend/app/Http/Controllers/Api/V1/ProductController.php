<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Catalogue\ListProductsRequest;
use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductSummaryResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    public function index(ListProductsRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $query = Product::query()
            ->where('products.is_active', true)
            ->withPurchasableLowestPrice()
            ->with('platform');

        $platform = trim((string) ($validated['platform'] ?? ''));
        if ($platform !== '') {
            $query->whereHas('platform', fn ($q) => $q->where('slug', $platform));
        }

        $category = trim((string) ($validated['category'] ?? ''));
        if ($category !== '') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category));
        }

        if (isset($validated['min_price'])) {
            $query->where('purchasable_prices.lowest_price_cents', '>=', (int) $validated['min_price']);
        }

        if (isset($validated['max_price'])) {
            $query->where('purchasable_prices.lowest_price_cents', '<=', (int) $validated['max_price']);
        }

        $term = trim((string) ($validated['q'] ?? ''));
        $likePattern = null;
        $useTrigram = false;

        if ($term !== '') {
            $escaped = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $term);
            $likePattern = '%'.$escaped.'%';
            $useTrigram = mb_strlen($term) >= 3;

            $query->where(function ($sub) use ($likePattern, $term, $useTrigram) {
                $sub->whereRaw("products.title ILIKE ? ESCAPE '!'", [$likePattern]);

                if ($useTrigram) {
                    $sub->orWhereRaw('word_similarity(?, products.title) > 0.3', [$term]);
                }
            });
        }

        // Sold-out products always appear last.
        $query->orderByRaw('CASE WHEN purchasable_prices.lowest_price_cents IS NOT NULL THEN 1 ELSE 0 END DESC');

        if ($term !== '' && ! $request->filled('sort')) {
            $query->orderByRaw("CASE WHEN products.title ILIKE ? ESCAPE '!' THEN 1 ELSE 0 END DESC", [$likePattern]);

            if ($useTrigram) {
                $query->orderByRaw('word_similarity(?, products.title) DESC', [$term]);
            }

            $query->orderByDesc('products.popularity')
                ->orderBy('products.id');
        } else {
            switch ($validated['sort'] ?? 'popular') {
                case 'price_asc':
                    $query->orderByRaw('purchasable_prices.lowest_price_cents ASC NULLS LAST')
                        ->orderByDesc('products.popularity')
                        ->orderBy('products.id');
                    break;
                case 'price_desc':
                    $query->orderByRaw('purchasable_prices.lowest_price_cents DESC NULLS LAST')
                        ->orderByDesc('products.popularity')
                        ->orderBy('products.id');
                    break;
                default:
                    $query->orderByDesc('products.popularity')
                        ->orderBy('products.id');
                    break;
            }
        }

        $perPage = (int) ($validated['per_page'] ?? 12);
        $paginator = $query->paginate($perPage);

        return response()->json([
            'data' => ProductSummaryResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function show(string $slug): JsonResponse|ProductDetailResource
    {
        $product = Product::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->first();

        if (! $product) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        $product->load([
            'platform',
            'category',
            'offers' => function ($query) {
                $query->where('is_active', true)
                    ->with('seller')
                    ->withExists([
                        'digitalKeys as in_stock' => fn ($q) => $q->where('status', 'available'),
                    ])
                    ->orderByRaw("CASE WHEN EXISTS (SELECT 1 FROM digital_keys WHERE digital_keys.offer_id = offers.id AND digital_keys.status = 'available') THEN 1 ELSE 0 END DESC")
                    ->orderBy('price_cents')
                    ->orderBy('id');
            },
        ]);

        return new ProductDetailResource($product);
    }
}
