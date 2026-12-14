<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SaleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', fn (Request $request) => $request->user());

    Route::get('/categories', [CatalogController::class, 'categories']);
    Route::get('/suppliers', [CatalogController::class, 'suppliers']);

    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{id}', [ProductController::class, 'show']);
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::post('/products/{product}/variants', [ProductController::class, 'storeVariant']);
    Route::post('/variants/{variant}/stock-movements', [ProductController::class, 'storeStockMovement']);
    Route::get('/stock-movements', [ProductController::class, 'stockMovements']);
    Route::get('/low-stock', [ProductController::class, 'lowStock']);

    Route::get('/sales', [SaleController::class, 'index']);
    Route::post('/sales', [SaleController::class, 'store']);
});
