<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Course;
use App\Models\Grade;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $this->authorize('view-dashboard');

        $actor = $request->user();
        $courseQuery = Course::query();
        $attendanceQuery = Attendance::query();
        $gradeQuery = Grade::query();

        if ($actor->role === 'teacher') {
            $courseQuery->where('teacher_id', $actor->id);
            $attendanceQuery->whereHas('course', fn ($courses) => $courses->where('teacher_id', $actor->id));
            $gradeQuery->whereHas('enrollment.course', fn ($courses) => $courses->where('teacher_id', $actor->id));
            $studentsCount = User::query()
                ->where('role', 'student')
                ->whereHas('courses', fn ($courses) => $courses->where('teacher_id', $actor->id))
                ->count();
        } elseif ($actor->role === 'student') {
            $courseQuery->whereHas('students', fn ($students) => $students->whereKey($actor->id));
            $attendanceQuery->where('student_id', $actor->id);
            $gradeQuery->whereHas('enrollment', fn ($enrollments) => $enrollments->where('student_id', $actor->id));
            $studentsCount = 1;
        } else {
            $studentsCount = User::query()->where('role', 'student')->count();
        }

        $attendanceTotal = (clone $attendanceQuery)->whereIn('status', ['present', 'absent', 'late'])->count();
        $attendedCount = (clone $attendanceQuery)->whereIn('status', ['present', 'late'])->count();
        $gradeCount = (clone $gradeQuery)->count();
        $passCount = (clone $gradeQuery)->whereRaw('score >= max_score * 0.6')->count();

        return response()->json([
            'data' => [
                'total_students' => $studentsCount,
                'active_courses' => $courseQuery->count(),
                'attendance_rate' => $attendanceTotal > 0
                    ? round(($attendedCount / $attendanceTotal) * 100, 2)
                    : 0.0,
                'pass_count' => $passCount,
                'fail_count' => $gradeCount - $passCount,
            ],
            'meta' => [
                'active_course_note' => 'All courses are treated as active until an active-status field is added.',
                'attendance_rate_note' => 'Present and late count as attended; excused records are excluded.',
                'pass_fail_note' => 'Counts individual grade assessments at the 60% passing threshold.',
            ],
        ]);
    }
}
