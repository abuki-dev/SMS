<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class MarkAttendanceRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasAnyRole(['admin','teacher']); }

    public function rules(): array
    {
        return [
            'course_id'            => ['required','uuid','exists:courses,id'],
            'session_date'         => ['required','date','before_or_equal:today'],
            'start_time'           => ['required','date_format:H:i'],
            'end_time'             => ['nullable','date_format:H:i','after:start_time'],
            'topic'                => ['nullable','string','max:255'],
            'venue'                => ['nullable','string','max:150'],
            'records'              => ['required','array','min:1'],
            'records.*.student_id' => ['required','uuid','exists:students,id'],
            'records.*.status'     => ['required','in:present,absent,late,excused'],
            'records.*.remarks'    => ['nullable','string','max:255'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
