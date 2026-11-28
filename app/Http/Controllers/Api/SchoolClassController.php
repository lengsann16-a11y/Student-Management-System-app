<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\SchoolClassResource;
use App\Models\SchoolClass;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SchoolClassController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', SchoolClass::class);

        $actor = $request->user();
        $query = SchoolClass::query()->with('teacher')->withCount('students');

        if ($actor->role === 'teacher') {
            $query->where('teacher_id', $actor->id);
        } elseif ($actor->role === 'student') {
            $query->whereHas('students', fn ($students) => $students->whereKey($actor->id));
        }

        return SchoolClassResource::collection($query->orderBy('academic_year', 'desc')->orderBy('name')->get());
    }
}
