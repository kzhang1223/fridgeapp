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
     * @example GET /api/v1/stores/{id}
     */
    public function show(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT *
                FROM Stores WHERE storeID = ?',
            [$id]
        );

        if (count($data) !== 1) {
            return new JsonResponse(["error" => "Store not found"], 404);
        }

        return new JsonResponse($data);
    }

    public function getStoreFromGlobalID(int $id): JsonResponse 
    {
        $data = DB::select(
            'SELECT *
                FROM Stores s, SellFood sf WHERE s.storeID = sf.storeid AND sf.globalid = ?',
            [$id]
        );

        if (count($data) < 0) {
            return new JsonResponse(["error" => "Stores not found"], 404);
        }

        return new JsonResponse($data);
    }
    
    public function getAll(): JsonResponse
    {
        $data = DB::select(
            'SELECT *
                FROM stores'
        );

        if (count($data) <= 0) {
            return new JsonResponse(["error" => "No stores found"], 404);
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
        $type = $request->input('type');

        try {
            DB::insert(
                'INSERT INTO stores (name, address, hours, type) 
                VALUES (?, ?, ?, ?)', 
                [$name, $address, $hours, $type]
            );
        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()]);
        }
        return new JsonResponse(['message' => 'Successfully created store']);
    }

    /** Updates store based on given request, storeID
      * only updates  name, address, hours, type
      */
    public function update(Request $request, int $id): JsonResponse
    {
        $name = $request->input('name');
        $address = $request->input('address');
        $hours = $request->input('hours');
        $type = $request->input('type');

        try {
            if ($name !== null) {
                DB::update('UPDATE stores SET name = ? WHERE storeID = ?', [$name, $id]);
            }
            if ($address !== null) {
                DB::update('UPDATE stores SET address = ? WHERE storeID = ?', [$address, $id]);
            }
            if ($hours !== null) {
                DB::update('UPDATE stores SET hours = ? WHERE storeID = ?', [$hours, $id]);
            }
            if ($type !== null) {
                DB::update('UPDATE stores SET type = ? WHERE storeID = ?', [$type, $id]);
            }
        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()]);
        }
        return new JsonResponse(['message' => 'Successfully updated store']);
    }

    /** 
     * Deletes stores given storeID
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            DB::delete('DELETE FROM stores WHERE storeID = ?', [$id]);
        } catch (\Exception $e) {
            return new JsonResponse(['error' => $e->getMessage()]);
        }
        return new JsonResponse(['message' => 'Successfully deleted store']);
    }
}
