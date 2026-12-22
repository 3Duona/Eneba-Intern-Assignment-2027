<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class DigitalKey extends Model
{
    protected $fillable = [
        'offer_id',
        'key_value',
        'key_hash',
        'status',
    ];

    protected $hidden = [
        'key_value',
        'key_hash',
    ];

    protected function casts(): array
    {
        return [
            'key_value' => 'encrypted',
        ];
    }

    public function offer(): BelongsTo
    {
        return $this->belongsTo(Offer::class);
    }

    public function orderItem(): HasOne
    {
        return $this->hasOne(OrderItem::class);
    }
}
