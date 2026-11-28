<?php

namespace Database\Factories;

use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SchoolClass>
 */
class SchoolClassFactory extends Factory
{
    protected $model = SchoolClass::class;

    public function definition(): array
    {
        $year = now()->year;

        return [
            'name' => 'Class '.fake()->unique()->bothify('??##'),
            'academic_year' => $year.'-'.($year + 1),
            'teacher_id' => User::factory()->teacher(),
        ];
    }
}
