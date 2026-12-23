<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\BannerResource;
use App\Http\Resources\HomepageSectionResource;
use App\Http\Resources\ProductSummaryResource;
use App\Models\Banner;
use App\Models\HomepageSection;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class HomeController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $sections = HomepageSection::query()
            ->where('is_active', true)
            ->orderBy('position')
            ->orderBy('id')
            ->get();

        return HomepageSectionResource::collection($sections);
    }

    public function banner(): AnonymousResourceCollection
    {
        $banners = Banner::query()
            ->where('is_active', true)
            ->with('product')
            ->orderBy('position')
            ->orderBy('id')
            ->get();

        return BannerResource::collection($banners);
    }

    public function bestSellers(): AnonymousResourceCollection
    {
        $paidSales = OrderItem::query()
            ->select('order_items.product_id')
            ->selectRaw('COUNT(*) AS paid_sales_count')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->where('orders.status', 'paid')
            ->groupBy('order_items.product_id');

        $products = Product::query()
            ->where('products.is_active', true)
            ->withPurchasableLowestPrice()
            ->whereNotNull('purchasable_prices.lowest_price_cents')
            ->leftJoinSub($paidSales, 'paid_sales', 'paid_sales.product_id', '=', 'products.id')
            ->with('platform')
            ->orderByRaw('COALESCE(paid_sales.paid_sales_count, 0) DESC')
            ->orderByDesc('products.popularity')
            ->orderBy('products.id')
            ->limit(10)
            ->get();

        return ProductSummaryResource::collection($products);
    }

    public function deals(): AnonymousResourceCollection
    {
        $products = Product::query()
            ->where('products.is_active', true)
            ->where('products.list_price_cents', '>', 0)
            ->withPurchasableLowestPrice()
            ->whereNotNull('purchasable_prices.lowest_price_cents')
            ->whereColumn('purchasable_prices.lowest_price_cents', '<', 'products.list_price_cents')
            ->with('platform')
            ->orderByRaw('((products.list_price_cents - purchasable_prices.lowest_price_cents)::numeric / products.list_price_cents) DESC')
            ->orderByDesc('products.popularity')
            ->orderBy('products.id')
            ->limit(10)
            ->get();

        return ProductSummaryResource::collection($products);
    }
}
