<?php

use App\Http\Controllers\Admin\GalleryController as AdminGalleryController;
use App\Http\Controllers\Admin\MenuController as AdminMenuController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\GalleryController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\Staff\QueueController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/ping', function () {
    return response()->json(['message' => 'pong']);
});

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/menu', [MenuController::class, 'index']);
Route::get('/gallery', [GalleryController::class, 'index']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::post('/orders', [OrderController::class, 'store']);

Route::get('/user', function (Request $request) {
    return $request->user()?->load('role');
})->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
    Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus'])
        ->middleware('role:admin,cashier,barista');

    Route::get('/staff/queue', [QueueController::class, 'index'])
        ->middleware('role:admin,barista,cashier');

    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('/reports', [ReportController::class, 'index']);
        Route::get('/gallery', [AdminGalleryController::class, 'index']);
        Route::post('/gallery', [AdminGalleryController::class, 'store']);
        Route::post('/gallery/{gallery}', [AdminGalleryController::class, 'update']);
        Route::put('/gallery/{gallery}', [AdminGalleryController::class, 'update']);
        Route::delete('/gallery/{gallery}', [AdminGalleryController::class, 'destroy']);
        Route::post('/menu', [AdminMenuController::class, 'store']);
        Route::post('/menu/{menu}', [AdminMenuController::class, 'update']);
        Route::put('/menu/{menu}', [AdminMenuController::class, 'update']);
        Route::delete('/menu/{menu}', [AdminMenuController::class, 'destroy']);
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::post('/users', [AdminUserController::class, 'store']);
    });
});
