<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'first_name'    => ['required','string','min:2','max:100','regex:/^[a-zA-Z\s\-\']+$/'],
            'last_name'     => ['required','string','min:2','max:100','regex:/^[a-zA-Z\s\-\']+$/'],
            'email'         => ['required','email:rfc,dns','max:255','unique:users,email'],
            'phone'         => ['nullable','string','regex:/^\+?[0-9\s\-\(\)]{7,20}$/'],
            'password'      => ['required','string','min:8','confirmed',
                                'regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/'],
            'date_of_birth' => ['nullable','date','before:today','after:1900-01-01'],
            'gender'        => ['nullable','in:male,female,other,prefer_not_to_say'],
            'role'          => ['sometimes','in:student,teacher'],
        ];
    }

    public function messages(): array
    {
        return [
            'password.regex'    => 'Password must include uppercase, lowercase, a number, and a special character (@$!%*?&).',
            'first_name.regex'  => 'Name may only contain letters, spaces, hyphens, and apostrophes.',
            'last_name.regex'   => 'Name may only contain letters, spaces, hyphens, and apostrophes.',
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
