<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('announcements', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('author_id');
            $table->uuid('course_id')->nullable();
            $table->string('title', 255);
            $table->text('body');
            $table->string('audience', 20)->default('all');
            $table->string('priority', 10)->default('normal');
            $table->timestamp('published_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->boolean('send_email')->default(false);
            $table->boolean('is_pinned')->default(false);
            $table->jsonb('attachments')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('author_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('course_id')->references('id')->on('courses')->onDelete('cascade');
            $table->index('audience');
            $table->index('published_at');

            DB::statement("ALTER TABLE announcements ADD CONSTRAINT announcements_audience_check CHECK (audience IN ('all','students','teachers','course','department'))");
            DB::statement("ALTER TABLE announcements ADD CONSTRAINT announcements_priority_check CHECK (priority IN ('low','normal','high','urgent'))");
        });
    }

    public function down(): void { Schema::dropIfExists('announcements'); }
};
