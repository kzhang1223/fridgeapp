<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class UserShelvesController extends Controller
{
    /**
     * Get all shelves owned by a specific user.
     *
     * @param  int  $id  The UserID
     * @return JsonResponse Array of shelf objects
     */
    public function show(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT o.shelfid,
                o.containerid,
                o.userid,
                s.shelfsize,
                s.datelastcleaned,
                s.isshared
            FROM shelf s,
                users u,
                ownsshelf o,
                container c
            WHERE o.userid = u.userid
                AND o.containerid = c.containerid
                AND o.ShelfID = s.ShelfID
                AND u.userid = ?',
            [$id]
        );

        if (count($data) === 0) {
            return new JsonResponse(['error' => 'No shelves found for user'], 404);
        }

        return new JsonResponse($data);
    }
}
