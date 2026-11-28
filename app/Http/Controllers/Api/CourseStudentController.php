<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\CourseStudentIndexRequest;
use App\Http\Requests\Api\EnrollStudentRequest;
use App\Http\Resources\Api\CourseStudentResource;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class CourseStudentController extends Controller
{
    public function index(CourseStudentIndexRequest $request, Course $course): AnonymousResourceCollection
    {
        $this->authorize('manageEnrollment', $course);

        $filters = $request->validated();
        $query = User::query()
            ->where('role', 'student')
            ->with(['courses' => fn ($courses) => $courses->whereKey($course->id)]);

        if (($filters['status'] ?? 'all') === 'enrolled') {
            $query->whereHas('courses', fn ($courses) => $courses->whereKey($course->id));
        } elseif (($filters['status'] ?? 'all') === 'available') {
            $query->whereDoesntHave('courses', fn ($courses) => $courses->whereKey($course->id));
        }

        if (isset($filters['search'])) {
            $search = $filters['search'];
            $query->where(fn ($students) => $students
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%"));
        }

        return CourseStudentResource::collection(
            $query->orderBy('name')->paginate($filters['per_page'] ?? 10)
        );
    }

    public function store(EnrollStudentRequest $request, Course $course): JsonResponse
    {
        $this->authorize('manageEnrollment', $course);
        $studentId = $request->validated('student_id');

        DB::transaction(function () use ($course, $studentId) {
            Course::query()->whereKey($course->id)->lockForUpdate()->firstOrFail();
            $activeEnrollment = Enrollment::query()
                ->where('course_id', $course->id)
                ->where('student_id', $studentId)
                ->whereNull('withdrawn_at')
                ->lockForUpdate()
                ->first();

            if ($activeEnrollment) {
                abort(409, 'The student is already enrolled in this course.');
            }

            Enrollment::query()->create([
                'course_id' => $course->id,
                'student_id' => $studentId,
                'enrolled_at' => now()->toDateString(),
            ]);
        });

        $student = User::query()
            ->with(['courses' => fn ($courses) => $courses->whereKey($course->id)])
            ->findOrFail($studentId);

        return response()->json(new CourseStudentResource($student), 201);
    }

    public function destroy(Course $course, User $student): JsonResponse
    {
        abort_unless($student->role === 'student', 404);
        $this->authorize('manageEnrollment', $course);

        $enrollment = Enrollment::query()
            ->where('course_id', $course->id)
            ->where('student_id', $student->id)
            ->whereNull('withdrawn_at')
            ->firstOrFail();

        $enrollment->update(['withdrawn_at' => now()]);

        return response()->json(['message' => 'Student withdrawn from the course.']);
    }
}
