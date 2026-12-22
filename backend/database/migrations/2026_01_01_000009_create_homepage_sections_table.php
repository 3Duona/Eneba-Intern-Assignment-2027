<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('homepage_sections', function (Blueprint $table) {
            $table->id();
            $table->string('key', 40)->unique();
            $table->string('type', 40);
            $table->string('title', 150);
            $table->integer('position');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        DB::statement("ALTER TABLE homepage_sections ADD CONSTRAINT homepage_sections_type_check CHECK (type IN ('banner', 'product_carousel'))");
    }

    public function down(): void
    {
        Schema::dropIfExists('homepage_sections');
    }
};
