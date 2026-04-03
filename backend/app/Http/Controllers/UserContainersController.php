<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUserContainerRequest;
use App\Actions\CreateShelfOwnedByUser;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class UserContainersController extends Controller
{
    public function __construct(
        private readonly CreateShelfOwnedByUser $createShelfOwnedByUser,
    ) {}

    /**
     * Create a new fridge (and optional paired freezer) for a user as a FridgeGroup.
     *
     * The user identified by {id} must already exist in the Users table.
     *
     * @param  Request  $request  http request
     * @param  int  $id  The UserID from the route
     * @return JsonResponse 201 with fridge and optional freezer data, or 404 if user not found
     *
     * @example POST /api/v1/users/3/containers
     * @example Body: {"fridge":{"name":"My Fridge","temperature":4},"freezer":{"name":"My Freezer","temperature":-18}}
     */
    public function store(Request $request, int $id): JsonResponse
    {
        $userExists = DB::table('users')->where('userid', $id)->exists();
        if (! $userExists) {
            return new JsonResponse(['error' => 'User not found'], 404);
        }

        $fridgeInput = $request->input('fridge');
        $freezerInput = $request->input('freezer');
        $hasFreezer = ! empty($freezerInput);

        $result = DB::transaction(function () use ($fridgeInput, $freezerInput, $hasFreezer, $id): array {

            $fridgeContainerId = DB::table('container')->insertGetId([
                'name' => $fridgeInput['name'],
                'temperature' => $fridgeInput['temperature'],
                'datelastcleaned' => $fridgeInput['datelastcleaned'] ?? '1999-01-01',
                'containertype' => 'Fridge',
            ], 'containerid');

            DB::table('fridge')->insert([
                'containerid' => $fridgeContainerId,
                'lastdatewaterfilterswapped' => $fridgeInput['lastdatewaterfilterswapped'] ?? '1999-01-01',
            ]);

            $fridgeShelfId = $this->createShelfOwnedByUser->execute($fridgeContainerId, $id);

            $freezerContainerId = null;
            $freezerShelfId = null;

            if ($hasFreezer) {

                $freezerContainerId = DB::table('container')->insertGetId([
                    'name' => $freezerInput['name'],
                    'temperature' => $freezerInput['temperature'],
                    'datelastcleaned' => $freezerInput['datelastcleaned'] ?? null,
                    'containertype' => 'Freezer',
                ], 'containerid');

                DB::table('freezer')->insert([
                    'containerid' => $freezerContainerId,
                ]);

                $freezerShelfId = $this->createShelfOwnedByUser->execute($freezerContainerId, $id);
            }

            DB::table('fridgegroup')->insert([
                'fridgeid' => $fridgeContainerId,
                'freezerid' => $freezerContainerId,
            ]);

            return [
                'fridgeContainerId' => $fridgeContainerId,
                'freezerContainerId' => $freezerContainerId,
                'fridgeShelfId' => $fridgeShelfId,
                'freezerShelfId' => $freezerShelfId,
            ];
        });

        $fridge = DB::select(
            'SELECT c.ContainerID, c.Name, c.Temperature, c.DateLastCleaned, c.ContainerType,
                    f.LastDateWaterFilterSwapped
             FROM container c
             JOIN fridge f ON f.containerid = c.containerid
             WHERE c.containerid = ?',
            [$result['fridgeContainerId']]
        )[0];

        $freezer = null;
        if ($result['freezerContainerId'] !== null) {
            $freezer = DB::select(
                'SELECT c.ContainerID, c.Name, c.Temperature, c.DateLastCleaned, c.ContainerType
                 FROM container c
                 WHERE c.containerid = ?',
                [$result['freezerContainerId']]
            )[0];
        }

        return new JsonResponse([
            'fridge' => $fridge,
            'freezer' => $freezer,
            'fridgeShelfId' => $result['fridgeShelfId'],
            'freezerShelfId' => $result['freezerShelfId'],
        ], 201);
    }
}
