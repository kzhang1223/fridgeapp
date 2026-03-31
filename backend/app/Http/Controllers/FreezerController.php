<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FreezerController extends Controller
{
    /** Get freezer from freezerid
     * 
     * If no user is found, return with 404 
     * If in invalid format, throw 500 error
     * else return with 200 response with freezer data
     * 
     * @param int $id The id of the freezer
     * @return JsonResponse A JSON object of freezer's data 
     * @example GET /api/v2/freezer/1
     */

     public function show(int $id): JsonResponse
     {
        //check to make sure id exists
        $idResult = $this->checkID($id);
        if ($idResult !== true) {
            return $idResult;
        } 

         $data = DB::select(
             'SELECT ContainerID
                 FROM Freezer WHERE ContainerID = ?',
             [$id]
         );
 
         if (count($data) !== 1) {
             return new JsonResponse(["error" => "Container not found"], 404);
         }
 
         return new JsonResponse($data);
     }


     /** Creates a new freezer based off containerID
     * 
     * REQUIRES: containerID to already exist and not already used
     * @example `{"containerID": 4}`
     * @example POST /api/v1/freezer
     */
    public function store(Request $request): JsonResponse
    {
        $containerID = $request->input('containerid');
        $idResult = $this->checkID($containerID);
        $freezerResult = $this->checkIfFreezerAlreadyUsingContainerID($containerID);
        $fridgeResult = $this->checkIfFridgeAlreadyUsingContainerID($containerID);
        if ($idResult !== true) {
            return $idResult;
        } else if ($freezerResult !== true) {
            return $freezerResult;
        } else if ($fridgeResult !== true) {
            return $fridgeResult;
        }
        //check to make sure parent exists
         if (DB::table('container')
                ->where('containerid', '=', $containerID)
                ->exists()) {
                    //creates entry if no id given
                    DB::table('freezer')->insert(
                        [
                            'containerid' => $containerID
                        ]);
                    $data = DB::select(
                        'SELECT ContainerID
                        FROM Freezer WHERE ContainerID = ?',
                        [$containerID]
                        );
                } else {
                    return new JsonResponse(["error" => "ContainerID doesn't exist yet"], 404);
                }
        
        //
        return new JsonResponse($data, 201);
    }

    /** Deletes a freezer based off containerid
     * 
     * @example '{"containerid": 11}'
     * @example DELETE http://localhost:8000/api/v1/freezer
     * 
     * return with 200 response
     * else throw 404 User not found
     */

     public function destroy(Request $request): JsonResponse
     {
        $containerID = $request->input('containerid');
        $idResult = $this->checkID($containerID);
        if ($idResult !== true) {
            return $idResult;
        } 
        DB::table('freezer')->where('containerid', '=', $containerID)->delete();

        return new JsonResponse("freezer with ContainerID: " . $containerID . " is deleted");
     }

     /** Updates freezer based off new JSON
      * No actual update since freezer has no extra attributes
      * @example '{}
      * @example PATCH http://localhost:8000/api/v1/freezer
      */

      public function update(Request $request): JsonResponse
    {
        $containerID = $request->input('containerid');
        $idResult = $this->checkID($containerID);
        if ($idResult !== true) {
            return $idResult;
        } 

        DB::table('freezer')
            ->where('containerid', $containerID)
            ->update([
                'containerid' => $containerID
        ]);

        $data = DB::select(
            'SELECT ContainerID
            FROM freezer WHERE ContainerID = ?',
            [$containerID]
            );

        return new JsonResponse($data);
    }

    /**
     * Get all shelves belonging to a specific freezer.
     *
     * @param  int  $id  The freezer's ContainerID
     * @return JsonResponse Array of objects with FreezerID and shelfid
     */
    public function getShelves(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT fz.ContainerID as FreezerID, o.shelfid
            FROM ownsshelf o, freezer fz
            WHERE o.containerid = fz.ContainerID
            AND fz.ContainerID = ?',
            [$id]
        );

        if (count($data) === 0) {
            return new JsonResponse(['error' => 'No shelves found for freezer'], 404);
        }

        return new JsonResponse($data);
    }

     /**
      * helper functions below
      */

     private function checkID(int $id): JsonResponse | bool {
        if (!DB::table('container')
                ->where('containerid', '=', $id)
                ->exists()) {
                    return new JsonResponse(["error" => "ContainerID doesn't exist in Container"], 404);
                } else {
                    return true;
                }
     }

     private function checkIfFridgeAlreadyUsingContainerID(int $id): JsonResponse | bool {
        if (DB::table('fridge')
        ->where('containerid', '=', $id)
        ->exists()) {
            return new JsonResponse(["error" => "Fridge already using containerID"], 400);
        } else {
            return true;
        }
     }

     private function checkIfFreezerAlreadyUsingContainerID(int $id): JsonResponse | bool {
        if (DB::table('freezer')
        ->where('containerid', '=', $id)
        ->exists()) {
            return new JsonResponse(["error" => "Freezer already using containerID"], 400);
        } else {
            return true;
        }
     }
}
