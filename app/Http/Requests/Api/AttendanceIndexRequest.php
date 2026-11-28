<?php

namespace App\Http\Requests\Api;

use App\Models\Attendance;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AttendanceIndexRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', Attendance::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'course_id' => ['sometimes', 'integer', Rule::exists('courses', 'id')],
            'student_id' => ['sometimes', 'integer', Rule::exists('users', 'id')->where('role', 'student')],
            'date' => ['sometimes', 'date'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
