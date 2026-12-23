<?php

namespace App\Http\Resources;

use App\Support\Money;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderSummaryResource extends JsonResource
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
            'item_count' => (int) ($this->items_count ?? 0),
            'created_at' => $this->created_at?->toIso8601ZuluString(),
        ];
    }
}
