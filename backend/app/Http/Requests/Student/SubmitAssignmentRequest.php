<?php

namespace App\Http\Requests\Student;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class SubmitAssignmentRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasRole('student'); }

    public function rules(): array
    {
        return [
            'content'       => ['required_without:attachments','nullable','string','max:10000'],
            'attachments'   => ['required_without:content','nullable','array','max:5'],
            'attachments.*' => ['file','max:10240','mimes:pdf,doc,docx,txt,zip,jpg,png,pptx,xlsx'],
        ];
    }

    public function messages(): array
    {
        return ['content.required_without' => 'Please provide either written content or attach a file.'];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
