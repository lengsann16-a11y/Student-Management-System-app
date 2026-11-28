<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\CourseIndexRequest;
use App\Http\Requests\Api\StoreCourseRequest;
use App\Http\Requests\Api\UpdateCourseRequest;
use App\Http\Resources\Api\CourseResource;
use App\Models\Course;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CourseController extends Controller
{
    public function index(CourseIndexRequest $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Course::class);

        $actor = $request->user();
        $filters = $request->validated();
        $query = Course::query()->with('teacher')->withCount('students');

        if ($actor->role === 'teacher') {
            $query->where('teacher_id', $actor->id);
        } elseif ($actor->role === 'student') {
            $query->whereHas('students', fn ($students) => $students->whereKey($actor->id));
        }

        if (isset($filters['teacher_id'])) {
            $query->where('teacher_id', $filters['teacher_id']);
        }

        if (isset($filters['student_id'])) {
            $query->whereHas('students', fn ($students) => $students->whereKey($filters['student_id']));
        }

        if (isset($filters['search'])) {
            $search = $filters['search'];
            $query->where(fn ($courses) => $courses
                ->where('code', 'like', "%{$search}%")
                ->orWhere('title', 'like', "%{$search}%"));
        }

        $sortBy = $filters['sort_by'] ?? 'code';
        $sortDirection = $filters['sort_direction'] ?? 'asc';

        return CourseResource::collection(
            $query->orderBy($sortBy, $sortDirection)->paginate($filters['per_page'] ?? 15)
        );
    }

    public function store(StoreCourseRequest $request): CourseResource
    {
        $this->authorize('create', Course::class);
        $course = Course::query()->create($request->validated());

        return new CourseResource($course->load('teacher')->loadCount('students'));
    }

    public function show(Course $course): CourseResource
    {
        $this->authorize('view', $course);

        return new CourseResource($course->load('teacher')->loadCount('students'));
    }

    public function update(UpdateCourseRequest $request, Course $course): CourseResource
    {
        $this->authorize('update', $course);
        $course->update($request->validated());

        return new CourseResource($course->refresh()->load('teacher')->loadCount('students'));
    }

    public function destroy(Course $course): JsonResponse
    {
        $this->authorize('delete', $course);
        $course->delete();

        return response()->json(['message' => 'Course deleted successfully.']);
    }
}
