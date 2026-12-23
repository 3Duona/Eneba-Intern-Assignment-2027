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
     * Join the minimum price of active, in-stock offers as `lowest_price_cents`.
     */
    public function scopeWithPurchasableLowestPrice(Builder $query): Builder
    {
        $purchasablePrices = Offer::query()
            ->select('product_id')
            ->selectRaw('MIN(price_cents) AS lowest_price_cents')
            ->where('is_active', true)
            ->whereExists(function ($sub) {
                $sub->selectRaw('1')
                    ->from('digital_keys')
                    ->whereColumn('digital_keys.offer_id', 'offers.id')
                    ->where('digital_keys.status', 'available');
            })
            ->groupBy('product_id');

        return $query
            ->leftJoinSub($purchasablePrices, 'purchasable_prices', 'purchasable_prices.product_id', '=', 'products.id')
            ->addSelect('products.*', 'purchasable_prices.lowest_price_cents');
    }
}
