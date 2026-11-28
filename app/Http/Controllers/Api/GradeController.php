<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\GradeIndexRequest;
use App\Http\Requests\Api\StoreGradeRequest;
use App\Http\Requests\Api\UpdateGradeRequest;
use App\Http\Resources\Api\GradeResource;
use App\Models\Enrollment;
use App\Models\Grade;
use App\Services\GradeScale;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class GradeController extends Controller
{
    public function index(GradeIndexRequest $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Grade::class);

        $actor = $request->user();
        $filters = $request->validated();
        $query = Grade::query()->with([
            'enrollment.student',
            'enrollment.course.teacher',
        ]);

        if ($actor->role === 'teacher') {
            $query->whereHas('enrollment.course', fn ($courses) => $courses->where('teacher_id', $actor->id));
        } elseif ($actor->role === 'student') {
            $query->whereHas('enrollment', fn ($enrollments) => $enrollments->where('student_id', $actor->id));
        }

        if (isset($filters['enrollment_id'])) {
            $query->where('enrollment_id', $filters['enrollment_id']);
        }
        if (isset($filters['student_id'])) {
            $query->whereHas('enrollment', fn ($enrollments) => $enrollments->where('student_id', $filters['student_id']));
        }
        if (isset($filters['course_id'])) {
            $query->whereHas('enrollment', fn ($enrollments) => $enrollments->where('course_id', $filters['course_id']));
        }

        return GradeResource::collection($query->orderBy('assessment_name')->paginate($filters['per_page'] ?? 15));
    }

    public function store(StoreGradeRequest $request): GradeResource
    {
        $enrollment = Enrollment::query()
            ->with(['student', 'course.teacher'])
            ->findOrFail($request->validated('enrollment_id'));
        $this->authorize('create', [Grade::class, $enrollment]);

        $validated = $request->validated();
        $percentage = GradeScale::percentage($validated['score'], $validated['max_score']);
        $grade = Grade::query()->create([
            ...$validated,
            'letter_grade' => GradeScale::letterGrade($percentage),
        ]);

        return new GradeResource($grade->load(['enrollment.student', 'enrollment.course.teacher']));
    }

    public function show(Grade $grade): GradeResource
    {
        $this->authorize('view', $grade);

        return new GradeResource($grade->load(['enrollment.student', 'enrollment.course.teacher']));
    }

    public function update(UpdateGradeRequest $request, Grade $grade): GradeResource
    {
        $this->authorize('update', $grade);
        $validated = $request->validated();
        $score = $validated['score'] ?? $grade->score;
        $maxScore = $validated['max_score'] ?? $grade->max_score;
        $percentage = GradeScale::percentage($score, $maxScore);

        $grade->update([
            ...$validated,
            'letter_grade' => GradeScale::letterGrade($percentage),
        ]);

        return new GradeResource($grade->refresh()->load(['enrollment.student', 'enrollment.course.teacher']));
    }

    public function destroy(Grade $grade): JsonResponse
    {
        $this->authorize('delete', $grade);
        $grade->delete();

        return response()->json(['message' => 'Grade deleted successfully.']);
    }
}
