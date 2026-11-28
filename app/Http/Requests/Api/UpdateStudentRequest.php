<?php

namespace App\Http\Requests\Api;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $student = $this->route('student');

        return $student instanceof User
            && $student->role === 'student'
            && ($this->user()?->can('manage-users') ?? false);
    }

    public function rules(): array
    {
        $student = $this->route('student');

        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($student),
            ],
            'password' => ['sometimes', 'required', 'string', 'min:8', 'confirmed'],
            'school_class_ids' => ['sometimes', 'array'],
            'school_class_ids.*' => ['integer', 'distinct', Rule::exists('school_classes', 'id')],
            'avatar_path' => ['prohibited'],
        ];
    }
}
