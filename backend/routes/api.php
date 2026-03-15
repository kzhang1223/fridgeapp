<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FoodTypeController;
use App\Http\Controllers\FoodController;
use App\Http\Controllers\UsersController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/test', function (Request $request) {
    return ['message' => 'API is working!'];
});

// Food Type
Route::prefix('v1')->group(
    function () {
        Route::post('/food-types', [FoodTypeController::class, 'store']);
        Route::get('/food-types/{id}', [FoodTypeController::class, 'show']);
        Route::patch('/food-types/{id}', [FoodTypeController::class, 'update']);
        Route::delete('/food-types/{id}', [FoodTypeController::class, 'destroy']);
    }
);

Route::prefix('v1')->group(
    function () {
        Route::get('/users', [UsersController::class, 'index']);
        Route::get('/users/{id}', [UsersController::class, 'show']);
        Route::post('/users', [UsersController::class, 'store']);
        Route::patch('/users', [UsersController::class, 'update']);
        Route::delete('/users', [UsersController::class, 'destroy']);
    }
);

// Food
Route::prefix('v1')->group(
    function () {
        Route::get('/food/{id}', [FoodController::class, 'show']);
        Route::post('/food', [FoodController::class, 'store']);
        Route::patch('/food/{id}', [FoodController::class, 'update']);
        Route::delete('/food/{id}', [FoodController::class, 'destroy']);
    }
);
