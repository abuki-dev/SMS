<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class EnrollStudentRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasRole('admin'); }

    public function rules(): array
    {
        return [
            'student_id'    => ['required','uuid','exists:students,id'],
            'course_id'     => ['required','uuid','exists:courses,id'],
            'academic_year' => ['required','string','regex:/^\d{4}\/\d{4}$/'],
            'semester'      => ['required','in:first,second'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
