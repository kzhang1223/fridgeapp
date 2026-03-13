<?php

use App\Http\Controllers\FoodController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FoodTypeController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/test', function (Request $request) {
    return ['message' => 'API is working!'];
});

Route::post('/food-types', [FoodTypeController::class, 'store']);
Route::get('/food-types', [FoodTypeController::class, 'show']);

Route::get('/food1', [FoodController::class, 'show']);

