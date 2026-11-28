<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\AttendanceIndexRequest;
use App\Http\Requests\Api\BulkAttendanceRequest;
use App\Http\Resources\Api\AttendanceResource;
use App\Models\Attendance;
use App\Models\Course;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class AttendanceController extends Controller
{
    public function index(AttendanceIndexRequest $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Attendance::class);

        $actor = $request->user();
        $filters = $request->validated();
        $query = Attendance::query()->with(['student', 'course.teacher']);

        if ($actor->role === 'teacher') {
            $query->whereHas('course', fn ($courses) => $courses->where('teacher_id', $actor->id));
        } elseif ($actor->role === 'student') {
            $query->where('student_id', $actor->id);
        }

        foreach (['course_id', 'student_id', 'date'] as $filter) {
            if (isset($filters[$filter])) {
                $query->where($filter, $filters[$filter]);
            }
        }

        return AttendanceResource::collection(
            $query->orderByDesc('date')->paginate($filters['per_page'] ?? 15)
        );
    }

    public function storeBulk(BulkAttendanceRequest $request, Course $course): AnonymousResourceCollection
    {
        $this->authorize('takeAttendance', $course);

        $validated = $request->validated();
        $recordIds = DB::transaction(function () use ($validated, $course) {
            $ids = [];

            foreach ($validated['attendances'] as $entry) {
                $attendance = Attendance::query()->updateOrCreate([
                    'course_id' => $course->id,
                    'student_id' => $entry['student_id'],
                    'date' => $validated['date'],
                ], ['status' => $entry['status']]);
                $ids[] = $attendance->id;
            }

            return $ids;
        });

        $records = Attendance::query()
            ->with(['student', 'course.teacher'])
            ->whereIn('id', $recordIds)
            ->get();

        return AttendanceResource::collection($records);
    }
}
