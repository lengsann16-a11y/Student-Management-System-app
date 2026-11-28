<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\AvatarUploadRequest;
use App\Http\Requests\Api\StoreStudentRequest;
use App\Http\Requests\Api\StudentIndexRequest;
use App\Http\Requests\Api\UpdateStudentRequest;
use App\Http\Resources\Api\EnrollmentResource;
use App\Http\Resources\Api\UserResource;
use App\Models\User;
use App\Services\GradeScale;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;

class StudentController extends Controller
{
    public function index(StudentIndexRequest $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', User::class);

        $actor = $request->user();
        $filters = $request->validated();
        $query = User::query()
            ->where('role', 'student');

        if ($actor->role === 'teacher') {
            $query->where(fn ($students) => $students
                ->whereHas('courses', fn ($courses) => $courses->where('teacher_id', $actor->id))
                ->orWhereHas('schoolClasses', fn ($classes) => $classes->where('teacher_id', $actor->id)));
            $query->with([
                'courses' => fn ($courses) => $courses->where('teacher_id', $actor->id)->with('teacher'),
                'schoolClasses' => fn ($classes) => $classes->where('teacher_id', $actor->id)->with('teacher'),
            ])->withCount([
                'courses' => fn ($courses) => $courses->where('teacher_id', $actor->id),
                'attendances' => fn ($attendances) => $attendances->whereHas(
                    'course',
                    fn ($courses) => $courses->where('teacher_id', $actor->id)
                ),
            ]);
        } else {
            $query->with(['courses.teacher', 'schoolClasses.teacher'])->withCount(['courses', 'attendances']);
        }

        if (isset($filters['course_id'])) {
            $query->whereHas('courses', fn ($courses) => $courses->whereKey($filters['course_id']));
        }
        if (isset($filters['school_class_id'])) {
            $query->whereHas('schoolClasses', fn ($classes) => $classes->whereKey($filters['school_class_id']));
        }

        if (isset($filters['search'])) {
            $search = $filters['search'];
            $query->where(fn ($users) => $users
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%"));
        }

        return UserResource::collection($query
            ->orderBy($filters['sort_by'] ?? 'name', $filters['sort_direction'] ?? 'asc')
            ->paginate($filters['per_page'] ?? 15));
    }

    public function store(StoreStudentRequest $request): UserResource
    {
        $this->authorize('create', User::class);

        $attributes = $request->safe()->only(['name', 'email', 'password', 'school_class_ids']);
        $schoolClassIds = $attributes['school_class_ids'] ?? [];
        unset($attributes['school_class_ids']);

        $student = User::query()->create([
            ...$attributes,
            'role' => 'student',
        ]);
        $student->schoolClasses()->sync($schoolClassIds);

        return new UserResource($student->load(['schoolClasses.teacher']));
    }

    public function show(User $student, Request $request): UserResource
    {
        abort_unless($student->role === 'student', 404);
        $this->authorize('view', $student);

        $actor = $request->user();

        if ($actor->role === 'teacher') {
            $teacherId = $actor->id;
            $student->load([
                'courses' => fn ($courses) => $courses->where('teacher_id', $teacherId)->with('teacher'),
                'schoolClasses' => fn ($classes) => $classes->where('teacher_id', $teacherId)->with('teacher'),
            ])->loadCount([
                'courses' => fn ($courses) => $courses->where('teacher_id', $teacherId),
                'attendances' => fn ($attendances) => $attendances->whereHas(
                    'course',
                    fn ($courses) => $courses->where('teacher_id', $teacherId)
                ),
            ]);
        } else {
            $student->load(['courses.teacher', 'schoolClasses.teacher'])->loadCount(['courses', 'attendances']);
        }

        return new UserResource($student);
    }

    public function update(UpdateStudentRequest $request, User $student): UserResource
    {
        abort_unless($student->role === 'student', 404);
        $this->authorize('update', $student);
        $attributes = $request->safe()->only(['name', 'email', 'password', 'school_class_ids']);
        if (array_key_exists('school_class_ids', $attributes)) {
            $student->schoolClasses()->sync($attributes['school_class_ids']);
            unset($attributes['school_class_ids']);
        }
        $student->update($attributes);

        return new UserResource($student->refresh()->load(['schoolClasses.teacher']));
    }

    public function destroy(User $student): JsonResponse
    {
        abort_unless($student->role === 'student', 404);
        $this->authorize('delete', $student);
        $student->delete();

        return response()->json(['message' => 'Student deleted successfully.']);
    }

    public function schedule(User $student, Request $request): AnonymousResourceCollection
    {
        abort_unless($student->role === 'student', 404);
        $this->authorize('view', $student);

        $enrollments = $student->enrollments()
            ->whereNull('withdrawn_at')
            ->with(['course.teacher']);

        if ($request->user()->role === 'teacher') {
            $enrollments->whereHas('course', fn ($courses) => $courses->where('teacher_id', $request->user()->id));
        }

        return EnrollmentResource::collection($enrollments->orderBy('enrolled_at', 'desc')->get());
    }

    public function updateOwnAvatar(AvatarUploadRequest $request): UserResource
    {
        $student = $request->user();
        $this->authorize('updateAvatar', $student);

        return $this->saveAvatar($student, $request);
    }

    public function updateAvatar(AvatarUploadRequest $request, User $student): UserResource
    {
        abort_unless($student->role === 'student', 404);
        $this->authorize('updateAvatar', $student);

        return $this->saveAvatar($student, $request);
    }

    public function reportCard(User $student)
    {
        abort_unless($student->role === 'student', 404);
        $this->authorize('viewReportCard', $student);

        $student->load([
            'enrollments.course.teacher',
            'enrollments.grades',
            'attendances.course',
        ]);

        $courses = $student->enrollments->map(function ($enrollment) {
            $grades = $enrollment->grades->map(function ($grade) {
                $percentage = GradeScale::percentage($grade->score, $grade->max_score);

                return [
                    'assessment_name' => $grade->assessment_name,
                    'score' => (float) $grade->score,
                    'max_score' => (float) $grade->max_score,
                    'percentage' => $percentage,
                    'letter_grade' => $grade->letter_grade ?? GradeScale::letterGrade($percentage),
                    'gpa_points' => GradeScale::gradePoints($percentage),
                ];
            });
            $averagePercentage = $grades->isNotEmpty() ? round($grades->avg('percentage'), 2) : null;
            $courseGpa = $averagePercentage === null ? null : GradeScale::gradePoints($averagePercentage);

            return [
                'course' => $enrollment->course,
                'enrolled_at' => $enrollment->enrolled_at,
                'grades' => $grades,
                'average_percentage' => $averagePercentage,
                'letter_grade' => $averagePercentage === null ? null : GradeScale::letterGrade($averagePercentage),
                'gpa_points' => $courseGpa,
            ];
        });

        $gradedCourses = $courses->filter(fn (array $course) => $course['gpa_points'] !== null);
        $creditHours = $gradedCourses->sum(fn (array $course) => $course['course']->credits);
        $gpa = $creditHours > 0
            ? round($gradedCourses->sum(fn (array $course) => $course['gpa_points'] * $course['course']->credits) / $creditHours, 2)
            : null;

        $attendances = $student->attendances->map(fn ($attendance) => [
            'course' => $attendance->course,
            'date' => $attendance->date,
            'status' => $attendance->status,
        ]);

        return Pdf::loadView('reports.report-card', [
            'student' => $student,
            'courses' => $courses,
            'attendances' => $attendances,
            'gpa' => $gpa,
        ])->setPaper('a4')->download('report-card-'.$student->id.'.pdf');
    }

    private function saveAvatar(User $student, AvatarUploadRequest $request): UserResource
    {
        $oldPath = $student->avatar_path;
        $path = $request->file('avatar')->store('avatars', 'public');

        if ($path === false) {
            abort(500, 'Avatar upload failed.');
        }

        $student->update(['avatar_path' => $path]);

        if ($oldPath) {
            Storage::disk('public')->delete($oldPath);
        }

        return new UserResource($student->refresh());
    }
}
