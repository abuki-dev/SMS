<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;

class UpdateCourseRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasAnyRole(['admin','teacher']); }

    public function rules(): array
    {
        return [
            'title'          => ['sometimes','string','min:3','max:200'],
            'code'           => ['sometimes','string','max:30',Rule::unique('courses','code')->ignore($this->route('course')),'regex:/^[A-Z]{2,6}\s?\d{3,4}$/'],
            'description'    => ['nullable','string','max:2000'],
            'department_id'  => ['sometimes','uuid','exists:departments,id'],
            'credit_hours'   => ['sometimes','integer','min:1','max:6'],
            'level'          => ['sometimes','integer','in:100,200,300,400,500'],
            'semester'       => ['sometimes','in:first,second,both'],
            'academic_year'  => ['sometimes','string','regex:/^\d{4}\/\d{4}$/'],
            'course_type'    => ['sometimes','in:compulsory,elective,general'],
            'status'         => ['sometimes','in:active,inactive,archived'],
            'max_enrollment' => ['nullable','integer','min:1','max:1000'],
            'syllabus'       => ['nullable','array'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
