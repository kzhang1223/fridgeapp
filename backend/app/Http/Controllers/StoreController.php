<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class StoreController extends Controller
{
    /** Get store from storeid
     * 
     * If no store is found, return with 404 
     * else return with 200 response with store data
     * 
     * @param int $id The storeid
     * @return JsonResponse A JSON object of store's data 
     * @example GET /api/v1/stores/{name}/{address}
     */
    public function show(string $name, string $address): JsonResponse
    {
        $data = DB::select(
            'SELECT *
                FROM Stores WHERE name = ? AND address = ?',
            [$name, $address]
        );

        if (count($data) !== 1) {
            return new JsonResponse(["error" => "Store not found"], 404);
        }

        return new JsonResponse($data);
    }

    /**
     * Add store to the database.
     */
    public function store(Request $request): JsonResponse
    {
        $name = $request->input('name');
        $address = $request->input('address');
        $hours = $request->input('hours');
        $distance = $request->input('distance');
        $type = $request->input('type');

        try {
            DB::insert(
                'INSERT INTO stores (name, address, hours, distance, type) 
                VALUES (?, ?, ?, ?, ?)', 
                [$name, $address, $hours, $distance, $type]
            );
        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()]);
        }
        return new JsonResponse(['message' => 'Successfully created store']);
    }

    /** Updates store based on given request, name and address
      * only updates hours, distance, type
      */
    public function update(Request $request, string $name, string $address): JsonResponse
    {
        $hours = $request->input('hours');
        $distance = $request->input('distance');
        $type = $request->input('type');

        try {
            if ($hours !== null) {
                DB::update('UPDATE stores SET hours = ? WHERE name = ? AND address = ?', [$hours, $name, $address]);
            }
            if ($distance !== null) {
                DB::update('UPDATE stores SET distance = ? WHERE name = ? AND address = ?', [$distance, $name, $address]);
            }
            if ($type !== null) {
                DB::update('UPDATE stores SET type = ? WHERE name = ? AND address = ?', [$type, $name, $address]);
            }
        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()]);
        }
        return new JsonResponse(['message' => 'Successfully updated store']);
    }

    /** 
     * Deletes stores given name and address
     */
    public function destroy(string $name, string $address): JsonResponse
    {
        try {
            DB::delete('DELETE FROM stores WHERE name = ? AND address = ?', [$name, $address]);
        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()]);
        }
        return new JsonResponse(['message' => 'Successfully deleted store']);
    }
}
