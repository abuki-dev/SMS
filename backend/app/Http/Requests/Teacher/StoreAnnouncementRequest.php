<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreAnnouncementRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasAnyRole(['admin','teacher']); }

    public function rules(): array
    {
        return [
            'course_id'    => ['nullable','uuid','exists:courses,id'],
            'title'        => ['required','string','min:3','max:255'],
            'body'         => ['required','string','min:10'],
            'audience'     => ['required','in:all,students,teachers,course,department'],
            'priority'     => ['in:low,normal,high,urgent'],
            'published_at' => ['nullable','date'],
            'expires_at'   => ['nullable','date','after:published_at'],
            'send_email'   => ['boolean'],
            'is_pinned'    => ['boolean'],
            'attachments'  => ['nullable','array','max:3'],
            'attachments.*'=> ['file','max:5120'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
