<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreCourseRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasAnyRole(['admin','teacher']); }

    public function rules(): array
    {
        return [
            'title'          => ['required','string','min:3','max:200'],
            'code'           => ['required','string','max:30','unique:courses,code','regex:/^[A-Z]{2,6}\s?\d{3,4}$/'],
            'description'    => ['nullable','string','max:2000'],
            'department_id'  => ['required','uuid','exists:departments,id'],
            'credit_hours'   => ['required','integer','min:1','max:6'],
            'level'          => ['required','integer','in:100,200,300,400,500'],
            'semester'       => ['required','in:first,second,both'],
            'academic_year'  => ['required','string','regex:/^\d{4}\/\d{4}$/'],
            'course_type'    => ['required','in:compulsory,elective,general'],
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
