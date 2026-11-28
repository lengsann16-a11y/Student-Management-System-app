<?php

namespace App\Policies;

use App\Models\Attendance;
use App\Models\User;

class AttendancePolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['teacher', 'student'], true);
    }

    public function view(User $user, Attendance $attendance): bool
    {
        return match ($user->role) {
            'teacher' => $attendance->course()->where('teacher_id', $user->id)->exists(),
            'student' => $attendance->student_id === $user->id,
            default => false,
        };
    }

    public function delete(User $user, Attendance $attendance): bool
    {
        return false;
    }
}
