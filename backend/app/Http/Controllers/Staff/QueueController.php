<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Order;

class QueueController extends Controller
{
    public function index()
    {
        $queue = Order::query()
            ->with(['items.menuItem:id,name'])
            ->whereIn('status', [Order::STATUS_PAID, Order::STATUS_PREPARING, Order::STATUS_READY])
            ->orderBy('created_at')
            ->get();

        return response()->json($queue);
    }
}
