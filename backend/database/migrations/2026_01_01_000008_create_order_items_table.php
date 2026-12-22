<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->restrictOnDelete();
            $table->foreignId('offer_id')->constrained('offers')->restrictOnDelete();
            $table->foreignId('product_id')->constrained('products')->restrictOnDelete();
            $table->string('product_title', 255);
            $table->string('platform_name', 50);
            $table->string('seller_name', 150);
            $table->string('region', 50);
            $table->integer('price_cents');
            $table->foreignId('digital_key_id')->nullable()->unique()->constrained('digital_keys')->restrictOnDelete();
            $table->timestamps();

            $table->index('order_id');
            $table->index('product_id');
        });

        DB::statement('ALTER TABLE order_items ADD CONSTRAINT order_items_price_cents_check CHECK (price_cents >= 0)');
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};
