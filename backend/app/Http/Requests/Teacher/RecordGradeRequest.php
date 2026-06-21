<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class RecordGradeRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasAnyRole(['admin','teacher']); }

    public function rules(): array
    {
        return [
            'enrollment_id'         => ['required','uuid','exists:enrollments,id'],
            'continuous_assessment' => ['required','numeric','min:0','max:100'],
            'exam_score'            => ['required','numeric','min:0','max:100'],
            'remarks'               => ['nullable','string','max:1000'],
            'is_incomplete'         => ['boolean'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
