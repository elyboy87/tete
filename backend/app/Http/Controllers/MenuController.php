<?php

namespace App\Http\Controllers;

use App\Models\MenuItem;

class MenuController extends Controller
{
    public function index()
    {
        $menu = MenuItem::query()
            ->with('category:id,name,slug')
            ->where('is_available', true)
            ->orderBy('name')
            ->get();

        return response()->json($menu);
    }
}
