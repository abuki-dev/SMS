<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('enrollments', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('student_id');
            $table->uuid('course_id');
            $table->string('academic_year', 10);
            $table->string('semester', 10)->default('first');
            $table->string('status', 20)->default('enrolled');
            $table->date('enrolled_at');
            $table->date('dropped_at')->nullable();
            $table->string('drop_reason', 255)->nullable();
            $table->uuid('enrolled_by')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->foreign('student_id')->references('id')->on('students')->onDelete('cascade');
            $table->foreign('course_id')->references('id')->on('courses')->onDelete('cascade');
            $table->foreign('enrolled_by')->references('id')->on('users')->onDelete('set null');
            $table->unique(['student_id','course_id','academic_year','semester']);
            $table->index('student_id');
            $table->index('course_id');
            $table->index('status');

            DB::statement("ALTER TABLE enrollments ADD CONSTRAINT enrollments_status_check CHECK (status IN ('enrolled','completed','dropped','failed','withdrawn'))");
        });
    }

    public function down(): void { Schema::dropIfExists('enrollments'); }
};
