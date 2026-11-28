<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Course>
 */
class CourseFactory extends Factory
{
    protected $model = Course::class;

    public function definition(): array
    {
        return [
            'code' => strtoupper(fake()->unique()->bothify('??###')),
            'title' => fake()->words(2, true),
            'credits' => fake()->numberBetween(1, 6),
            'teacher_id' => User::factory()->teacher(),
        ];
    }
}
