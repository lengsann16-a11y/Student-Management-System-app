<?php

namespace App\Policies;

use App\Models\SchoolClass;
use App\Models\User;

class SchoolClassPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['teacher', 'student'], true);
    }

    public function view(User $user, SchoolClass $schoolClass): bool
    {
        return match ($user->role) {
            'teacher' => $schoolClass->teacher_id === $user->id,
            'student' => $schoolClass->students()->whereKey($user->id)->exists(),
            default => false,
        };
    }
}
