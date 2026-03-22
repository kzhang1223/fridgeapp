<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
class FoodTypeController extends Controller
{
    function store(Request $request): array
    {
        $name = $request->input('name');
        $globalid = $request->input('globalid');
        $category = $request->input('category');
        $isperishable = $request->input('isperishable');
        try {
            DB::insert(
                'INSERT INTO foodType (name, globalid, category, isperishable) 
                VALUES (?, ?, ?, ?)', 
                [$name, $globalid, $category, $isperishable]
            );
        } catch (\Exception $e) {
            return ['error' => $e->getMessage()];
        }
        return ['message' => 'Successfully created food type'];
    }

    function getAll(): JsonResponse
    {
        $data = DB::select(
            'SELECT name
                FROM foodType'
        );

        if (count($data) <= 0) {
            return new JsonResponse(["error" => "No food found"], 404);
        }

        return new JsonResponse($data);
    }

    function getID(string $foodtype): JsonResponse 
    {
        $data = DB::select(
            'SELECT globalid
                FROM foodType WHERE name = ?',
            [$foodtype]
        );

        if (count($data) !== 1) {
            return new JsonResponse(["error" => "Food type not found"], 404);
        }

        return new JsonResponse($data);
    }

    function show(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT *
                FROM foodType WHERE globalid = ?',
            [$id]
        );

        if (count($data) !== 1) {
            return new JsonResponse(["error" => "Food not found"], 404);
        }

        return new JsonResponse($data);
    }

    function update(Request $request, int $id): array
    {
        $name = $request->input('name');
        $category = $request->input('category');
        $isperishable = $request->input('isperishable');
        try {
            if ($name !== null) {
                DB::update('UPDATE foodType SET name = ? WHERE globalid = ?', [$name, $id]);
            }
            if ($category !== null) {
                DB::update('UPDATE foodType SET category = ? WHERE globalid = ?', [$category, $id]);
            }
            if ($isperishable !== null) {
                DB::update('UPDATE foodType SET isperishable = ? WHERE globalid = ?', [$isperishable, $id]);
            }
            
        } catch (\Exception $e) {
            return ['error' => $e->getMessage()];
        }
        return ['message' => 'Successfully updated food type'];
    }
    function destroy(int $id)
    {
        try {
            DB::delete('DELETE FROM foodType WHERE globalid = ?', [$id]);
        } catch (\Exception $e) {
            return ['error' => $e->getMessage()];
        }
        return ['message' => 'Successfully deleted food type'];
    }
}
