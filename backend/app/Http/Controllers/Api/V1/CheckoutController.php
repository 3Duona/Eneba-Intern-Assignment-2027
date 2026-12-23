<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Checkout\CheckoutRequest;
use App\Http\Resources\OrderDetailResource;
use App\Services\CheckoutService;
use Illuminate\Http\JsonResponse;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly CheckoutService $checkoutService,
    ) {
    }

    public function store(CheckoutRequest $request): JsonResponse
    {
        $result = $this->checkoutService->checkout(
            $request->user(),
            $request->validated('offer_ids'),
            $request->validated('payment_method_token'),
            $request->validated('checkout_token'),
        );

        if ($result->status === 201 || $result->status === 200) {
            return (new OrderDetailResource($result->order))
                ->response()
                ->setStatusCode($result->status)
                ->header('Cache-Control', 'no-store');
        }

        if ($result->status === 402) {
            return response()->json([
                'message' => $result->message,
                'data' => [
                    'order_id' => $result->order->id,
                ],
            ], 402);
        }

        if ($result->itemProblems !== null) {
            return response()->json([
                'message' => $result->message,
                'errors' => [
                    'items' => $result->itemProblems,
                ],
            ], 409);
        }

        return response()->json([
            'message' => $result->message,
        ], 409);
    }
}
