<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreMenuItemRequest;
use App\Http\Requests\Admin\UpdateMenuItemRequest;
use App\Models\MenuItem;
use Illuminate\Support\Facades\Storage;

class MenuController extends Controller
{
    public function store(StoreMenuItemRequest $request)
    {
        $validated = $request->validated();

        if ($request->hasFile('image')) {
            $validated['image_path'] = $request->file('image')->store('menu-images', 'public');
        } else {
            $validated['image_path'] = null;
        }

        unset($validated['image']);

        $menuItem = MenuItem::create($validated);

        return response()->json($menuItem->load('category'), 201);
    }

    public function update(UpdateMenuItemRequest $request, MenuItem $menu)
    {
        $validated = $request->validated();

        if ($request->hasFile('image')) {
            if ($menu->image_path) {
                Storage::disk('public')->delete($menu->image_path);
            }

            $validated['image_path'] = $request->file('image')->store('menu-images', 'public');
        }

        unset($validated['image']);

        $menu->update($validated);

        return response()->json($menu->fresh()->load('category'));
    }

    public function destroy(MenuItem $menu)
    {
        if ($menu->image_path) {
            Storage::disk('public')->delete($menu->image_path);
        }

        $menu->delete();

        return response()->json(['message' => 'Menu item deleted.']);
    }
}
