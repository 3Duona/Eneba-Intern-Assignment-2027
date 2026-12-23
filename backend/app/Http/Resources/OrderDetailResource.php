<?php

namespace App\Http\Resources;

use App\Support\Money;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderDetailResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'total' => Money::fromCents((int) $this->total_cents),
            'paid_at' => $this->paid_at?->toIso8601ZuluString(),
            'created_at' => $this->created_at?->toIso8601ZuluString(),
            'items' => $this->items->map(fn ($item): array => [
                'product_title' => $item->product_title,
                'product_slug' => $item->product?->slug,
                'platform' => $item->platform_name,
                'region' => $item->region,
                'seller_name' => $item->seller_name,
                'price' => Money::fromCents((int) $item->price_cents),
                'digital_key' => $this->status === 'paid' ? $item->digitalKey?->key_value : null,
            ])->values()->all(),
        ];
    }
}
