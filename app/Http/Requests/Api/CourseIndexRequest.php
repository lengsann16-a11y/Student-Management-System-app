<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CourseIndexRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', \App\Models\Course::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'search' => ['sometimes', 'string', 'max:100'],
            'teacher_id' => ['sometimes', 'integer', Rule::exists('users', 'id')->where('role', 'teacher')],
            'student_id' => ['sometimes', 'integer', Rule::exists('users', 'id')->where('role', 'student')],
            'sort_by' => ['sometimes', Rule::in(['code', 'title', 'credits', 'created_at'])],
            'sort_direction' => ['sometimes', Rule::in(['asc', 'desc'])],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
