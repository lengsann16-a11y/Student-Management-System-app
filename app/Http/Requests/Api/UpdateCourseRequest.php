<?php

namespace App\Http\Requests\Api;

use App\Models\Course;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCourseRequest extends FormRequest
{
    public function authorize(): bool
    {
        $course = $this->route('course');

        return $course instanceof Course
            && ($this->user()?->can('manage-catalog') ?? false);
    }

    public function rules(): array
    {
        $course = $this->route('course');

        return [
            'code' => ['sometimes', 'required', 'string', 'max:255', Rule::unique('courses', 'code')->ignore($course)],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'credits' => ['sometimes', 'required', 'integer', 'min:1', 'max:255'],
            'teacher_id' => ['sometimes', 'required', 'integer', Rule::exists('users', 'id')->where('role', 'teacher')],
        ];
    }
}
