<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\CustomerController;

// Auth routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth routes
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/profile', [AuthController::class, 'profile']);

    // Category routes - Only warehouse can CRUD, others can only read
    Route::get('categories', [CategoryController::class, 'index']);
    Route::get('categories/{category}', [CategoryController::class, 'show']);
    Route::middleware('warehouse')->group(function () {
        Route::post('categories', [CategoryController::class, 'store']);
        Route::put('categories/{category}', [CategoryController::class, 'update']);
        Route::delete('categories/{category}', [CategoryController::class, 'destroy']);
    });

    // Product routes - Only warehouse can CRUD, others can only read
    Route::get('products', [ProductController::class, 'index']);
    Route::get('products/{product}', [ProductController::class, 'show']);
    Route::get('products/barcode/{barcode}', [ProductController::class, 'getByBarcode']);
    Route::middleware('warehouse')->group(function () {
        Route::post('products', [ProductController::class, 'store']);
        Route::put('products/{product}', [ProductController::class, 'update']);
        Route::delete('products/{product}', [ProductController::class, 'destroy']);
    });

    // Transaction routes - Only cashier can create, all can read
    Route::get('transactions', [TransactionController::class, 'index']);
    Route::get('transactions/{transaction}', [TransactionController::class, 'show']);
    Route::get('/transactions/report/sales', [TransactionController::class, 'getSalesReport']);
    Route::middleware('cashier')->post('transactions', [TransactionController::class, 'store']);

    // User routes (admin only)
    Route::middleware('admin')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::post('/users/{user}/change-password', [UserController::class, 'changePassword']);
    });

    // Customer routes
    Route::prefix('customer')->group(function () {
        Route::get('products', [CustomerController::class, 'products']);
        Route::get('products/featured', [CustomerController::class, 'featuredProducts']);
        Route::get('products/{product}', [CustomerController::class, 'productDetail']);
        Route::get('categories', [CustomerController::class, 'categories']);
        Route::post('orders', [CustomerController::class, 'placeOrder']);
        Route::get('orders', [CustomerController::class, 'orders']);
        Route::get('orders/{transaction}', [CustomerController::class, 'orderDetail']);
    });
});

