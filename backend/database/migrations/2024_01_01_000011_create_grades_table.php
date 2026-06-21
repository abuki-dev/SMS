<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('grades', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('enrollment_id');
            $table->uuid('student_id');
            $table->uuid('course_id');
            $table->string('academic_year', 10);
            $table->string('semester', 10)->default('first');
            $table->decimal('continuous_assessment', 5, 2)->nullable();
            $table->decimal('exam_score', 5, 2)->nullable();
            $table->decimal('total_score', 5, 2)->nullable();
            $table->string('letter_grade', 3)->nullable();
            $table->decimal('grade_points', 3, 1)->nullable();
            $table->integer('credit_hours')->default(3);
            $table->boolean('is_published')->default(false);
            $table->boolean('is_incomplete')->default(false);
            $table->uuid('graded_by');
            $table->timestamp('graded_at')->nullable();
            $table->text('remarks')->nullable();
            $table->jsonb('score_breakdown')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->foreign('enrollment_id')->references('id')->on('enrollments')->onDelete('cascade');
            $table->foreign('student_id')->references('id')->on('students')->onDelete('cascade');
            $table->foreign('course_id')->references('id')->on('courses')->onDelete('cascade');
            $table->unique(['enrollment_id','academic_year','semester']);
            $table->index('student_id');
            $table->index('is_published');
        });
    }

    public function down(): void { Schema::dropIfExists('grades'); }
};
