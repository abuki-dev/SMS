<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreDepartmentRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasRole('admin'); }

    public function rules(): array
    {
        return [
            'name'                  => ['required','string','min:3','max:150','unique:departments,name'],
            'code'                  => ['required','string','max:20','unique:departments,code','regex:/^[A-Z0-9]+$/'],
            'description'           => ['nullable','string','max:1000'],
            'head_of_department_id' => ['nullable','uuid','exists:teachers,id'],
            'is_active'             => ['boolean'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
