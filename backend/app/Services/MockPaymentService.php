<?php

namespace App\Services;

use InvalidArgumentException;

class MockPaymentService
{
    public const TOKEN_SUCCESS = 'tok_test_success';
    public const TOKEN_DECLINE = 'tok_test_decline';

    /**
     * Simulate charging a payment method token.
     */
    public function charge(string $paymentMethodToken): bool
    {
        return match ($paymentMethodToken) {
            self::TOKEN_SUCCESS => true,
            self::TOKEN_DECLINE => false,
            default => throw new InvalidArgumentException('Unsupported payment method token.'),
        };
    }
}
