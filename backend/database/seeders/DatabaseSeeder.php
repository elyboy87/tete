<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Inventory;
use App\Models\MenuItem;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $roles = [
            'admin' => Role::firstOrCreate(['slug' => 'admin'], ['name' => 'Admin']),
            'cashier' => Role::firstOrCreate(['slug' => 'cashier'], ['name' => 'Cashier']),
            'barista' => Role::firstOrCreate(['slug' => 'barista'], ['name' => 'Barista']),
            'customer' => Role::firstOrCreate(['slug' => 'customer'], ['name' => 'Customer']),
        ];

        User::updateOrCreate(
            ['email' => 'admin@valcocafe.test'],
            [
                'name' => 'Valco Admin',
                'role_id' => $roles['admin']->id,
                'phone' => '09170000001',
                'password' => Hash::make('password123'),
            ]
        );

        User::updateOrCreate(
            ['email' => 'cashier@valcocafe.test'],
            [
                'name' => 'Valco Cashier',
                'role_id' => $roles['cashier']->id,
                'phone' => '09170000002',
                'password' => Hash::make('password123'),
            ]
        );

        User::updateOrCreate(
            ['email' => 'barista@valcocafe.test'],
            [
                'name' => 'Valco Barista',
                'role_id' => $roles['barista']->id,
                'phone' => '09170000003',
                'password' => Hash::make('password123'),
            ]
        );

        User::updateOrCreate(
            ['email' => 'customer@valcocafe.test'],
            [
                'name' => 'Valco Customer',
                'role_id' => $roles['customer']->id,
                'phone' => '09170000004',
                'password' => Hash::make('password123'),
            ]
        );

        $coffee = Category::firstOrCreate(['slug' => 'coffee'], ['name' => 'Coffee', 'is_active' => true]);
        $tea = Category::firstOrCreate(['slug' => 'tea'], ['name' => 'Tea', 'is_active' => true]);

        MenuItem::firstOrCreate(
            ['name' => 'Americano'],
            ['category_id' => $coffee->id, 'description' => 'Espresso with hot water', 'price' => 120, 'is_available' => true]
        );
        MenuItem::firstOrCreate(
            ['name' => 'Cappuccino'],
            ['category_id' => $coffee->id, 'description' => 'Espresso with steamed milk foam', 'price' => 145, 'is_available' => true]
        );
        MenuItem::firstOrCreate(
            ['name' => 'Matcha Latte'],
            ['category_id' => $tea->id, 'description' => 'Creamy matcha latte', 'price' => 160, 'is_available' => true]
        );

        Inventory::firstOrCreate(['item_name' => 'Coffee Beans'], ['quantity' => 15, 'unit' => 'kg', 'low_stock_threshold' => 5]);
        Inventory::firstOrCreate(['item_name' => 'Milk'], ['quantity' => 20, 'unit' => 'L', 'low_stock_threshold' => 6]);
        Inventory::firstOrCreate(['item_name' => 'Matcha Powder'], ['quantity' => 3, 'unit' => 'kg', 'low_stock_threshold' => 4]);
    }
}
