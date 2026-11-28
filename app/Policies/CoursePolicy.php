<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;

class CoursePolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['teacher', 'student'], true);
    }

    public function view(User $user, Course $course): bool
    {
        return match ($user->role) {
            'teacher' => $course->teacher_id === $user->id,
            'student' => $course->students()->whereKey($user->id)->exists(),
            default => false,
        };
    }

    public function takeAttendance(User $user, Course $course): bool
    {
        return $user->role === 'teacher' && $course->teacher_id === $user->id;
    }

    public function manageEnrollment(User $user, Course $course): bool
    {
        return $user->role === 'teacher' && $course->teacher_id === $user->id;
    }

    public function create(User $user): bool
    {
        return false;
    }

    public function update(User $user, Course $course): bool
    {
        return false;
    }

    public function delete(User $user, Course $course): bool
    {
        return false;
    }
}
