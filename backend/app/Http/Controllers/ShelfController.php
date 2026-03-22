<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class ShelfController extends Controller
{
    /** Get shelf from shelfid
     * 
     * If no user is found, return with 404 
     * If in invalid format, throw 500 error
     * else return with 200 response with container data
     * 
     * @param int $id The id of the shelf
     * @return JsonResponse A JSON object of shelf's data 
     * @example GET /api/v2/shelf/1
     */

     public function show(int $id): JsonResponse
     {
        //check to make sure id exists
        if (!DB::table('shelf')
                ->where('shelfid', '=', $id)
                ->exists()) {
                    return new JsonResponse(["error" => "ShelfID doesn't exists"], 404);
                }

         $data = DB::select(
             'SELECT ShelfID,
                 ContainerID,
                 ShelfSize,
                 DateLastCleaned,
                 IsShared
                 FROM Shelf WHERE ShelfID = ?',
             [$id]
         );
 
         if (count($data) < 1) { //TODO: UPDATE WHEN SHELF TABLE IS UPDATED
             return new JsonResponse(["error" => "Shelf not found"], 404);
         }
 
         return new JsonResponse($data);
     }
 
     /** Creates a new shelf based off input
     * 
     * @example `{"containerid": 8,"datelastcleaned": "2026-01-02","isshared": "TRUE"}`
     * @example POST /api/v1/shelf
     */
    public function store(Request $request): JsonResponse
    {

        //creates entry if no id given
        $id = DB::table('shelf')->insertGetId(
            [
            'containerid' => $request->input('containerid'),
            'shelfsize' => $request->input('shelfsize'),
            'datelastcleaned' => $request->input('datelastcleaned'),
            'isshared' => $request->input('isshared'),
            ],
            'shelfid'
        );

        //selects the table
        $data = DB::select(
            'SELECT ShelfID,
                ContainerID,
                ShelfSize,
                DateLastCleaned,
                IsShared
                FROM Shelf WHERE ShelfID = ?',
            [$id]
        );
        //
        return new JsonResponse($data, 201);
    }

    /** Deletes a shelf based off shelfid
     * 
     * @example '{"shelfid": 2}'
     * @example DELETE http://localhost:8000/api/v1/shelf
     * 
     * return with 200 response
     * else throw 404 User not found
     */

     public function destroy(Request $request): JsonResponse
     {
        $shelfID = $request->input('shelfid');
        $deleted = DB::table('shelf')->where('shelfid', '=', $shelfID)->delete();

        if ($deleted) {
            return new JsonResponse("Shelf ID: " . $shelfID . " is deleted");
        } else {
            return new JsonResponse(["error" => "Shelf not found"], 404);
        }
     }

     /** Updates shelf based off new JSON
      * @example '{"containerid": 8,"datelastcleaned": "2026-01-02","isshared": "TRUE"}
      * @example PATCH http://localhost:8000/api/v1/shelf
      * can only update containerid, shelfsize, datelastcleaned, isshared
      */

      public function update(Request $request): JsonResponse
    {
        $shelfID = $request->input('shelfid');

        //if request has no containerID, search in table for matching container ID
        //requires UNIQUE shelfID
        $containerID = $request->input('containerid');
        if (!$containerID) {
            $containerID = DB::table('shelf')
                ->where('shelfid', $shelfID)
                ->value('containerid');
        }

        DB::table('shelf')
            ->where('shelfid', $shelfID)
            ->update([
                'containerid' => $containerID,
                'shelfsize' => $request->input('shelfsize'),
                'datelastcleaned' => $request->input('datelastcleaned'),
                'isshared' => $request->input('isshared'),
        ]);

        $data = DB::select(
            'SELECT ShelfID,
                ContainerID,
                ShelfSize,
                DateLastCleaned,
                IsShared
                FROM Shelf WHERE ShelfID = ?',
            [$shelfID]
        );

        return new JsonResponse($data);
    }
}
