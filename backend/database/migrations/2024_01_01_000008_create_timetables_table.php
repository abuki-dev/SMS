<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('timetables', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('course_id');
            $table->uuid('teacher_id');
            $table->string('day_of_week', 10);
            $table->time('start_time');
            $table->time('end_time')->nullable();
            $table->string('venue', 150)->nullable();
            $table->string('academic_year', 10);
            $table->string('semester', 10)->default('first');
            $table->boolean('is_active')->default(true);
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->foreign('course_id')->references('id')->on('courses')->onDelete('cascade');
            $table->foreign('teacher_id')->references('id')->on('teachers')->onDelete('cascade');
            $table->index(['course_id','day_of_week']);

            DB::statement("ALTER TABLE timetables ADD CONSTRAINT timetables_day_check CHECK (day_of_week IN ('monday','tuesday','wednesday','thursday','friday','saturday','sunday'))");
        });
    }

    public function down(): void { Schema::dropIfExists('timetables'); }
};
