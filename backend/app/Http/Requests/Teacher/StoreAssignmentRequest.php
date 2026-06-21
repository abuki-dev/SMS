<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreAssignmentRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasAnyRole(['admin','teacher']); }

    public function rules(): array
    {
        return [
            'course_id'             => ['required','uuid','exists:courses,id'],
            'title'                 => ['required','string','min:3','max:255'],
            'description'           => ['nullable','string','max:5000'],
            'type'                  => ['required','in:assignment,quiz,project,exam,lab,presentation'],
            'max_score'             => ['required','numeric','min:1','max:100'],
            'weight'                => ['required','numeric','min:0','max:100'],
            'due_date'              => ['nullable','date','after:now'],
            'available_from'        => ['nullable','date'],
            'allow_late_submission' => ['boolean'],
            'late_penalty_per_day'  => ['integer','min:0','max:100'],
            'attachments'           => ['nullable','array','max:5'],
            'attachments.*'         => ['file','max:10240','mimes:pdf,doc,docx,txt,zip,jpg,png'],
            'rubric'                => ['nullable','array'],
            'status'                => ['in:draft,published'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
