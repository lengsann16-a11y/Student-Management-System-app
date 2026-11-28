<?php

namespace App\Http\Resources\Api;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class CourseStudentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $enrollment = $this->courses->first()?->pivot;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'avatar_url' => $this->avatar_path
                ? Storage::disk('public')->url($this->avatar_path)
                : null,
            'enrollment_id' => $enrollment?->id,
            'is_enrolled' => $enrollment !== null,
            'enrolled_at' => $enrollment?->enrolled_at?->toDateString(),
        ];
    }
}
