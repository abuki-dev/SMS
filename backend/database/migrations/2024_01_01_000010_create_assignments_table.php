<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assignments', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('course_id');
            $table->uuid('teacher_id');
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->string('type', 20)->default('assignment');
            $table->decimal('max_score', 6, 2)->default(100.00);
            $table->decimal('weight', 5, 2)->default(0.00);
            $table->timestamp('due_date')->nullable();
            $table->timestamp('available_from')->nullable();
            $table->boolean('allow_late_submission')->default(false);
            $table->integer('late_penalty_per_day')->default(0);
            $table->jsonb('attachments')->nullable();
            $table->jsonb('rubric')->nullable();
            $table->string('status', 20)->default('draft');
            $table->jsonb('metadata')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('course_id')->references('id')->on('courses')->onDelete('cascade');
            $table->foreign('teacher_id')->references('id')->on('teachers')->onDelete('cascade');
            $table->index('due_date');
            $table->index('status');

            DB::statement("ALTER TABLE assignments ADD CONSTRAINT assignments_type_check CHECK (type IN ('assignment','quiz','project','exam','lab','presentation'))");
            DB::statement("ALTER TABLE assignments ADD CONSTRAINT assignments_status_check CHECK (status IN ('draft','published','closed','archived'))");
        });

        Schema::create('submissions', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('assignment_id');
            $table->uuid('student_id');
            $table->text('content')->nullable();
            $table->jsonb('attachments')->nullable();
            $table->timestamp('submitted_at');
            $table->boolean('is_late')->default(false);
            $table->string('status', 20)->default('submitted');
            $table->decimal('score', 6, 2)->nullable();
            $table->text('feedback')->nullable();
            $table->uuid('graded_by')->nullable();
            $table->timestamp('graded_at')->nullable();
            $table->integer('attempt_number')->default(1);
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->foreign('assignment_id')->references('id')->on('assignments')->onDelete('cascade');
            $table->foreign('student_id')->references('id')->on('students')->onDelete('cascade');
            $table->unique(['assignment_id','student_id','attempt_number']);
            $table->index('status');

            DB::statement("ALTER TABLE submissions ADD CONSTRAINT submissions_status_check CHECK (status IN ('draft','submitted','graded','returned','resubmit_requested'))");
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('submissions');
        Schema::dropIfExists('assignments');
    }
};
