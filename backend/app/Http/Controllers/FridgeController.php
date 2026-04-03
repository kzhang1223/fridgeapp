<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FridgeController extends Controller
{

    /** Get fridge from fridgeid
     * 
     * If no user is found, return with 404 
     * If in invalid format, throw 500 error
     * else return with 200 response with fridge data
     * 
     * @param int $id The id of the fridge
     * @return JsonResponse A JSON object of fridge's data 
     * @example GET /api/v2/fridge/1
     */

     public function show(int $id): JsonResponse
     {
        //check to make sure id exists
        $idResult = $this->checkID($id);
        if ($idResult !== true) {
            return $idResult;
        } 
         $data = DB::select(
             'SELECT ContainerID,
                 LastDateWaterFilterSwapped
                 FROM Fridge WHERE ContainerID = ?',
             [$id]
         );
 
         if (count($data) !== 1) {
             return new JsonResponse(["error" => "Container not found"], 404);
         }
 
         return new JsonResponse($data);
     }


     /** Creates a new fridge based off containerID
     * 
     * REQUIRES: containerID to already exist and not already used
     * @example `{"containerID": 4, 
     * "lastdatewaterfilterswapped": "2026-01-03"}`
     * @example POST /api/v1/fridge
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
                    DB::table('fridge')->insert(
                        [
                            'containerid' => $containerID,
                            'lastdatewaterfilterswapped' => $request->input('lastdatewaterfilterswapped'),
                        ]);
                    $data = DB::select(
                        'SELECT ContainerID,
                        LastDateWaterFilterSwapped
                        FROM Fridge WHERE ContainerID = ?',
                        [$containerID]
                        );
                } else {
                    return new JsonResponse(["error" => "ContainerID doesn't exist yet"], 404);
                }
        
        //
        return new JsonResponse($data, 201);
    }

    /** Deletes a fridge based off containerid
     * 
     * @example '{"containerid": 11}'
     * @example DELETE http://localhost:8000/api/v1/fridge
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
        DB::table('fridge')->where('containerid', '=', $containerID)->delete();

        return new JsonResponse("Fridge with ContainerID: " . $containerID . " is deleted");
     }

     /** Updates fridge based off new JSON
      * @example '{"containerid": 15,"lastdatewaterfilterswapped": "2026-02-04"}
      * @example PATCH http://localhost:8000/api/v1/container
      */

      public function update(Request $request): JsonResponse
    {
        $containerID = $request->input('containerid');
        $idResult = $this->checkID($containerID);
        if ($idResult !== true) {
            return $idResult;
        } 
        DB::table('fridge')
            ->where('containerid', $containerID)
            ->update([
                'lastdatewaterfilterswapped' => $request->input('lastdatewaterfilterswapped')
        ]);

        $data = DB::select(
            'SELECT ContainerID,
            LastDateWaterFilterSwapped
            FROM Fridge WHERE ContainerID = ?',
            [$containerID]
            );

        return new JsonResponse($data);
    }

    /**
     * Get the freezer associated with a specific fridge (if any).
     *
     * @param  int  $id  The fridge's ContainerID
     * @return JsonResponse Object with FreezerID
     */
    public function getFreezer(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT fz.ContainerID as FreezerID
            FROM FridgeGroup fg,
                Fridge fd,
                Freezer fz
            WHERE fg.FridgeID = fd.ContainerID
                AND fg.FreezerID = fz.ContainerID
                AND fd.ContainerID = ?',
            [$id]
        );

        if (count($data) === 0) {
            return new JsonResponse(['error' => 'No freezer found for fridge'], 404);
        }

        return new JsonResponse($data);
    }

    /**
     * Get all shelves belonging to a specific fridge.
     *
     * This endpoint also works for freezers.
     * 
     * @param  int  $id  The fridge's ContainerID
     * @return JsonResponse Array of objects with FridgeID and shelfid
     */
    public function getShelves(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT c.ContainerID as FridgeID, s.shelfid
            FROM shelf s, container c
            WHERE s.containerid = c.ContainerID
            AND c.ContainerID = ?',
            [$id]
        );

        if (count($data) === 0) {
            return new JsonResponse(['error' => 'No shelves found for fridge'], 404);
        }

        return new JsonResponse($data);
    }

    /**
     * helper functions below
     */
    private function checkID(int $id): JsonResponse|bool
    {
        if (! DB::table('container')
            ->where('containerid', '=', $id)
            ->exists()) {
            return new JsonResponse(['error' => "ContainerID doesn't exist in Container"], 404);
        } else {
            return true;
        }
    }

    private function checkIfFridgeAlreadyUsingContainerID(int $id): JsonResponse|bool
    {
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
