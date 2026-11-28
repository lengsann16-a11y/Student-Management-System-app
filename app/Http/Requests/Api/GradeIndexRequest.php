<?php

namespace App\Http\Requests\Api;

use App\Models\Grade;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GradeIndexRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', Grade::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'enrollment_id' => ['sometimes', 'integer', Rule::exists('enrollments', 'id')],
            'student_id' => ['sometimes', 'integer', Rule::exists('users', 'id')->where('role', 'student')],
            'course_id' => ['sometimes', 'integer', Rule::exists('courses', 'id')],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
