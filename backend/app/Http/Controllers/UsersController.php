<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UsersController extends Controller
{
    /** 
     * Get users from database and return them.
     * 
     * Users to fetch can be specified by ids[] or usernames[].
     * If any `ids[]` are provided, all `usernames[]` are ignored.
     * 
     * If any user is not found, return a 404 response with the error message "User not found".
     * If no query parameters are provided, return all users (maximum 50).
     * If ids[], or usernames[] are in an invalid format, return a 400 response with the error message "Invalid query parameters".
     * Other invalid query parameters are ignored.
     * 
     * @param Request $request An HTTP request
     * @return JsonResponse An array of users
     * @example `[{id:1, username:'JohnDoe', color:'#000000', firstname:'John', lastname:'Doe', address:'555 2nd St, Anytown, USA'}]`
     * 
     * @example GET /api/v1/users?usernames[]=JohnDoe&usernames[]=JaneDoe
     * @example GET /api/v1/users?ids[]=1&ids[]=2&ids[]=3
     */
    public function index(Request $request): JsonResponse
    {
        $ids = $request->query('ids');
        $usernames = $request->query('usernames');

        $data = [];

        if ($ids) {
            $stringIds = implode(',', $ids);
            $sqlArray = "{{$stringIds}}";
            $data = DB::select(
                'SELECT UserID,
                    Color,
                    Username,
                    FirstName,
                    LastName,
                    Address 
                    FROM Users WHERE userid = ANY (?)',
                [$sqlArray]
            );

            if (count($data) !== count($ids)) {
                return new JsonResponse(["error" => "User not found"], 404);
            }
        } else if ($usernames) {
            $stringUsernames = implode(',', $usernames);
            $sqlArray = "{{$stringUsernames}}";
            $data = DB::select(
                'SELECT UserID,
                    Color,
                    Username,
                    FirstName,
                    LastName,
                    Address 
                    FROM Users WHERE username = ANY (?)',
                [$sqlArray]
            );

            if (count($data) !== count($usernames)) {
                return new JsonResponse(["error" => "User not found"], 404);
            }
        } else {
            $data = DB::select(
                'SELECT UserID,
                    Color,
                    Username,
                    FirstName,
                    LastName,
                    Address 
                    FROM Users
                    LIMIT 50'
            );
        }

        return new JsonResponse($data);
    }

    /** 
     * Get a user from database and return them.
     * 
     * User is specified by id
     * If no user is found, return a 404 response with the error message "User not found".
     * If id is in an invalid format Laravel will throw 500 error.
     * Else return a 200 response with the user data.
     * 
     * @param int $id The id of a user
     * @return JsonResponse A JSON object of user's data 
     * @example `{id:1, username:'JohnDoe', color:'#000000', firstname:'John', lastname:'Doe', address:'555 2nd St, Anytown, USA'}`
     * 
     * @example GET /api/v1/users/1
     */
    public function show(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT UserID,
                Color,
                Username,
                FirstName,
                LastName,
                Address 
                FROM Users WHERE userid = ?',
            [$id]
        );

        if (count($data) !== 1) {
            return new JsonResponse(["error" => "User not found"], 404);
        }

        return new JsonResponse($data);
    }

    public function store(Request $request): array
    {
        return ["id" => 1]; // stub
    }

    public function update(Request $request): array
    {
        return ["id" => 1]; // stub
    }

    public function destroy(Request $request): array
    {
        return ["id" => 1]; // stub
    }

    private function getUsersByUsernamesQuery(): string
    {
        return 'SELECT UserID,
                    Color,
                    Username,
                    FirstName,
                    LastName,
                    Address 
                FROM Users 
                WHERE username IN (?)';
    }
}
