<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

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

    /** 
     * Get all users who own all shelves in that container
     * 
     * 
     * 
     * @param int $containerid The id of a container
     * @return JsonResponse A JSON object of userIDs
     * @example 
     * @example GET http://localhost:8000/api/v1/users/7/allshelves
     * https://www.geeksforgeeks.org/sql/sql-division/
     */
    public function usersWhoOwnAllShelves(int $containerid): JsonResponse
    {
        $data = DB::select(
       'SELECT u.UserID, u.username
       FROM Users u
       WHERE NOT EXISTS (
                SELECT s.ShelfID
                FROM Shelf s
                WHERE s.ContainerID = ? AND NOT EXISTS (
                    SELECT o.UserID
                    FROM ownsshelf o
                    WHERE o.UserID = u.UserID AND s.shelfid = o.shelfid
                )
            )',
            [$containerid]
        );

        if (count($data) < 1) {
            return new JsonResponse(["error" => "User not found"], 404);
        }

        return new JsonResponse($data);
    }

    /** adds user to shelf
     * 
     * REQUIRES: containerID,shelfid,userid to already exist 
     * @example `{"shelfid":4, "containerID": 7, 
     * "userid": 3}`
     * @example POST /api/v1/fridge
     */
    public function store(Request $request): JsonResponse
    {
        $containerID = $request->input('containerid');
        $shelfID = $request->input('shelfid');
        $userID = $request->input('userid');
        if (DB::table('shelf')//check if shelf exists yet
                ->where('shelfid', '=', $shelfID)
                ->exists()){}
        else {
            return new JsonResponse(["error" => "ShelfID doesn't exist yet"], 404);
        }

        if (DB::table('users')//check if user exists yet
                ->where('userid', '=', $userID)
                ->exists()){}
        else {
            return new JsonResponse(["error" => "ShelfID doesn't exist yet"], 404);
        }
        //check to make sure parent exists
         if (DB::table('container')
                ->where('containerid', '=', $containerID)
                ->exists()) {
                    //creates entry if no id given
                    DB::table('ownsshelf')->insert(
                        [
                            'containerid' => $containerID,
                            'shelfid' => $shelfID,
                            'userid' => $userID,
                        ]);
                    $data = DB::select(
                        'SELECT ShelfID, ContainerID, UserID
                        FROM OwnsShelf WHERE ContainerID = ?',
                        [$containerID]
                        );
                } else {
                    return new JsonResponse(["error" => "ContainerID doesn't exist yet"], 404);
                }
        
        //
        return new JsonResponse($data, 201);
    }
}
