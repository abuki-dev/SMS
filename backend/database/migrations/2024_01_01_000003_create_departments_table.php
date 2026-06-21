<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('name', 150)->unique();
            $table->string('code', 20)->unique();
            $table->text('description')->nullable();
            $table->uuid('head_of_department_id')->nullable();
            $table->boolean('is_active')->default(true);
            $table->jsonb('metadata')->nullable();
            $table->softDeletes();
            $table->timestamps();
            $table->index('code');
            $table->index('is_active');
        });
    }

    public function down(): void { Schema::dropIfExists('departments'); }
};
