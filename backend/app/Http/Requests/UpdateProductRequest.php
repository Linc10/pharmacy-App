<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'sometimes|required|string|max:255',
            'sku' => 'sometimes|required|string|unique:products,sku,' . $this->product . '|max:100',
            'barcode' => 'nullable|string|unique:products,barcode,' . $this->product . '|max:100',
            'price' => 'sometimes|required|numeric|min:0',
            'quantity' => 'sometimes|required|integer|min:0',
            'expiry_date' => 'nullable|date|after:today',
            'dosage_form' => 'nullable|string|max:100',
            'manufacturer' => 'nullable|string|max:255',
            'category' => 'nullable|string|max:100',
            'reorder_level' => 'nullable|integer|min:0',
            'description' => 'nullable|string',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Product name is required',
            'sku.required' => 'SKU is required',
            'sku.unique' => 'This SKU already exists',
            'barcode.unique' => 'This barcode already exists',
            'price.required' => 'Price is required',
            'price.min' => 'Price cannot be negative',
            'quantity.required' => 'Quantity is required',
            'expiry_date.after' => 'Expiry date must be in the future',
        ];
    }
}
