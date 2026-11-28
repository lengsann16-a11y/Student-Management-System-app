<?php

namespace App\Http\Requests\Api;

use App\Models\Enrollment;
use App\Models\Grade;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreGradeRequest extends FormRequest
{
    public function authorize(): bool
    {
        $enrollment = Enrollment::query()->find($this->input('enrollment_id'));

        return $enrollment !== null
            && ($this->user()?->can('create', [Grade::class, $enrollment]) ?? false);
    }

    public function rules(): array
    {
        return [
            'enrollment_id' => ['required', 'integer', Rule::exists('enrollments', 'id')],
            'assessment_name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('grades', 'assessment_name')->where('enrollment_id', $this->input('enrollment_id')),
            ],
            'score' => ['required', 'numeric', 'min:0'],
            'max_score' => ['required', 'numeric', 'gt:0'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if (
                    ! $validator->errors()->isNotEmpty()
                    && (float) $this->input('score') > (float) $this->input('max_score')
                ) {
                    $validator->errors()->add('score', 'The score must not exceed the maximum score.');
                }
            },
        ];
    }
}
