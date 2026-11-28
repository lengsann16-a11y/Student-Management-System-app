<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateGradeRequest extends FormRequest
{
    public function authorize(): bool
    {
        $grade = $this->route('grade');

        return $grade instanceof \App\Models\Grade
            && ($this->user()?->can('update', $grade) ?? false);
    }

    public function rules(): array
    {
        $grade = $this->route('grade');

        return [
            'assessment_name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('grades', 'assessment_name')
                    ->where('enrollment_id', $grade->enrollment_id)
                    ->ignore($grade),
            ],
            'score' => ['sometimes', 'required', 'numeric', 'min:0'],
            'max_score' => ['sometimes', 'required', 'numeric', 'gt:0'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $score = (float) $this->input('score', $this->route('grade')->score);
                $maxScore = (float) $this->input('max_score', $this->route('grade')->max_score);

                if ($score > $maxScore) {
                    $validator->errors()->add('score', 'The score must not exceed the maximum score.');
                }
            },
        ];
    }
}
