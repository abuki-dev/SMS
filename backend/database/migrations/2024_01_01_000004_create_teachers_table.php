<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('teachers', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('user_id')->unique();
            $table->uuid('department_id')->nullable();
            $table->string('employee_id', 50)->unique();
            $table->string('designation', 100)->nullable();
            $table->string('qualification', 255)->nullable();
            $table->string('specialization', 255)->nullable();
            $table->date('joining_date')->nullable();
            $table->date('leaving_date')->nullable();
            $table->string('employment_type', 20)->default('full_time');
            $table->boolean('is_active')->default(true);
            $table->jsonb('metadata')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('department_id')->references('id')->on('departments')->onDelete('set null');
            $table->index('user_id');
            $table->index('department_id');
            $table->index('employee_id');

            DB::statement("ALTER TABLE teachers ADD CONSTRAINT teachers_employment_type_check CHECK (employment_type IN ('full_time','part_time','contract','visiting'))");
        });

        Schema::table('departments', function (Blueprint $table) {
            $table->foreign('head_of_department_id')->references('id')->on('teachers')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('departments', function (Blueprint $table) {
            $table->dropForeign(['head_of_department_id']);
        });
        Schema::dropIfExists('teachers');
    }
};
