<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->uuid('user_id')->unique();
            $table->uuid('department_id')->nullable();
            $table->string('student_id', 50)->unique();
            $table->integer('level')->default(100);
            $table->string('semester', 10)->default('first');
            $table->string('academic_year', 10)->nullable();
            $table->string('admission_type', 20)->default('regular');
            $table->date('admission_date')->nullable();
            $table->date('graduation_date')->nullable();
            $table->string('status', 20)->default('active');
            $table->string('guardian_name', 200)->nullable();
            $table->string('guardian_phone', 20)->nullable();
            $table->string('guardian_email', 255)->nullable();
            $table->string('guardian_relationship', 50)->nullable();
            $table->decimal('cgpa', 4, 2)->default(0.00);
            $table->integer('total_credits_earned')->default(0);
            $table->jsonb('metadata')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('department_id')->references('id')->on('departments')->onDelete('set null');
            $table->index('student_id');
            $table->index('status');
            $table->index('level');
            $table->index('academic_year');

            DB::statement("ALTER TABLE students ADD CONSTRAINT students_status_check CHECK (status IN ('active','suspended','graduated','withdrawn','deferred'))");
            DB::statement("ALTER TABLE students ADD CONSTRAINT students_semester_check CHECK (semester IN ('first','second'))");
            DB::statement("ALTER TABLE students ADD CONSTRAINT students_admission_check CHECK (admission_type IN ('regular','transfer','direct_entry'))");
        });
    }

    public function down(): void { Schema::dropIfExists('students'); }
};
