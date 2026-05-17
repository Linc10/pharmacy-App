<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\UserController;

// Test route
Route::get('test', function () {
    return response()->json(['message' => 'API is working!']);
});

// Auth routes (public)
Route::post('auth/register', [AuthController::class, 'register']);
Route::post('auth/login', [AuthController::class, 'login'])->name('login');

// Protected routes (require authentication)
Route::middleware(['admin'])->group(function () {
    
  Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);

    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me', [AuthController::class, 'me']);

    Route::apiResource('product', ProductController::class);
    Route::apiResource('category', CategoryController::class);
    Route::apiResource('customer', CustomerController::class);
    Route::apiResource('supplier', SupplierController::class);
    Route::apiResource('order', OrderController::class);

    // Payment and receipt routes
    Route::post('payment', [PaymentController::class, 'store']);
    Route::get('payment', [PaymentController::class, 'index']);
    Route::get('payment/{id}', [PaymentController::class, 'show']);
    Route::post('payment/{id}/refund', [PaymentController::class, 'refund']);
    Route::get('payment/{paymentId}/receipt', [PaymentController::class, 'getReceipt']);
    Route::get('receipts/my-receipts', [PaymentController::class, 'getPharmacistReceipts']);
});