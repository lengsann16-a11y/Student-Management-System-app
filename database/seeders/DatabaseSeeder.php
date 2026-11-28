<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Grade;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'System Administrator',
            'email' => 'admin@example.com',
            'password' => 'password',
            'role' => 'admin',
        ]);

        $teachers = collect(range(1, 3))->map(fn (int $number) => User::factory()->teacher()->create([
            'name' => 'Teacher '.$number,
            'email' => "teacher{$number}@example.com",
            'password' => 'password',
        ]));
        $students = collect(range(1, 20))->map(fn (int $number) => User::factory()->student()->create([
            'name' => 'Student '.str_pad((string) $number, 2, '0', STR_PAD_LEFT),
            'email' => "student{$number}@example.com",
            'password' => 'password',
        ]));
        $courses = collect();
        $schoolClasses = collect();

        foreach ($teachers as $teacherIndex => $teacher) {
            $schoolClasses->push(SchoolClass::factory()->create([
                'name' => 'Class '.chr(65 + $teacherIndex),
                'academic_year' => now()->year.'-'.(now()->year + 1),
                'teacher_id' => $teacher->id,
            ]));

            foreach (['Mathematics', 'Science'] as $courseIndex => $title) {
                $courses->push(Course::factory()->create([
                    'code' => sprintf('T%02d-C%02d', $teacherIndex + 1, $courseIndex + 1),
                    'title' => $title,
                    'teacher_id' => $teacher->id,
                ]));
            }
        }

        foreach ($students as $student) {
            $schoolClasses->random()->students()->attach($student->id);

            foreach ($courses->random(3) as $course) {
                $enrollment = Enrollment::factory()->create([
                    'student_id' => $student->id,
                    'course_id' => $course->id,
                ]);

                Attendance::factory()->create([
                    'student_id' => $student->id,
                    'course_id' => $course->id,
                    'date' => now()->subDays(fake()->numberBetween(1, 14))->toDateString(),
                ]);

                foreach (['Midterm', 'Final'] as $assessmentName) {
                    $score = fake()->randomFloat(2, 55, 100);

                    Grade::factory()->create([
                        'enrollment_id' => $enrollment->id,
                        'assessment_name' => $assessmentName,
                        'score' => $score,
                        'max_score' => 100,
                        'letter_grade' => match (true) {
                            $score >= 90 => 'A',
                            $score >= 80 => 'B',
                            $score >= 70 => 'C',
                            $score >= 60 => 'D',
                            default => 'F',
                        },
                    ]);
                }
            }
        }
    }
}
