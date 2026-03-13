<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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
    // TODO
    public function index(Request $request): JsonResponse
    {
        $ids = $request->query('ids');
        $usernames = $request->query('usernames');

        return new JsonResponse(["username" => $usernames, "ids" => $ids]); // stub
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
    // TODO
    public function show(int $id): JsonResponse
    {
        return new JsonResponse(["id" => $id]); // stub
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
}
