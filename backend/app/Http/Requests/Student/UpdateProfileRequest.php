<?php

namespace App\Http\Requests\Student;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->check(); }

    public function rules(): array
    {
        return [
            'first_name'            => ['sometimes','string','min:2','max:100','regex:/^[a-zA-Z\s\-\']+$/'],
            'last_name'             => ['sometimes','string','min:2','max:100','regex:/^[a-zA-Z\s\-\']+$/'],
            'phone'                 => ['nullable','string','regex:/^\+?[0-9\s\-\(\)]{7,20}$/'],
            'date_of_birth'         => ['nullable','date','before:today'],
            'gender'                => ['nullable','in:male,female,other,prefer_not_to_say'],
            'address'               => ['nullable','string','max:500'],
            'city'                  => ['nullable','string','max:100'],
            'country'               => ['nullable','string','max:100'],
            'profile_photo'         => ['nullable','image','mimes:jpeg,png,jpg,webp','max:2048'],
            'guardian_name'         => ['nullable','string','max:200'],
            'guardian_phone'        => ['nullable','string','regex:/^\+?[0-9\s\-\(\)]{7,20}$/'],
            'guardian_email'        => ['nullable','email:rfc','max:255'],
            'guardian_relationship' => ['nullable','string','max:50'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
