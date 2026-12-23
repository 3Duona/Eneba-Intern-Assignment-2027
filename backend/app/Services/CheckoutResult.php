<?php

namespace App\Services;

use App\Models\Order;

class CheckoutResult
{
    /**
     * @param  array<int, array{offer_id: int, problem: string}>|null  $itemProblems
     */
    private function __construct(
        public readonly int $status,
        public readonly ?Order $order = null,
        public readonly ?string $message = null,
        public readonly ?array $itemProblems = null,
        public readonly bool $noStore = false,
    ) {
    }

    public static function paid(Order $order, bool $created): self
    {
        return new self(
            status: $created ? 201 : 200,
            order: $order,
            noStore: true,
        );
    }

    public static function declined(Order $order): self
    {
        return new self(
            status: 402,
            order: $order,
            message: 'Payment declined (simulated).',
        );
    }

    /**
     * @param  array<int, array{offer_id: int, problem: string}>|null  $itemProblems
     */
    public static function conflict(string $message, ?array $itemProblems = null): self
    {
        return new self(
            status: 409,
            message: $message,
            itemProblems: $itemProblems,
        );
    }
}
