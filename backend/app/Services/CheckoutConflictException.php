<?php

namespace App\Services;

use RuntimeException;

class CheckoutConflictException extends RuntimeException
{
    /**
     * @param  array<int, array{offer_id: int, problem: string}>|null  $itemProblems
     */
    public function __construct(
        string $message,
        public readonly ?array $itemProblems = null,
    ) {
        parent::__construct($message);
    }
}
