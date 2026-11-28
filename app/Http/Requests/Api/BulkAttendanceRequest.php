<?php

namespace App\Http\Requests\Api;

use App\Models\Course;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class BulkAttendanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        $course = $this->route('course');

        return $course instanceof Course
            && ($this->user()?->can('takeAttendance', $course) ?? false);
    }

    public function rules(): array
    {
        return [
            'date' => ['required', 'date'],
            'attendances' => ['required', 'array', 'min:1', 'max:500'],
            'attendances.*.student_id' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('users', 'id')->where('role', 'student'),
            ],
            'attendances.*.status' => ['required', 'string', 'in:present,absent,late,excused'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $course = $this->route('course');
                if (! $course instanceof Course) {
                    return;
                }

                $submittedIds = collect($this->input('attendances'))->pluck('student_id')->all();
                $enrolledIds = DB::table('enrollments')
                    ->where('course_id', $course->id)
                    ->whereNull('withdrawn_at')
                    ->whereIn('student_id', $submittedIds)
                    ->pluck('student_id')
                    ->map(fn ($id) => (int) $id)
                    ->all();

                foreach ($submittedIds as $index => $studentId) {
                    if (! in_array((int) $studentId, $enrolledIds, true)) {
                        $validator->errors()->add(
                            "attendances.{$index}.student_id",
                            'The student is not enrolled in this course.'
                        );
                    }
                }
            },
        ];
    }
}
