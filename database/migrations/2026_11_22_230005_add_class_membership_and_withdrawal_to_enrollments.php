<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('enrollments', function (Blueprint $table) {
            $table->timestamp('withdrawn_at')->nullable();
            $table->index(['student_id', 'course_id', 'withdrawn_at'], 'enrollments_active_lookup_index');
        });

        Schema::table('enrollments', function (Blueprint $table) {
            $table->dropUnique('enrollments_student_id_course_id_unique');
        });

        Schema::create('school_class_students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_class_id')->constrained('school_classes')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['school_class_id', 'student_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_class_students');

        Schema::table('enrollments', function (Blueprint $table) {
            $table->unique(['student_id', 'course_id']);
        });

        Schema::table('enrollments', function (Blueprint $table) {
            $table->dropIndex('enrollments_active_lookup_index');
            $table->dropColumn('withdrawn_at');
        });
    }
};
