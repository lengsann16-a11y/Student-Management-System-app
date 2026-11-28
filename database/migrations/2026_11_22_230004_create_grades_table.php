<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('grades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enrollment_id')->constrained()->cascadeOnDelete();
            $table->string('assessment_name');
            $table->decimal('score', 6, 2);
            $table->decimal('max_score', 6, 2);
            $table->string('letter_grade', 2)->nullable();
            $table->timestamps();
            $table->unique(['enrollment_id', 'assessment_name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('grades');
    }
};
