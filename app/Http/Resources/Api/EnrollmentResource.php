<?php

namespace App\Http\Resources\Api;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EnrollmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'student_id' => $this->student_id,
            'course_id' => $this->course_id,
            'enrolled_at' => $this->enrolled_at?->toDateString(),
            'course' => new CourseResource($this->whenLoaded('course')),
            'grades' => GradeResource::collection($this->whenLoaded('grades')),
        ];
    }
}
