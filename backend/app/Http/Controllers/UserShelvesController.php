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
            return new JsonResponse(['error' => 'User not found'], 404);
        }

        return new JsonResponse($data);
    }

    /**
     * Get all distinct users who own at least one shelf in a container.
     *
     * @example GET /api/v1/containers/7/shelf-owners
     */
    public function containerShelfOwners(int $containerId): JsonResponse
    {
        $data = DB::select(
            'SELECT DISTINCT u.userid, u.username, u.color
            FROM users u
            JOIN ownsshelf o ON u.userid = o.userid
            WHERE o.containerid = ?',
            [$containerId]
        );

        if (count($data) === 0) {
            return new JsonResponse(['error' => 'No owners found for this container'], 404);
        }

        return new JsonResponse($data);
    }

    /**
     * Get all users who own a specific shelf.
     *
     * @example GET /api/v1/shelf/3/users?containerid=7
     */
    public function shelfOwners(Request $request, int $shelfId): JsonResponse
    {
        $containerId = (int) $request->query('containerid');

        $data = DB::select(
            'SELECT u.userid, u.username, u.color
            FROM users u
            JOIN ownsshelf o ON u.userid = o.userid
            WHERE o.shelfid = ? AND o.containerid = ?',
            [$shelfId, $containerId]
        );

        if (count($data) === 0) {
            return new JsonResponse(['error' => 'No owners found for this shelf'], 404);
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

    /**
     * Remove a user's ownership of a shelf.
     *
     * @example DELETE /api/v1/users/shelves
     * @example {"shelfid": 3, "containerid": 7, "userid": 2}
     */
    public function destroy(Request $request): JsonResponse
    {
        $shelfId = (int) $request->input('shelfid');
        $containerId = (int) $request->input('containerid');
        $userId = (int) $request->input('userid');

        $deleted = DB::table('ownsshelf')
            ->where('shelfid', $shelfId)
            ->where('containerid', $containerId)
            ->where('userid', $userId)
            ->delete();

        if ($deleted === 0) {
            return new JsonResponse(['error' => 'Ownership record not found'], 404);
        }

        return new JsonResponse(['message' => 'Ownership removed']);
    }
}
