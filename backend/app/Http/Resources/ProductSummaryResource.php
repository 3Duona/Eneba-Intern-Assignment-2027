<?php

namespace App\Http\Resources;

use App\Support\Money;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductSummaryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $lowestPriceCents = $this->lowest_price_cents !== null
            ? (int) $this->lowest_price_cents
            : null;
        $inStock = $lowestPriceCents !== null;
        $listPriceCents = (int) $this->list_price_cents;

        $discountPercent = ($inStock && $listPriceCents > 0 && $lowestPriceCents < $listPriceCents)
            ? (int) round((($listPriceCents - $lowestPriceCents) / $listPriceCents) * 100)
            : null;

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'platform' => [
                'slug' => $this->platform->slug,
                'name' => $this->platform->name,
            ],
            'image_url' => $this->image_url,
            'lowest_price' => Money::fromCents($lowestPriceCents),
            'lowest_offer_id' => $this->lowest_offer_id !== null ? (int) $this->lowest_offer_id : null,
            'list_price' => Money::fromCents($listPriceCents),
            'discount_percent' => $discountPercent,
            'in_stock' => $inStock,
        ];
    }
}
