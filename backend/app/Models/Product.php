<?php

namespace App\Models;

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
}
