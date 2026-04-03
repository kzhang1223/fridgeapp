<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class UserFridgesController extends Controller
{
    /**
     * Get all fridges that a specific user is part of.
     *
     * @param  int  $id  The UserID
     * @return JsonResponse Array of objects with FridgeID
     */
    public function show(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT DISTINCT fd.ContainerID as FridgeID, u.userid
            FROM fridge fd,
                users u,
                ownsshelf o
            WHERE o.userid = u.userid
                AND o.containerid = fd.ContainerID
                AND u.userid = ?',
            [$id]
        );

        if (count($data) === 0) {
            return new JsonResponse(['error' => 'No fridges found for user'], 404);
        }

        return new JsonResponse($data);
    }
}
