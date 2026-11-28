<?php

namespace App\Http\Resources\Api;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'avatar_url' => $this->avatar_path
                ? Storage::disk('public')->url($this->avatar_path)
                : null,
            'courses' => CourseResource::collection($this->whenLoaded('courses')),
            'taught_courses' => CourseResource::collection($this->whenLoaded('taughtCourses')),
            'school_classes' => SchoolClassResource::collection($this->whenLoaded('schoolClasses')),
            'courses_count' => $this->whenCounted('courses'),
            'attendances_count' => $this->whenCounted('attendances'),
            'created_at' => $this->created_at,
        ];
    }
}
