<?php

namespace App\Http\Resources\Api;

use App\Services\GradeScale;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GradeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $percentage = GradeScale::percentage($this->score, $this->max_score);

        return [
            'id' => $this->id,
            'enrollment_id' => $this->enrollment_id,
            'assessment_name' => $this->assessment_name,
            'score' => (float) $this->score,
            'max_score' => (float) $this->max_score,
            'percentage' => $percentage,
            'letter_grade' => $this->letter_grade ?? GradeScale::letterGrade($percentage),
            'gpa_points' => GradeScale::gradePoints($percentage),
            'enrollment' => new EnrollmentResource($this->whenLoaded('enrollment')),
        ];
    }
}
