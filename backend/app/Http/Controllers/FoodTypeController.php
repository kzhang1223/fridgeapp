<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
class FoodTypeController extends Controller
{
    public function getStores(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT DISTINCT s.name
                FROM stores s, sellfood sf, food2 f2
                WHERE sf.name = s.name AND sf.globalid = ?',
                [$id]
        );

        if (count($data) <= 0) {
            return new JsonResponse(["error" => "No stores found"], 404);
        }

        return new JsonResponse($data);
    }

    /**
     * Add foodtype to the database.
     */
    function store(Request $request): JsonResponse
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
            return new JsonResponse(['error' => $e->getMessage()]);
            return new JsonResponse(['error' => $e->getMessage()]);
        }
        return new JsonResponse(['message' => 'Successfully created food type']);
    }

    /** Get all the names from foodtype
     * 
     * If no names are found, return with 404 
     * else return with 200 response with name data
     * 
     */
    function getAll(): JsonResponse
    {
        $data = DB::select(
            'SELECT name, globalid
                FROM foodType'
        );

        if (count($data) <= 0) {
            return new JsonResponse(["error" => "No food found"], 404);
        }

        return new JsonResponse($data);
    }

    /** Get globalid from foodtype
     * 
     * If no globalid is found, return with 404 
     * else return with 200 response with globalid data
     * 
     */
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


    /** Get foodtype from globalid
     * 
     * If no foodtype is found, return with 404 
     * else return with 200 response with foodtype data
     * 
     */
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

    /** Updates foodtype based on given request and globalid
      * only updates name, category and isperishable
      */
    function update(Request $request, int $id): JsonResponse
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
            return new JsonResponse(['error' => $e->getMessage()]);
        }
        return new JsonResponse(['message' => 'Successfully updated food type']);
    }

    /** Deletes foodtype given globalid
      */
    function destroy(int $id): JsonResponse
    {
        try {
            DB::delete('DELETE FROM foodType WHERE globalid = ?', [$id]);
        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()]);
        }
        return new JsonResponse(['message' => 'Successfully deleted food type']);
    }
}
