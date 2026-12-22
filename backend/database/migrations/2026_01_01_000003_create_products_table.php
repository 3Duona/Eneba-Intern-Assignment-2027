<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('platform_id')->constrained('platforms')->restrictOnDelete();
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->string('title', 255);
            $table->string('slug', 280)->unique();
            $table->text('description');
            $table->text('image_url')->nullable();
            $table->integer('list_price_cents');
            $table->integer('popularity')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('platform_id');
            $table->index('category_id');
            $table->index('is_active');
        });

        DB::statement('ALTER TABLE products ADD CONSTRAINT products_list_price_cents_check CHECK (list_price_cents >= 0)');
        DB::statement('CREATE INDEX products_title_trgm_idx ON products USING gin (title gin_trgm_ops)');
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
