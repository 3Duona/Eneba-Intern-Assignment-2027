<?php

namespace App\Services;

use App\Models\DigitalKey;
use App\Models\Offer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CheckoutService
{
    public function __construct(
        private readonly MockPaymentService $paymentService,
    ) {
    }

    /**
     * Execute idempotent checkout with row-level key locking.
     *
     * @param  array<int, int|string>  $offerIds
     */
    public function checkout(
        User $user,
        array $offerIds,
        string $paymentMethodToken,
        string $checkoutToken,
    ): CheckoutResult {
        $requestedOfferIds = array_values(array_map('intval', $offerIds));
        $sortedOfferIds = $requestedOfferIds;
        sort($sortedOfferIds, SORT_NUMERIC);
        $normalizedToken = strtolower(trim($checkoutToken));

        try {
            return DB::transaction(function () use ($user, $requestedOfferIds, $sortedOfferIds, $paymentMethodToken, $normalizedToken): CheckoutResult {
                // Serialize concurrent retries for the same (user, checkout_token) inside the transaction.
                DB::selectOne(
                    'SELECT pg_advisory_xact_lock(hashtext(?::text))',
                    [$user->id.':'.$normalizedToken]
                );

                $existingOrder = Order::query()
                    ->where('user_id', $user->id)
                    ->where('checkout_token', $normalizedToken)
                    ->with(['items' => fn ($q) => $q->orderBy('id'), 'items.product', 'items.digitalKey'])
                    ->first();

                if ($existingOrder) {
                    $existingOfferIds = $existingOrder->items
                        ->pluck('offer_id')
                        ->map(fn ($id): int => (int) $id)
                        ->sort()
                        ->values()
                        ->all();

                    if ($existingOfferIds !== $sortedOfferIds) {
                        throw new CheckoutConflictException('Checkout token already used for different items.');
                    }

                    if ($existingOrder->status === 'paid') {
                        return CheckoutResult::paid($existingOrder, created: false);
                    }

                    return CheckoutResult::declined($existingOrder);
                }

                $offers = Offer::query()
                    ->whereIn('id', $sortedOfferIds)
                    ->with(['product.platform', 'seller'])
                    ->get()
                    ->keyBy('id');

                $availabilityProblems = [];
                foreach ($requestedOfferIds as $offerId) {
                    $offer = $offers->get($offerId);

                    if (! $offer) {
                        $availabilityProblems[] = [
                            'offer_id' => $offerId,
                            'problem' => 'not_found',
                        ];
                        continue;
                    }

                    if (! $offer->is_active || ! $offer->product || ! $offer->product->is_active) {
                        $availabilityProblems[] = [
                            'offer_id' => $offerId,
                            'problem' => 'inactive',
                        ];
                    }
                }

                if ($availabilityProblems !== []) {
                    throw new CheckoutConflictException(
                        'Some items in your cart are unavailable.',
                        $availabilityProblems
                    );
                }

                // Lock keys in ascending offer_id order to prevent lock-order deadlocks.
                $lockedKeysByOfferId = [];
                $outOfStockProblems = [];

                foreach ($sortedOfferIds as $offerId) {
                    $key = DigitalKey::query()
                        ->where('offer_id', $offerId)
                        ->where('status', 'available')
                        ->orderBy('id')
                        ->limit(1)
                        ->lock('for update skip locked')
                        ->first();

                    if ($key === null) {
                        $outOfStockProblems[] = [
                            'offer_id' => $offerId,
                            'problem' => 'out_of_stock',
                        ];
                        continue;
                    }

                    $lockedKeysByOfferId[$offerId] = $key;
                }

                if ($outOfStockProblems !== []) {
                    throw new CheckoutConflictException(
                        'Some items in your cart are unavailable.',
                        $outOfStockProblems
                    );
                }

                $totalCents = array_sum(array_map(
                    fn (int $id): int => (int) $offers->get($id)->price_cents,
                    $requestedOfferIds
                ));

                $paid = $this->paymentService->charge($paymentMethodToken);

                if (! $paid) {
                    $order = Order::create([
                        'user_id' => $user->id,
                        'status' => 'failed',
                        'total_cents' => $totalCents,
                        'checkout_token' => $normalizedToken,
                        'paid_at' => null,
                    ]);

                    foreach ($requestedOfferIds as $offerId) {
                        $this->createOrderItem($order, $offers->get($offerId), null);
                    }

                    return CheckoutResult::declined($order);
                }

                $order = Order::create([
                    'user_id' => $user->id,
                    'status' => 'paid',
                    'total_cents' => $totalCents,
                    'checkout_token' => $normalizedToken,
                    'paid_at' => now(),
                ]);

                foreach ($requestedOfferIds as $offerId) {
                    $key = $lockedKeysByOfferId[$offerId];
                    $key->status = 'sold';
                    $key->save();

                    $this->createOrderItem($order, $offers->get($offerId), $key->id);
                }

                $order->load(['items' => fn ($q) => $q->orderBy('id'), 'items.product', 'items.digitalKey']);

                return CheckoutResult::paid($order, created: true);
            });
        } catch (CheckoutConflictException $e) {
            return CheckoutResult::conflict($e->getMessage(), $e->itemProblems);
        }
    }

    private function createOrderItem(Order $order, Offer $offer, ?int $digitalKeyId): void
    {
        OrderItem::create([
            'order_id' => $order->id,
            'offer_id' => $offer->id,
            'product_id' => $offer->product_id,
            'product_title' => $offer->product->title,
            'platform_name' => $offer->product->platform->name,
            'seller_name' => $offer->seller->name,
            'region' => $offer->region,
            'price_cents' => (int) $offer->price_cents,
            'digital_key_id' => $digitalKeyId,
        ]);
    }
}
