<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lessons', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('course_id');
            $table->uuid('teacher_id');
            $table->string('title', 255);
            $table->text('content')->nullable();
            $table->integer('order')->default(0);
            $table->string('lesson_type', 20)->default('lecture');
            $table->jsonb('attachments')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->integer('duration_minutes')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('course_id')->references('id')->on('courses')->onDelete('cascade');
            $table->foreign('teacher_id')->references('id')->on('teachers')->onDelete('cascade');
            $table->index(['course_id','order']);

            DB::statement("ALTER TABLE lessons ADD CONSTRAINT lessons_type_check CHECK (lesson_type IN ('lecture','lab','tutorial','seminar','workshop','video','reading'))");
        });
    }

    public function down(): void { Schema::dropIfExists('lessons'); }
};
