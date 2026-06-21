<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreLessonRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasAnyRole(['admin','teacher']); }

    public function rules(): array
    {
        return [
            'course_id'        => ['required','uuid','exists:courses,id'],
            'title'            => ['required','string','min:3','max:255'],
            'content'          => ['nullable','string'],
            'order'            => ['nullable','integer','min:0'],
            'lesson_type'      => ['required','in:lecture,lab,tutorial,seminar,workshop,video,reading'],
            'attachments'      => ['nullable','array','max:10'],
            'attachments.*'    => ['file','max:51200'],
            'is_published'     => ['boolean'],
            'duration_minutes' => ['nullable','integer','min:1','max:300'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
