<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;
use Illuminate\Support\Facades\DB;

class TestUsers extends TestCase
{
    use DatabaseTransactions;

    // ===============================
    // GET /api/v1/users
    // ===============================

    // GET /api/v1/users
    // Test the case where Users table is empty
    public function test_get_users_returns_empty_when_users_table_is_empty(): void
    {
        $response = $this->get('/api/v1/users');
        $response->assertExactJson([]);
    }

    // GET /api/v1/users
    // Test the case where Users table is not empty and returns all users
    public function test_get_users_returns_all_users_when_users_table_is_not_empty(): void
    {
        DB::table('users')->insert([
            ['username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA'],
            ['username' => 'janedoe456', 'color' => '#0000FF', 'firstname' => 'Jane', 'lastname' => 'Doe', 'address' => '456 Main St, Anytown, USA'],
        ]);

        $idJohn = DB::select('SELECT userid FROM users WHERE username = ?', ['johndoe123'])[0]->userid;
        $idJane = DB::select('SELECT userid FROM users WHERE username = ?', ['janedoe456'])[0]->userid;

        $expected = [
            ['userid' => $idJohn, 'username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA'],
            ['userid' => $idJane, 'username' => 'janedoe456', 'color' => '#0000FF', 'firstname' => 'Jane', 'lastname' => 'Doe', 'address' => '456 Main St, Anytown, USA'],
        ];

        $response = $this->get('/api/v1/users');

        $response->assertExactJson([
            ["userid" => $idJohn, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"],
            ["userid" => $idJane, "username" => "janedoe456", "color" => "#0000FF", "firstname" => "Jane", "lastname" => "Doe", "address" => "456 Main St, Anytown, USA"]
        ]);
    }

    // GET /api/v1/users?ids[]=1
    // Test the case where Users table is not empty 1 valid ids[] and returns the user
    public function test_get_users_returns_user_for_one_valid_id_filter(): void
    {
        DB::table('users')->insert([
            ['username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA'],
            ['username' => 'janedoe456', 'color' => '#0000FF', 'firstname' => 'Jane', 'lastname' => 'Doe', 'address' => '456 Main St, Anytown, USA'],
        ]);

        $idJohn = DB::select('SELECT userid FROM users WHERE username = ?', ['johndoe123'])[0]->userid;

        $response = $this->get("/api/v1/users?ids[]={$idJohn}");

        $response->assertJsonFragment(['userid' => $idJohn, 'username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA']);
    }

    // GET /api/v1/users?ids[]=1&ids[]=2
    // Test the case where Users table is not empty 2 valid ids[] and returns the users
    public function test_get_users_returns_users_for_two_valid_id_filters(): void
    {
        DB::table('users')->insert([
            ['username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA'],
            ['username' => 'janedoe456', 'color' => '#0000FF', 'firstname' => 'Jane', 'lastname' => 'Doe', 'address' => '456 Main St, Anytown, USA'],
        ]);

        $idJohn = DB::select('SELECT userid FROM users WHERE username = ?', ['johndoe123'])[0]->userid;
        $idJane = DB::select('SELECT userid FROM users WHERE username = ?', ['janedoe456'])[0]->userid;

        $response = $this->get("/api/v1/users?ids[]={$idJohn}&ids[]={$idJane}");

        $response->assertJsonFragment(
            ['userid' => $idJohn, 'username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA']
        );
        $response->assertJsonFragment(
            ['userid' => $idJane, 'username' => 'janedoe456', 'color' => '#0000FF', 'firstname' => 'Jane', 'lastname' => 'Doe', 'address' => '456 Main St, Anytown, USA']
        );
    }

    // GET /api/v1/users?ids[]=1&ids[]=2
    // Test the case where Users table is not empty 1 valid ids[] and 1 invalid ids[] and returns 404 error
    public function test_get_users_returns_404_for_mixed_valid_and_invalid_id_filters(): void
    {
        DB::table('users')->insert(
            ['username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA']
        );

        $validId = DB::select('SELECT userid FROM users WHERE username = ?', ['johndoe123'])[0]->userid;
        $invalidId = $validId + 1;

        $response = $this->get("/api/v1/users?ids[]={$validId}&ids[]={$invalidId}");

        $response->assertExactJson(['error' => 'User not found']);
        $response->assertStatus(404);
    }

    // GET /api/v1/users?usernames[]=johndoe123
    // Test the case where Users table is not empty 1 valid usernames[] and returns the user
    public function test_get_users_returns_user_for_one_valid_username_filter(): void
    {
        DB::table('users')->insert(['username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA']);

        $userId = DB::select('SELECT userid FROM users WHERE username = ?', ['johndoe123'])[0]->userid;

        $response = $this->get('/api/v1/users?usernames[]=johndoe123');

        $response->assertExactJson([['userid' => $userId, 'username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA']]);
    }

    // GET /api/v1/users?usernames[]=johndoe123&usernames[]=janedoe456
    // Test the case where Users table is not empty 2 valid usernames[] and returns the users
    public function test_get_users_returns_users_for_two_valid_username_filters(): void
    {
        DB::table('users')->insert([
            ['username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA'],
            ['username' => 'janedoe456', 'color' => '#0000FF', 'firstname' => 'Jane', 'lastname' => 'Doe', 'address' => '456 Main St, Anytown, USA'],
        ]);

        $idJohn = DB::select('SELECT userid FROM users WHERE username = ?', ['johndoe123'])[0]->userid;
        $idJane = DB::select('SELECT userid FROM users WHERE username = ?', ['janedoe456'])[0]->userid;

        $expected = [
            ['userid' => $idJohn, 'username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA'],
            ['userid' => $idJane, 'username' => 'janedoe456', 'color' => '#0000FF', 'firstname' => 'Jane', 'lastname' => 'Doe', 'address' => '456 Main St, Anytown, USA'],
        ];

        $response = $this->get('/api/v1/users?usernames[]=johndoe123&usernames[]=janedoe456');

        $response->assertExactJson([
            ["userid" => $idJohn, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"],
            ["userid" => $idJane, "username" => "janedoe456", "color" => "#0000FF", "firstname" => "Jane", "lastname" => "Doe", "address" => "456 Main St, Anytown, USA"]
        ]);
    }

    // GET /api/v1/users?usernames[]=johndoe123&usernames[]=janedoe456
    // Test the case where Users table is not empty 1 valid usernames[] and 1 invalid usernames[] and returns 404 error
    public function test_get_users_returns_404_for_mixed_valid_and_invalid_username_filters(): void
    {
        DB::table('users')->insert(
            ['username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA']
        );

        $response = $this->get('/api/v1/users?usernames[]=johndoe123&usernames[]=janedoe456');

        $response->assertExactJson(["error" => "User not found"]);
        $response->assertStatus(404);
    }

    // GET /api/v1/users?usernames[]=johndoe123&usernames[]=janedoe456
    // Test the case where Users table is not empty 1 valid usernames[] and 1 invalid usernames[] and returns 404 error
    public function test_get_users_returns_maximum_50_users(): void
    {
        for ($i = 0; $i < 51; $i++) {
            DB::table('users')->insert(
                ['username' => "username{$i}", 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA']
            );
        }

        $response = $this->get('/api/v1/users');

        $response->assertJsonCount(50);
    }

    // GET /api/v1/users?ids[]=1&ids[]=2
    // Test the case where Users table is not empty 2 valid ids[] and returns the users
    public function test_get_users_prioritises_ids_over_usernames_for_one_valid_ids_filter_and_one_valid_usernames_filter(): void
    {
        DB::table('users')->insert([
            ['username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA'],
            ['username' => 'janedoe456', 'color' => '#0000FF', 'firstname' => 'Jane', 'lastname' => 'Doe', 'address' => '456 Main St, Anytown, USA'],
        ]);

        $userIdJohn = DB::select('SELECT userid FROM users WHERE username = ?', ['johndoe123'])[0]->userid;

        $response = $this->get("/api/v1/users?ids[]={$userIdJohn}&usernames[]=janedoe456");

        $response->assertExactJson(
            [
                ["userid" => $userIdJohn, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]
            ]
        );
    }

    // GET /api/v1/users/{id}
    // Test the case where the user exists and returns the user
    public function test_get_user_by_id_returns_user_when_user_exists(): void
    {
        DB::table('users')->insert(
            ['username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA']
        );

        $userId = DB::select('SELECT userid FROM users WHERE username = ?', ['johndoe123'])[0]->userid;

        $response = $this->get("/api/v1/users/{$userId}");

        $response->assertExactJson([
            ['userid' => $userId, 'username' => 'johndoe123', 'color' => '#000000', 'firstname' => 'John', 'lastname' => 'Doe', 'address' => '123 Main St, Anytown, USA'],
        ]);
    }

    // GET /api/v1/users/{id}
    // Test the case where the user does not exist and returns a 404
    public function test_get_user_by_id_returns_404_when_user_does_not_exist(): void
    {
        $response = $this->get('/api/v1/users/555');

        $response->assertExactJson(
            ["error" => "User not found"]
        );

        $response->assertStatus(404);
    }

    // ===============================
    // POST /api/v1/users
    // ===============================

    // Test the case where the request body is valid and the user is added and response is status 201
    public function test_post_users_returns_201_when_request_body_is_valid(): void
    {

        $response = $this->post('/api/v1/users', [
            "color" => "#000000",
            "username" => "johndoe123",
            "firstName" => "John",
            "lastName" => "Doe",
            "address" => "123 Main St, Anytown, USA"
        ]);

        $userId = DB::select('SELECT userid FROM users WHERE username = ?', ['johndoe123'])[0]->userid;

        $user = DB::select('SELECT * FROM users WHERE username = ?', ['johndoe123'])[0];

        $this->assertSame(
            [
                "userid" => $userId,
                "color" => "#000000",
                "username" => "johndoe123",
                "firstname" => "John",
                "lastname" => "Doe",
                "address" => "123 Main St, Anytown, USA"
            ],
            (array) $user
        );

        $response->assertExactJson([
            "userid" => $userId
        ]);
        $response->assertStatus(201);
    }

    // Test the case where the request body has a missing fields and response is status 400
    public function test_post_users_returns_400_when_request_body_has_missing_fields(): void
    {
        $keys = [
            "color",
            "username",
            "firstName",
            "lastName",
            "address"
        ];

        // Test all relevant combinations of missing field keys
        foreach ($keys as $key) {

            $requestBody = [
                $keys[0] => "#ffffff",
                $keys[1] => "johndoe_no_{$key}",
                $keys[2] => "John",
                $keys[3] => "Doe",
                $keys[4] => "123 Main St, Anytown, USA"
            ];

            unset($requestBody[$key]);

            $response = $this->post('/api/v1/users', $requestBody);

            $response->assertStatus(400);
            $response->assertExactJson(["error" => "Missing required fields"]);
        }

        // Test all relevant combinations of null field values
        foreach ($keys as $key) {

            $requestBody = [
                $keys[0] => "#ffffff",
                $keys[1] => "johndoe_no_{$key}",
                $keys[2] => "John",
                $keys[3] => "Doe",
                $keys[4] => "123 Main St, Anytown, USA"
            ];

            $requestBody[$key] = null;

            $response = $this->post('/api/v1/users', $requestBody);

            $response->assertStatus(400);
            $response->assertExactJson(["error" => "Missing required fields"]);
        }

        // Test all relevant combinations of empty field values
        foreach ($keys as $key) {

            $requestBody = [
                $keys[0] => "#ffffff",
                $keys[1] => "johndoe_no_{$key}",
                $keys[2] => "John",
                $keys[3] => "Doe",
                $keys[4] => "123 Main St, Anytown, USA"
            ];

            $requestBody[$key] = "";

            $response = $this->post('/api/v1/users', $requestBody);

            $response->assertStatus(400);
            $response->assertExactJson(["error" => "Missing required fields"]);
        }
    }

    // Test the case where username is not unique and response is status 409
    function test_post_users_returns_409_when_username_is_not_unique(): void
    {
        DB::table('users')->insert(["username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]);

        $response = $this->post('/api/v1/users', [
            "color" => "#000000",
            "username" => "johndoe123",
            "firstName" => "John",
            "lastName" => "Doe",
            "address" => "123 Main St, Anytown, USA"
        ]);

        $response->assertStatus(409);
        $response->assertExactJson(["error" => "Username is not available"]);
    }


    // Test the case where color is not a valid hex code and response is status 400

    function test_post_users_returns_400_when_color_is_not_a_valid_hex_code(): void
    {
        $response = $this->post('/api/v1/users', [
            "color" => "yellow",
            "username" => "johndoe123",
            "firstName" => "John",
            "lastName" => "Doe",
            "address" => "123 Main St, Anytown, USA"
        ]);

        $response->assertStatus(400);
        $response->assertExactJson(["error" => "Color must be a valid hex code"]);
    }

    // ===============================
    // PATCH /api/v1/users/{id}
    // ===============================

    public function test_patch_user_returns_200_and_updates_firstname_when_user_exists(): void
    {
        DB::table('users')->insert([
            'username' => 'patchuser1',
            'color' => '#000000',
            'firstname' => 'Original',
            'lastname' => 'Name',
            'address' => '123 Main St, Anytown, USA',
        ]);

        $userId = DB::select('SELECT userid FROM users WHERE username = ?', ['patchuser1'])[0]->userid;

        $response = $this->patchJson("/api/v1/users/{$userId}", [
            'firstName' => 'New',
        ]);

        $response->assertStatus(200);
        $response->assertExactJson([
            [
                'userid' => $userId,
                'username' => 'patchuser1',
                'color' => '#000000',
                'firstname' => 'New',
                'lastname' => 'Name',
                'address' => '123 Main St, Anytown, USA',
            ],
        ]);

        $row = DB::select('SELECT * FROM users WHERE userid = ?', [$userId])[0];
        $this->assertSame('New', $row->firstname);
    }

    public function test_patch_user_returns_404_when_user_does_not_exist(): void
    {
        $response = $this->patchJson('/api/v1/users/99999', [
            'firstName' => 'Nobody',
        ]);

        $response->assertStatus(404);
        $response->assertExactJson(['error' => 'User not found']);
    }

    public function test_patch_user_returns_409_when_username_conflicts_with_another_user(): void
    {
        DB::table('users')->insert([
            ['username' => 'patch_user_a', 'color' => '#000000', 'firstname' => 'A', 'lastname' => 'One', 'address' => '1 St'],
            ['username' => 'patch_user_b', 'color' => '#FFFFFF', 'firstname' => 'B', 'lastname' => 'Two', 'address' => '2 St'],
        ]);

        $idA = DB::select('SELECT userid FROM users WHERE username = ?', ['patch_user_a'])[0]->userid;

        $response = $this->patchJson("/api/v1/users/{$idA}", [
            'username' => 'patch_user_b',
        ]);

        $response->assertStatus(409);
        $response->assertExactJson(['error' => 'Username is not available']);
    }

    public function test_patch_user_returns_400_when_color_is_not_a_valid_hex_code(): void
    {
        DB::table('users')->insert([
            'username' => 'patch_color_user',
            'color' => '#000000',
            'firstname' => 'John',
            'lastname' => 'Doe',
            'address' => '123 Main St, Anytown, USA',
        ]);

        $userId = DB::select('SELECT userid FROM users WHERE username = ?', ['patch_color_user'])[0]->userid;

        $response = $this->patchJson("/api/v1/users/{$userId}", [
            'color' => 'yellow',
        ]);

        $response->assertStatus(400);
        $response->assertExactJson(['error' => 'Color must be a valid hex code']);
    }

    public function test_patch_user_returns_400_when_body_has_no_updatable_fields_empty_object(): void
    {
        DB::table('users')->insert([
            'username' => 'patch_empty_body',
            'color' => '#000000',
            'firstname' => 'John',
            'lastname' => 'Doe',
            'address' => '123 Main St, Anytown, USA',
        ]);

        $userId = DB::select('SELECT userid FROM users WHERE username = ?', ['patch_empty_body'])[0]->userid;

        $response = $this->patchJson("/api/v1/users/{$userId}", []);

        $response->assertStatus(400);
        $response->assertExactJson(['error' => 'No fields to update']);
    }

    public function test_patch_user_returns_400_when_body_has_only_unrecognized_keys(): void
    {
        DB::table('users')->insert([
            'username' => 'patch_unknown_keys',
            'color' => '#000000',
            'firstname' => 'John',
            'lastname' => 'Doe',
            'address' => '123 Main St, Anytown, USA',
        ]);

        $userId = DB::select('SELECT userid FROM users WHERE username = ?', ['patch_unknown_keys'])[0]->userid;

        $response = $this->patchJson("/api/v1/users/{$userId}", [
            'foo' => 'bar',
        ]);

        $response->assertStatus(400);
        $response->assertExactJson(['error' => 'No fields to update']);
    }

    // ===============================
    // DELETE /api/v1/users/{id}
    // ===============================

    // DELETE /api/v1/users/{id}
    // Test the case where the user exists: 204 No Content and row removed from users
    public function test_delete_user_returns_204_and_removes_row_when_user_exists(): void
    {
        DB::table('users')->insert([
            'username' => 'deleteuser1',
            'color' => '#000000',
            'firstname' => 'Del',
            'lastname' => 'Ete',
            'address' => '123 Main St, Anytown, USA',
        ]);

        $userId = DB::select('SELECT userid FROM users WHERE username = ?', ['deleteuser1'])[0]->userid;

        $response = $this->delete("/api/v1/users/{$userId}");

        $response->assertNoContent();

        $this->assertSame(
            0,
            DB::table('users')->where('userid', $userId)->count()
        );
    }

    // DELETE /api/v1/users/{id}
    // Test the case where the user does not exist and returns 404
    public function test_delete_user_returns_404_when_user_does_not_exist(): void
    {
        $response = $this->delete('/api/v1/users/99999');

        $response->assertStatus(404);
        $response->assertExactJson(['error' => 'User not found']);
    }
}
