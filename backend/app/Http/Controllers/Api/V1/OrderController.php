<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\ListOrdersRequest;
use App\Http\Resources\OrderDetailResource;
use App\Http\Resources\OrderSummaryResource;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(ListOrdersRequest $request): JsonResponse
    {
        $perPage = (int) ($request->validated('per_page') ?? 12);

        $paginator = Order::query()
            ->where('user_id', $request->user()->id)
            ->withCount('items')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'data' => OrderSummaryResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        if (! ctype_digit($id) || strlen($id) > 18 || (int) $id <= 0) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        $order = Order::query()
            ->where('id', (int) $id)
            ->where('user_id', $request->user()->id)
            ->with([
                'items' => fn ($query) => $query->orderBy('id')->with(['product', 'digitalKey']),
            ])
            ->first();

        if (! $order) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        return (new OrderDetailResource($order))
            ->response()
            ->header('Cache-Control', 'no-store');
    }
}
