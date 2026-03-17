<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'guest_name' => ['nullable', 'string', 'max:255'],
            'guest_phone' => ['nullable', 'string', 'max:40'],
            'order_channel' => ['nullable', 'in:pos,registered_customer,guest_kiosk'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.menu_item_id' => ['required', 'exists:menu_items,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.notes' => ['nullable', 'string'],
            'payment' => ['nullable', 'array'],
            'payment.method' => ['required_with:payment', 'in:cash,card,e_wallet'],
            'payment.amount' => ['required_with:payment', 'numeric', 'min:0'],
            'payment.status' => ['nullable', 'in:pending,paid,failed'],
            'payment.reference' => ['nullable', 'string', 'max:255'],
        ];
    }
}
