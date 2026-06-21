<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasRole('admin'); }

    public function rules(): array
    {
        $userId = $this->route('user');
        return [
            'first_name'    => ['sometimes','string','min:2','max:100'],
            'last_name'     => ['sometimes','string','min:2','max:100'],
            'email'         => ['sometimes','email:rfc', Rule::unique('users','email')->ignore($userId)],
            'phone'         => ['nullable','string','max:20'],
            'is_active'     => ['boolean'],
            'date_of_birth' => ['nullable','date','before:today'],
            'gender'        => ['nullable','in:male,female,other,prefer_not_to_say'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
