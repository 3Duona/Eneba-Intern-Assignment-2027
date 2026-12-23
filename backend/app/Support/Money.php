<?php

namespace App\Support;

class Money
{
    public const CURRENCY = 'EUR';

    /**
     * Format integer cents into the API money object, or null when absent.
     *
     * @return array{amount_cents: int, currency: string}|null
     */
    public static function fromCents(?int $amountCents): ?array
    {
        if ($amountCents === null) {
            return null;
        }

        return [
            'amount_cents' => $amountCents,
            'currency' => self::CURRENCY,
        ];
    }
}
