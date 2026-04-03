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
    public function getId($username): JsonResponse
    {
        $data = DB::select(
            'SELECT UserID,
                Color,
                Username,
                FirstName,
                LastName,
                Address 
                FROM Users WHERE username = ?',
            [$username]
        );

        if (count($data) !== 1) {
            return new JsonResponse(["error" => "User not found"], 404);
        }

        return new JsonResponse($data);
    }

    /** 
     * Get user(s) from database based off filter inputs
     * 
     * If no user is found, return a 404 response with the error message "User not found".
     * If id is in an invalid format Laravel will throw 500 error.
     * Else return a 200 response with the user data.
     * 
     * @param Request $request An HTTP request
     * @return JsonResponse A JSON object of user's data 
     * @example `{"filters": [{"attribute": "username","operator": "=","value": "alice"},{"attribute": "username","operator": "=","value": "bob","logic": "OR"}]}`
     * 
     * @example GET /api/v1/users/filter
     */
    public function FilterUsers(Request $request): JsonResponse
    {
        $filters = $request->input('filters', []);
        if (sizeof($filters) == 0) {
            return new JsonResponse(["error" => "no filters selected"], 404);
        }
        $query = DB::table('users');
        $num = 0;
        foreach ($filters as $filter) {//Attribute: USERID value: 1 logic: AND/OR operator: =
            $operator = "=";
            $attribute = $filter['attribute'];
            $value = $filter['value'];
            $logic = $filter['logic'] ?? 'AND';

            if ($num == 0) {
                $query->where($attribute, $operator, $value);
            } else {
                if ($logic == 'AND') {
                    $query->where($attribute, $operator, $value);
                } else if ($logic == 'OR'){
                    $query->orWhere($attribute, $operator, $value);
                } else {
                    return new JsonResponse(["error" => "logic isn't found"], 404);
                }
            }   
            $num++;
        }

        $result = $query->get();

        if (count($result) < 1) {
            return new JsonResponse(["error" => "User(s) not found"], 404);
        }

        return new JsonResponse($result);
    }


    /**
     * Add a user to the database.
     * 
     * Expects a JSON formatted request body.(Content-Type: application/json).
     * The expected request body fields are:
     * `color`, `username`, `firstName`,
     * `lastName`, and `address`.
     * 
     * `username` must be unique
     * `color` must be a valid hex code.
     * 
     * If required fields are not provided,
     * respond with a 400 Bad Request
     * with body {"error": "Missing required fields"}
     * 
     * If `username` is not unique,
     * Respond with a 409 Conflict
     * with body {"error": "Username is not available"}
     * 
     * If `color` is not a valid hex code,
     * Respond with a 400 Bad Request
     * with body {"error": "Color must be a valid hex code"}
     * 
     * If user is successfully added,
     * return 201 Created
     * with body {"userid": <userid>} where <userid> is the user id.
     * 
     * @example
     * Request Body:
     * {
     *    "color": "#FFFFFF",
     *    "firstName":"Ted",
     *    "lastName":"Jones",
     *    "username":"tjones123",
     *    "address":"123 Milky Way, Earth"
     * }
     * Response:
     * {
     *    "userid": 1
     * }
     * 
     */
    public function store(Request $request): JsonResponse
    {

        $UNIQUE_CONSTRAINT_VIOLATION = '23505';
        $CHECK_CONSTRAINT_VIOLATION = '23514';

        if (!$this->isRequiredFieldsProvided($request)) {
            return new JsonResponse(["error" => "Missing required fields"], 400);
        }

        if (!$this->isValidHexCode($request->string("color"))) {
            return new JsonResponse(["error" => "Color must be a valid hex code"], 400);
        }

        $color = $request->string("color");
        $username = $request->string("username");
        $firstName = $request->string("firstName");
        $lastName = $request->string("lastName");
        $address = $request->string("address");

        try {
            DB::insert(
                'INSERT INTO Users(color,
                            username,
                            firstName,
                            lastName,
                            address) VALUES (
                            ?,?,?,?,?
                            )',
                [$color, $username, $firstName, $lastName, $address]
            );
        } catch (\Exception $e) {
            if ($e->getCode() === $UNIQUE_CONSTRAINT_VIOLATION) {
                return new JsonResponse(["error" => "Username is not available"], 409);
            }

            if ($e->getCode() === $CHECK_CONSTRAINT_VIOLATION) {
                return new JsonResponse(["error" => "Color must be a valid hex code"], 400);
            }

            throw $e;
        }


        return new JsonResponse(DB::select('SELECT userid FROM Users WHERE username = ?', [$username])[0], 201);
    }

    /**
     * Partially update an existing user.
     *
     * The user is identified only by `{id}` in the URL; any `userid` (or similar) in the JSON body is ignored.
     * Accepts any non-empty subset of `color`, `username`, `firstName`, `lastName`, and `address` (camelCase keys).
     *
     * If `{id}` is not a valid integer (the route parameter cannot be resolved to `int`), Laravel may surface a framework error (e.g. HTTP 500).
     * If no user exists for `{id}`, respond with **404** and body `{"error": "User not found"}`.
     * If the JSON body is empty (`{}`), or contains no recognized updatable keys, respond with **400** and body `{"error": "No fields to update"}`.
     * If `color` is present and not a valid hex code, respond with **400** and body `{"error": "Color must be a valid hex code"}`.
     * If `username` is updated to a value already taken by another user, respond with **409** and body `{"error": "Username is not available"}`.
     * On success, respond with **200** and a JSON array containing exactly one object: the updated row from `Users`, with properties for `UserID`, `Color`, `Username`, `FirstName`, `LastName`, and `Address` (JSON keys follow the database driver, typically lowercase: `userid`, `color`, `username`, `firstname`, `lastname`, `address`).
     *
     * @param Request $request HTTP request with JSON body (fields to change only)
     * @param int $id User primary key from the route
     *
     * @example PATCH /api/v1/users/1
     * @example Request body: {"firstName": "Jane"}
     * @example Response body: `[{"userid":1,"color":"#000000","username":"JohnDoe","firstname":"John","lastname":"Doe","address":"555 2nd St, Anytown, USA"}]`
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $UNIQUE_CONSTRAINT_VIOLATION = '23505';
        $CHECK_CONSTRAINT_VIOLATION = '23514';

        $existing = DB::select(
            'SELECT UserID,
                Color,
                Username,
                FirstName,
                LastName,
                Address
                FROM Users WHERE userid = ?',
            [$id]
        );

        if (count($existing) !== 1) {
            return new JsonResponse(['error' => 'User not found'], 404);
        }

        $payload = $request->json()->all();
        $allowedKeys = ['color', 'username', 'firstName', 'lastName', 'address'];
        $updates = array_intersect_key($payload, array_flip($allowedKeys));

        if ($updates === []) {
            return new JsonResponse(['error' => 'No fields to update'], 400);
        }

        if (array_key_exists('color', $updates) && ! $this->isValidHexCode((string) $updates['color'])) {
            return new JsonResponse(['error' => 'Color must be a valid hex code'], 400);
        }

        $setFragments = [];
        $bindings = [];

        foreach ($allowedKeys as $key) {
            if (! array_key_exists($key, $updates)) {
                continue;
            }

            $setFragments[] = "{$key} = ?";
            $bindings[] = (string) $updates[$key];
        }

        $bindings[] = $id;
        
        try {
            DB::update(
                'UPDATE Users SET ' . implode(', ', $setFragments) . ' WHERE userid = ?',
                $bindings
            );
        } catch (\Exception $e) {
            if ($e->getCode() === $UNIQUE_CONSTRAINT_VIOLATION) {
                return new JsonResponse(['error' => 'Username is not available'], 409);
            }

            if ($e->getCode() === $CHECK_CONSTRAINT_VIOLATION) {
                return new JsonResponse(['error' => 'Color must be a valid hex code'], 400);
            }

            throw $e;
        }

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

        return new JsonResponse($data, 200);
    }

    /**
     * Delete a user from the database.
     *
     * The user is identified only by `{id}` in the URL path (`DELETE /api/v1/users/{id}`). The request body is not used to choose the row.
     *
     * If `{id}` is not a valid integer (the route parameter cannot be resolved to `int`), Laravel may throw a framework error (e.g. HTTP 500).
     *
     * If no row in `Users` matches `{id}`, respond with **404** Not Found and body `{"error": "User not found"}`.
     *
     * If a row is deleted, respond with **204** No Content and an empty response body.
     *
     * Any other database rows that reference this user may be removed or updated automatically according to foreign-key rules configured on those relationships (for example `ON DELETE CASCADE`).
     *
     * @param int $id Primary key of the user row to delete (`UserID` in `Users`)
     *
     * @example DELETE /api/v1/users/1
     */
    public function destroy(int $id): JsonResponse
    {
        $deleted = DB::delete('DELETE FROM Users WHERE userid = ?', [$id]);

        if ($deleted === 0) {
            return new JsonResponse(['error' => 'User not found'], 404);
        }

        return new JsonResponse(null, 204);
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

    private function isRequiredFieldsProvided(Request $request): bool
    {
        $color = (string) $request->string("color");
        $username = (string) $request->string("username");
        $firstName = (string) $request->string("firstName");
        $lastName = (string) $request->string("lastName");
        $address = (string) $request->string("address");

        return $color && $username && $firstName && $lastName && $address;
    }

    private function isValidHexCode(string $color): bool
    {
        return preg_match('/^#[a-f0-9A-F]{6}$/', $color);
    }
}
