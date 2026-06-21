<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendance_sessions', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('course_id');
            $table->uuid('teacher_id');
            $table->uuid('timetable_id')->nullable();
            $table->date('session_date');
            $table->time('start_time');
            $table->time('end_time')->nullable();
            $table->string('topic', 255)->nullable();
            $table->string('venue', 150)->nullable();
            $table->string('status', 20)->default('completed');
            $table->text('notes')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->foreign('course_id')->references('id')->on('courses')->onDelete('cascade');
            $table->foreign('teacher_id')->references('id')->on('teachers')->onDelete('cascade');
            $table->index(['course_id','session_date']);

            DB::statement("ALTER TABLE attendance_sessions ADD CONSTRAINT att_session_status_check CHECK (status IN ('scheduled','in_progress','completed','cancelled'))");
        });

        Schema::create('attendance', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('session_id');
            $table->uuid('student_id');
            $table->uuid('enrollment_id');
            $table->string('status', 20)->default('absent');
            $table->text('remarks')->nullable();
            $table->timestamp('marked_at')->nullable();
            $table->uuid('marked_by');
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->foreign('session_id')->references('id')->on('attendance_sessions')->onDelete('cascade');
            $table->foreign('student_id')->references('id')->on('students')->onDelete('cascade');
            $table->foreign('enrollment_id')->references('id')->on('enrollments')->onDelete('cascade');
            $table->unique(['session_id','student_id']);
            $table->index('student_id');

            DB::statement("ALTER TABLE attendance ADD CONSTRAINT attendance_status_check CHECK (status IN ('present','absent','late','excused'))");
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance');
        Schema::dropIfExists('attendance_sessions');
    }
};
