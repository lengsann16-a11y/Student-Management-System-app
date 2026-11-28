<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->role === 'teacher';
    }

    public function view(User $user, User $student): bool
    {
        if ($user->is($student)) {
            return true;
        }

        return $user->role === 'teacher'
            && $student->role === 'student'
            && (
                $student->enrollments()
                    ->whereNull('withdrawn_at')
                    ->whereHas('course', fn ($query) => $query->where('teacher_id', $user->id))
                    ->exists()
                || $student->schoolClasses()->where('teacher_id', $user->id)->exists()
            );
    }

    public function updateAvatar(User $user, User $student): bool
    {
        return $user->is($student);
    }

    public function viewReportCard(User $user, User $student): bool
    {
        return $user->role === 'student' && $user->is($student);
    }

    public function create(User $user): bool
    {
        return false;
    }

    public function update(User $user, User $student): bool
    {
        return false;
    }

    public function delete(User $user, User $student): bool
    {
        return false;
    }
}
