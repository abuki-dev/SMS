<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('department_id')->nullable();
            $table->string('title', 200);
            $table->string('code', 30)->unique();
            $table->text('description')->nullable();
            $table->integer('credit_hours')->default(3);
            $table->integer('level')->default(100);
            $table->string('semester', 10)->default('first');
            $table->string('academic_year', 10)->nullable();
            $table->string('status', 20)->default('active');
            $table->string('course_type', 20)->default('compulsory');
            $table->integer('max_enrollment')->nullable();
            $table->jsonb('syllabus')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('department_id')->references('id')->on('departments')->onDelete('set null');
            $table->index('code');
            $table->index('department_id');
            $table->index('status');
            $table->index('academic_year');

            DB::statement("ALTER TABLE courses ADD CONSTRAINT courses_status_check CHECK (status IN ('active','inactive','archived'))");
            DB::statement("ALTER TABLE courses ADD CONSTRAINT courses_semester_check CHECK (semester IN ('first','second','both'))");
            DB::statement("ALTER TABLE courses ADD CONSTRAINT courses_type_check CHECK (course_type IN ('compulsory','elective','general'))");
        });

        Schema::create('course_teacher', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('course_id');
            $table->uuid('teacher_id');
            $table->string('role', 20)->default('primary');
            $table->string('academic_year', 10)->nullable();
            $table->string('semester', 10)->nullable();
            $table->timestamps();

            $table->foreign('course_id')->references('id')->on('courses')->onDelete('cascade');
            $table->foreign('teacher_id')->references('id')->on('teachers')->onDelete('cascade');
            $table->unique(['course_id','teacher_id','academic_year','semester']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('course_teacher');
        Schema::dropIfExists('courses');
    }
};
