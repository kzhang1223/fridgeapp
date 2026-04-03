<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FoodTypeController;
use App\Http\Controllers\FoodController;
use App\Http\Controllers\UsersController;
use App\Http\Controllers\ContainerController;
use App\Http\Controllers\FreezerController;
use App\Http\Controllers\FridgeController;
use App\Http\Controllers\RecipesController;
use App\Http\Controllers\ShelfController;
use App\Http\Controllers\StoreController;
use App\Http\Controllers\FoodPromotionsController;
use App\Http\Controllers\UserFridgesController;
use App\Http\Controllers\UserShelvesController;
use App\Http\Controllers\UserContainersController;
use App\Http\Controllers\UserContainerShelvesController;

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
        Route::get('/food-types', [FoodTypeController::class, 'getAll']);
        Route::get('/food-types/stores/{id}', [FoodTypeController::class, 'getStores']);
        Route::get('/food-types/{foodtype}', [FoodTypeController::class, 'getID']);
        Route::get('/food-types/id/{id}', [FoodTypeController::class, 'show']);
        Route::patch('/food-types/{id}', [FoodTypeController::class, 'update']);
        Route::delete('/food-types/{id}', [FoodTypeController::class, 'destroy']);
    }
);

Route::prefix('v1')->group(
    function () {
        Route::get('/users', [UsersController::class, 'index']);
        Route::get('/users/{username}', [UsersController::class, 'getId']);
        Route::get('/users/filter', [UsersController::class, 'FilterUsers']);
        Route::get('/users/{id}', [UsersController::class, 'show']);
        Route::post('/users', [UsersController::class, 'store']);
        Route::patch('/users/{id}', [UsersController::class, 'update']);
        Route::delete('/users/{id}', [UsersController::class, 'destroy'])->whereNumber('id');
        Route::get('/users/{containerid}/allshelves', [UserShelvesController::class, 'usersWhoOwnAllShelves']);
        Route::get('/containers/{containerId}/shelf-owners', [UserShelvesController::class, 'containerShelfOwners']);
        Route::get('/users/{id}/fridges', [UserFridgesController::class, 'show']);
        Route::get('/users/{id}/shelves', [UserShelvesController::class, 'show']);
        Route::post('/users/shelves', [UserShelvesController::class, 'store']);
        Route::delete('/users/shelves', [UserShelvesController::class, 'destroy']);
        Route::post('/users/{userId}/containers/{containerId}/shelves', [UserContainerShelvesController::class, 'store']);
        Route::post('/users/{id}/containers', [UserContainersController::class, 'store']);
    }
);

// Recipes
Route::prefix('v1')->group(
    function () {
        Route::get('/recipes', [RecipesController::class, 'index']);
        Route::get('/recipes/{id}', [RecipesController::class, 'show']);
        Route::get('/recipes/mealtype/{mealtype}', [RecipesController::class, 'countNumberOfMealType']);
        Route::post('/recipes', [RecipesController::class, 'store']);
        Route::patch('/recipes/{id}', [RecipesController::class, 'update']);
        Route::delete('/recipes/{id}', [RecipesController::class, 'destroy']);
    }
);

// Food
Route::prefix('v1')->group(
    function () {
        Route::get('/food/{id}', [FoodController::class, 'show']);
        Route::post('/food', [FoodController::class, 'store']);
        Route::patch('/food/{id}', [FoodController::class, 'update']);
        Route::delete('/food/{id}', [FoodController::class, 'destroy']);
        Route::get('/query/food/{date}', [FoodController::class, 'getExpireByDate']);
        Route::get('/food/shelf/{shelfid}', [FoodController::class, 'getFoodOnShelf']);
        Route::get('/food/container/{containerid}/{globalid}', [FoodController::class, 'countFoodInContainer']);
    }
);

//Container
Route::prefix('v1')->group(
    function () {
        Route::get('/container/{id}', [ContainerController::class, 'show']);
        Route::post('/container', [ContainerController::class, 'store']);
        Route::delete('/container', [ContainerController::class, 'destroy']);
        Route::patch('/container', [ContainerController::class, 'update']);
    }
);

//Route::get('/fridge', [FridgeController::class, 'show']);
Route::prefix('v1')->group(
    function () {
        Route::get('/fridge/{id}', [FridgeController::class, 'show']);
        Route::post('/fridge', [FridgeController::class, 'store']);
        Route::delete('/fridge', [FridgeController::class, 'destroy']);
        Route::patch('/fridge', [FridgeController::class, 'update']);
        Route::get('/fridge/{id}/freezer', [FridgeController::class, 'getFreezer']);
        Route::get('/fridge/{id}/shelves', [FridgeController::class, 'getShelves']);
    }
);
//Route::get('/freezer', [FreezerController::class, 'freeze']);
Route::prefix('v1')->group(
    function () {
        Route::get('/freezer/{id}', [FreezerController::class, 'show']);
        Route::post('/freezer', [FreezerController::class, 'store']);
        Route::delete('/freezer', [FreezerController::class, 'destroy']);
        Route::patch('/freezer', [FreezerController::class, 'update']);
        Route::get('/freezer/{id}/shelves', [FreezerController::class, 'getShelves']);
    }
);

//Shelf
Route::prefix('v1')->group(
    function () {
        Route::get('/shelf/{id}', [ShelfController::class, 'show']);
        Route::get('/shelf/{shelfId}/users', [UserShelvesController::class, 'shelfOwners']);
        Route::post('/shelf', [ShelfController::class, 'store']);
        Route::delete('/shelf', [ShelfController::class, 'destroy']);
        Route::patch('/shelf', [ShelfController::class, 'update']);
    }
);

// Stores
Route::prefix('v1')->group(
    function () {
        Route::post('/stores', [StoreController::class, 'store']);
        Route::get('/stores/{id}', [StoreController::class, 'show']);
        Route::patch('/stores/{id}', [StoreController::class, 'update']);
        Route::delete('/stores/{id}', [StoreController::class, 'destroy']);
        Route::get('/stores', [StoreController::class, 'getAll']);
        Route::get('/stores/foodtype/{id}', [StoreController::class, 'getStoreFromGlobalID']);
    }
);

// Food Promotions
Route::prefix('v1')->group(
    function () {
        Route::get('/food-promotions', [FoodPromotionsController::class, 'index']);
        Route::get('/food-promotions/{id}', [FoodPromotionsController::class, 'show']);
        Route::get('/food-promotions/find/maxDiscount', [FoodPromotionsController::class, 'findMaxDiscount']);
        Route::post('/food-promotions', [FoodPromotionsController::class, 'store']);
        Route::patch('/food-promotions/{id}', [FoodPromotionsController::class, 'update']);
        Route::delete('/food-promotions/{id}', [FoodPromotionsController::class, 'destroy']);
    }
);
