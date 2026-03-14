<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FoodTypeController;
use App\Http\Controllers\UsersController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/test', function (Request $request) {
    return ['message' => 'API is working!'];
});

Route::post('/food-types', [FoodTypeController::class, 'store']);
Route::get('/food-types', [FoodTypeController::class, 'show']);
Route::patch('/food-types', [FoodTypeController::class, 'update']);
Route::delete('/food-types', [FoodTypeController::class, 'destroy']);

Route::prefix('v1')->group(
    function () {
        Route::get('/users', [UsersController::class, 'index']);
        Route::get('/users/{id}', [UsersController::class, 'show']);
        Route::post('/users', [UsersController::class, 'store']);
        Route::patch('/users', [UsersController::class, 'update']);
        Route::delete('/users', [UsersController::class, 'destroy']);
    }
);
