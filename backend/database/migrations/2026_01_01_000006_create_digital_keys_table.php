<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('digital_keys', function (Blueprint $table) {
            $table->id();
            $table->foreignId('offer_id')->constrained('offers')->restrictOnDelete();
            $table->text('key_value');
            $table->char('key_hash', 64)->unique();
            $table->string('status', 20)->default('available');
            $table->timestamps();

            $table->index(['offer_id', 'status']);
        });

        DB::statement("ALTER TABLE digital_keys ADD CONSTRAINT digital_keys_status_check CHECK (status IN ('available', 'sold'))");
    }

    public function down(): void
    {
        Schema::dropIfExists('digital_keys');
    }
};
