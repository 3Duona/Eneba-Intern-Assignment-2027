<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'platform_id',
        'category_id',
        'title',
        'slug',
        'description',
        'image_url',
        'list_price_cents',
        'popularity',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'list_price_cents' => 'integer',
            'popularity' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function platform(): BelongsTo
    {
        return $this->belongsTo(Platform::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function banners(): HasMany
    {
        return $this->hasMany(Banner::class);
    }

    /**
     * Join the cheapest active, in-stock offer as `lowest_price_cents` and `lowest_offer_id`.
     */
    public function scopeWithPurchasableLowestPrice(Builder $query): Builder
    {
        $purchasablePrices = Offer::query()
            ->selectRaw('DISTINCT ON (offers.product_id) offers.product_id, offers.id AS lowest_offer_id, offers.price_cents AS lowest_price_cents')
            ->where('offers.is_active', true)
            ->whereExists(function ($sub) {
                $sub->selectRaw('1')
                    ->from('digital_keys')
                    ->whereColumn('digital_keys.offer_id', 'offers.id')
                    ->where('digital_keys.status', 'available');
            })
            ->orderBy('offers.product_id')
            ->orderBy('offers.price_cents')
            ->orderBy('offers.id');

        return $query
            ->leftJoinSub($purchasablePrices, 'purchasable_prices', 'purchasable_prices.product_id', '=', 'products.id')
            ->addSelect('products.*', 'purchasable_prices.lowest_price_cents', 'purchasable_prices.lowest_offer_id');
    }
}
