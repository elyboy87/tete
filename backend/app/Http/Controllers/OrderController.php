<?php

namespace App\Http\Controllers;

use App\Http\Requests\Order\StoreOrderRequest;
use App\Http\Requests\Order\UpdateOrderStatusRequest;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\Payment;
use App\Models\StaffLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class OrderController extends Controller
{
    private const TRANSITIONS = [
        Order::STATUS_PENDING => [Order::STATUS_PAID],
        Order::STATUS_PAID => [Order::STATUS_PREPARING],
        Order::STATUS_PREPARING => [Order::STATUS_READY],
        Order::STATUS_READY => [Order::STATUS_COMPLETED],
        Order::STATUS_COMPLETED => [],
    ];

    public function store(StoreOrderRequest $request)
    {
        $validated = $request->validated();

        $order = DB::transaction(function () use ($validated, $request) {
            $subtotal = 0;
            $itemsPayload = [];

            foreach ($validated['items'] as $item) {
                $menuItem = MenuItem::findOrFail($item['menu_item_id']);
                $lineTotal = $menuItem->price * $item['quantity'];
                $subtotal += $lineTotal;

                $itemsPayload[] = [
                    'menu_item_id' => $menuItem->id,
                    'quantity' => $item['quantity'],
                    'unit_price' => $menuItem->price,
                    'line_total' => $lineTotal,
                    'notes' => $item['notes'] ?? null,
                ];
            }

            $order = Order::create([
                'order_number' => $this->generateOrderNumber(),
                'user_id' => $request->user()?->id,
                'guest_name' => $validated['guest_name'] ?? null,
                'guest_phone' => $validated['guest_phone'] ?? null,
                'order_channel' => $validated['order_channel'] ?? ($request->user() ? 'registered_customer' : 'guest_kiosk'),
                'status' => Order::STATUS_PENDING,
                'subtotal' => $subtotal,
                'total' => $subtotal,
            ]);

            $order->items()->createMany($itemsPayload);

            if (isset($validated['payment'])) {
                $paymentData = $validated['payment'];
                $paymentStatus = $paymentData['status'] ?? 'paid';
                $isPaid = $paymentStatus === 'paid';

                $order->payments()->create([
                    'method' => $paymentData['method'],
                    'amount' => $paymentData['amount'],
                    'status' => $paymentStatus,
                    'reference' => $paymentData['reference'] ?? null,
                    'paid_at' => $isPaid ? now() : null,
                ]);

                if ($isPaid) {
                    $order->update([
                        'status' => Order::STATUS_PAID,
                        'paid_at' => now(),
                    ]);
                }
            }

            return $order->fresh(['items.menuItem', 'payments', 'user.role']);
        });

        return response()->json($order, Response::HTTP_CREATED);
    }

    public function show(Request $request, Order $order)
    {
        $user = $request->user();

        if ($user && $user->hasRole('admin', 'cashier', 'barista')) {
            return response()->json($order->load(['items.menuItem', 'payments', 'user.role']));
        }

        if ($user && $order->user_id === $user->id) {
            return response()->json($order->load(['items.menuItem', 'payments']));
        }

        return response()->json(['message' => 'Order not found.'], Response::HTTP_NOT_FOUND);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order)
    {
        $newStatus = $request->validated('status');
        $currentStatus = $order->status;

        if (! in_array($newStatus, self::TRANSITIONS[$currentStatus] ?? [], true)) {
            return response()->json([
                'message' => sprintf('Invalid transition: %s -> %s', $currentStatus, $newStatus),
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $payload = ['status' => $newStatus];

        if ($newStatus === Order::STATUS_COMPLETED) {
            $payload['completed_at'] = now();
        }

        $order->update($payload);

        StaffLog::create([
            'user_id' => $request->user()->id,
            'order_id' => $order->id,
            'action' => 'order_status_updated',
            'meta' => [
                'from' => $currentStatus,
                'to' => $newStatus,
            ],
        ]);

        return response()->json($order->fresh(['items.menuItem', 'payments']));
    }

    private function generateOrderNumber(): string
    {
        return 'VC' . now()->format('YmdHis') . random_int(10, 99);
    }
}
