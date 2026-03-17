<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContainerController extends Controller

{
    private string $URL_starter = 'http://example.com/';

    /** Get container from containerid
     * 
     * If no user is found, return with 404 
     * If in invalid format, throw 500 error
     * else return with 200 response with container data
     * 
     * @param int $id The id of the container
     * @return JsonResponse A JSON object of user's data 
     * @example GET /api/v2/container/1
     */

    public function show(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT ContainerID,
                URL,
                Name,
                DateLastCleaned,
                Temperature,
                ContainerType
                FROM Container WHERE ContainerID = ?',
            [$id]
        );

        if (count($data) !== 1) {
            return new JsonResponse(["error" => "Container not found"], 404);
        }

        return new JsonResponse($data);
    }

    /** Creates a new container based off input
     * 
     * @example `{datelastcleaned: '2026-02-04', 
     * temperature: 4, containertype: 'Fridge'}`
     * @example POST /api/v1/container
     */
    public function store(Request $request): JsonResponse
    {
        //get info
        $containerType = $request->input('containertype');

        //creates entry if no id given
        $id = DB::table('container')->insertGetId(
            [
            'name' => $request->input('name'),
            'datelastcleaned' => $request->input('datelastcleaned'),
            'temperature' => $request->input('temperature'),
            'containertype' => $containerType,
            ],
            'containerid'
        );

        //add unique URL
        $url = $this->URL_starter . $containerType . '/' . $id;

        DB::table('container')
            ->where('containerid', $id)
            ->update(['url' => $url]);

        //selects the table
        $data = DB::select(
            'SELECT ContainerID,
                URL,
                Name,
                DateLastCleaned,
                Temperature,
                ContainerType
                FROM Container WHERE ContainerID = ?',
            [$id]
        );
        //
        return new JsonResponse($data);
    }

    /** Deletes a container based off containerid
     * 
     * @example '{"containerid": 11,"name": "myFridge","temperature": 2,"containertype": "Fridge"}'
     * @example DELETE http://localhost:8000/api/v1/container
     * 
     * return with 200 response
     * else throw 404 User not found
     */

     public function destroy(Request $request): JsonResponse
     {
        $containerID = $request->input('containerid');
        $deleted = DB::table('container')->where('containerid', '=', $containerID)->delete();

        if ($deleted) {
            return new JsonResponse("Container ID: " . $containerID . " is deleted");
        } else {
            return new JsonResponse(["error" => "Container not found"], 404);
        }
     }

     /** Updates container based off new JSON
      * @example '{"containerid": 15,"name": "myFridge4","temperature": 2,"containertype": "Fridge"}
      * @example PATCH http://localhost:8000/api/v1/container
      * can only update name, datelastcleaned & temperature
      */

      public function update(Request $request): JsonResponse
    {
        $containerID = $request->input('containerid');

        DB::table('container')
            ->where('containerid', $containerID)
            ->update([
                'name' => $request->input('name'),
                'datelastcleaned' => $request->input('datelastcleaned'),
                'temperature' => $request->input('temperature'),
        ]);

        $data = DB::select(
            'SELECT ContainerID,
                URL,
                Name,
                DateLastCleaned,
                Temperature,
                ContainerType
                FROM Container WHERE ContainerID = ?',
            [$containerID]
        );

        return new JsonResponse($data);
    }
}
