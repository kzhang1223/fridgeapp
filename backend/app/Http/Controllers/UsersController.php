<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class UsersController extends Controller
{
    /** 
     * Get users from database and return them.
     * 
     * Users or user to fetch can be specified by id, username, or ids array.
     * If `ids` is provided `id` and `username` are ignored.
     * If `id` is provided `username` is ignored.
     * 
     * @param Request $request An HTTP request
     * @return array An array of users
     * 
     * @example GET /api/users?id=1
     * @example GET /api/users?username=JohnDoe
     * @example GET /api/users?ids=[1,2,3]
     */
    // TODO
    public function show(Request $request): array
    {
        $id = $request->query('id');
        $ids = $request->query('ids');
        $username = $request->query('username');

        return ["id" => $id, "username" => $username, "ids" => $ids]; // stub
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
