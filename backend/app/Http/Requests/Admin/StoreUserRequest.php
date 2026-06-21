<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreUserRequest extends FormRequest
{
    public function authorize(): bool { return auth('api')->user()?->hasRole('admin'); }

    public function rules(): array
    {
        return [
            'first_name'      => ['required','string','min:2','max:100'],
            'last_name'       => ['required','string','min:2','max:100'],
            'email'           => ['required','email:rfc,dns','unique:users,email'],
            'phone'           => ['nullable','string','max:20'],
            'password'        => ['required','string','min:8','confirmed',
                                  'regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/'],
            'role'            => ['required','in:admin,teacher,student'],
            'date_of_birth'   => ['nullable','date','before:today'],
            'gender'          => ['nullable','in:male,female,other,prefer_not_to_say'],
            'is_active'       => ['boolean'],
            // Teacher
            'department_id'   => ['required_if:role,teacher','uuid','exists:departments,id'],
            'employee_id'     => ['required_if:role,teacher','string','max:50','unique:teachers,employee_id'],
            'designation'     => ['nullable','string','max:100'],
            'qualification'   => ['nullable','string','max:255'],
            'employment_type' => ['nullable','in:full_time,part_time,contract,visiting'],
            'joining_date'    => ['nullable','date'],
            // Student
            'student_id'      => ['required_if:role,student','string','max:50','unique:students,student_id'],
            'level'           => ['nullable','integer','in:100,200,300,400,500'],
            'semester'        => ['nullable','in:first,second'],
            'academic_year'   => ['nullable','string','regex:/^\d{4}\/\d{4}$/'],
            'admission_date'  => ['nullable','date'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json([
            'success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors(),
        ], 422));
    }
}
