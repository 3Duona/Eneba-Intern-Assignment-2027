<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\CartPreviewRequest;
use App\Models\Offer;
use App\Support\Money;
use Illuminate\Http\JsonResponse;

class CartController extends Controller
{
    public function preview(CartPreviewRequest $request): JsonResponse
    {
        $offerIds = array_map('intval', $request->validated('offer_ids'));

        if ($offerIds === []) {
            return response()->json([
                'data' => [
                    'items' => [],
                    'total' => Money::fromCents(0),
                ],
            ]);
        }

        $offers = Offer::query()
            ->whereIn('id', $offerIds)
            ->with(['product.platform', 'seller'])
            ->withExists([
                'digitalKeys as in_stock' => fn ($q) => $q->where('status', 'available'),
            ])
            ->get()
            ->keyBy('id');

        $items = [];
        $totalCents = 0;

        foreach ($offerIds as $offerId) {
            $offer = $offers->get($offerId);

            if (! $offer) {
                $items[] = [
                    'offer_id' => $offerId,
                    'product_slug' => null,
                    'product_title' => null,
                    'image_url' => null,
                    'platform' => null,
                    'seller_name' => null,
                    'region' => null,
                    'price' => null,
                    'available' => false,
                    'problem' => 'not_found',
                ];
                continue;
            }

            $isInactive = ! $offer->is_active || ! $offer->product || ! $offer->product->is_active;

            if ($isInactive) {
                $available = false;
                $problem = 'inactive';
            } elseif (! $offer->in_stock) {
                $available = false;
                $problem = 'out_of_stock';
            } else {
                $available = true;
                $problem = null;
                $totalCents += (int) $offer->price_cents;
            }

            $items[] = [
                'offer_id' => $offer->id,
                'product_slug' => $offer->product->slug,
                'product_title' => $offer->product->title,
                'image_url' => $offer->product->image_url,
                'platform' => $offer->product->platform->name,
                'seller_name' => $offer->seller->name,
                'region' => $offer->region,
                'price' => Money::fromCents((int) $offer->price_cents),
                'available' => $available,
                'problem' => $problem,
            ];
        }

        return response()->json([
            'data' => [
                'items' => $items,
                'total' => Money::fromCents($totalCents),
            ],
        ]);
    }
}
