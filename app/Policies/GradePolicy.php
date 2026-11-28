<?php

namespace App\Policies;

use App\Models\Enrollment;
use App\Models\Grade;
use App\Models\User;

class GradePolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['teacher', 'student'], true);
    }

    public function view(User $user, Grade $grade): bool
    {
        return match ($user->role) {
            'teacher' => $grade->enrollment()
                ->whereHas('course', fn ($query) => $query->where('teacher_id', $user->id))
                ->exists(),
            'student' => $grade->enrollment()->where('student_id', $user->id)->exists(),
            default => false,
        };
    }

    public function create(User $user, Enrollment $enrollment): bool
    {
        return $user->role === 'teacher'
            && $enrollment->course()->where('teacher_id', $user->id)->exists()
            && $enrollment->student()->where('role', 'student')->exists()
            && $enrollment->withdrawn_at === null;
    }

    public function update(User $user, Grade $grade): bool
    {
        return $user->role === 'teacher'
            && $grade->enrollment()
                ->whereHas('course', fn ($query) => $query->where('teacher_id', $user->id))
                ->exists();
    }

    public function delete(User $user, Grade $grade): bool
    {
        return false;
    }
}
