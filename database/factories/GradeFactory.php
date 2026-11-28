<?php

namespace Database\Factories;

use App\Models\Enrollment;
use App\Models\Grade;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Grade>
 */
class GradeFactory extends Factory
{
    protected $model = Grade::class;

    public function definition(): array
    {
        $score = fake()->randomFloat(2, 0, 100);

        return [
            'enrollment_id' => Enrollment::factory(),
            'assessment_name' => fake()->unique()->words(2, true),
            'score' => $score,
            'max_score' => 100,
            'letter_grade' => match (true) {
                $score >= 90 => 'A',
                $score >= 80 => 'B',
                $score >= 70 => 'C',
                $score >= 60 => 'D',
                default => 'F',
            },
        ];
    }
}
