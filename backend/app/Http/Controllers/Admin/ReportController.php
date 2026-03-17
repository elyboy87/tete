<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use App\Models\Order;
use App\Models\User;

class ReportController extends Controller
{
    public function index()
    {
        $today = now()->startOfDay();
        $week = now()->startOfWeek();
        $month = now()->startOfMonth();

        $dailySales = Order::where('status', Order::STATUS_COMPLETED)
            ->where('completed_at', '>=', $today)
            ->sum('total');

        $weeklySales = Order::where('status', Order::STATUS_COMPLETED)
            ->where('completed_at', '>=', $week)
            ->sum('total');

        $monthlySales = Order::where('status', Order::STATUS_COMPLETED)
            ->where('completed_at', '>=', $month)
            ->sum('total');

        $lowStockItems = Inventory::query()
            ->whereColumn('quantity', '<=', 'low_stock_threshold')
            ->get();

        return response()->json([
            'sales' => [
                'daily' => $dailySales,
                'weekly' => $weeklySales,
                'monthly' => $monthlySales,
            ],
            'orders' => [
                'total' => Order::count(),
                'pending' => Order::where('status', Order::STATUS_PENDING)->count(),
                'in_queue' => Order::whereIn('status', [Order::STATUS_PAID, Order::STATUS_PREPARING, Order::STATUS_READY])->count(),
                'completed' => Order::where('status', Order::STATUS_COMPLETED)->count(),
            ],
            'users' => [
                'staff' => User::whereHas('role', fn ($q) => $q->whereIn('slug', ['cashier', 'barista']))->count(),
                'customers' => User::whereHas('role', fn ($q) => $q->where('slug', 'customer'))->count(),
            ],
            'low_stock_items' => $lowStockItems,
            'recent_orders' => Order::with(['user:id,name', 'items.menuItem:id,name', 'payments:id,order_id,method,status'])
                ->latest()
                ->limit(20)
                ->get(),
        ]);
    }
}
