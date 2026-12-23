<?php

namespace App\Http\Requests\Checkout;

use App\Services\MockPaymentService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $checkoutToken = $this->input('checkout_token');

        if (is_string($checkoutToken)) {
            $this->merge([
                'checkout_token' => strtolower(trim($checkoutToken)),
            ]);
        }
    }

    /**
     * Validate request shape only; missing or inactive offers are handled in CheckoutService as 409.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'offer_ids' => ['required', 'array', 'min:1', 'max:20'],
            'offer_ids.*' => ['integer', 'distinct'],
            'payment_method_token' => ['required', 'string', Rule::in([
                MockPaymentService::TOKEN_SUCCESS,
                MockPaymentService::TOKEN_DECLINE,
            ])],
            'checkout_token' => ['required', 'uuid'],
        ];
    }
}
