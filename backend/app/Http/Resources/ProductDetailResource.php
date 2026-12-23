<?php

namespace App\Http\Resources;

use App\Support\Money;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductDetailResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'description' => $this->description,
            'image_url' => $this->image_url,
            'platform' => [
                'slug' => $this->platform->slug,
                'name' => $this->platform->name,
            ],
            'category' => [
                'slug' => $this->category->slug,
                'name' => $this->category->name,
            ],
            'list_price' => Money::fromCents((int) $this->list_price_cents),
            'offers' => OfferResource::collection($this->offers)->resolve($request),
        ];
    }
}
