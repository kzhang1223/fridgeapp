<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;
use Illuminate\Support\Facades\DB;

class TestUsers extends TestCase
{
    use DatabaseTransactions;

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
            ["userid" => 555, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"],
            ["userid" => 556, "username" => "janedoe456", "color" => "#0000FF", "firstname" => "Jane", "lastname" => "Doe", "address" => "456 Main St, Anytown, USA"]
        ]);

        $response = $this->get('/api/v1/users');

        $response->assertExactJson([
            ["userid" => 555, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"],
            ["userid" => 556, "username" => "janedoe456", "color" => "#0000FF", "firstname" => "Jane", "lastname" => "Doe", "address" => "456 Main St, Anytown, USA"]
        ]);
    }

    // GET /api/v1/users?ids[]=1
    // Test the case where Users table is not empty 1 valid ids[] and returns the user
    public function test_get_users_returns_user_for_one_valid_id_filter(): void
    {
        DB::table('users')->insert([
            ["userid" => "555", "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"],
            ["userid" => "556", "username" => "janedoe456", "color" => "#0000FF", "firstname" => "Jane", "lastname" => "Doe", "address" => "456 Main St, Anytown, USA"]
        ]);

        $response = $this->get('/api/v1/users?ids[]=555');

        $response->assertJsonFragment(["userid" => 555, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]);
    }

    // GET /api/v1/users?ids[]=1&ids[]=2
    // Test the case where Users table is not empty 2 valid ids[] and returns the users
    public function test_get_users_returns_users_for_two_valid_id_filters(): void
    {
        DB::table('users')->insert([
            ["userid" => "555", "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"],
            ["userid" => "556", "username" => "janedoe456", "color" => "#0000FF", "firstname" => "Jane", "lastname" => "Doe", "address" => "456 Main St, Anytown, USA"]
        ]);

        $response = $this->get('/api/v1/users?ids[]=555&ids[]=556');

        $response->assertJsonFragment(
            ["userid" => 555, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]
        );
        $response->assertJsonFragment(
            ["userid" => 556, "username" => "janedoe456", "color" => "#0000FF", "firstname" => "Jane", "lastname" => "Doe", "address" => "456 Main St, Anytown, USA"]
        );
    }

    // GET /api/v1/users?ids[]=1&ids[]=2
    // Test the case where Users table is not empty 1 valid ids[] and 1 invalid ids[] and returns 404 error
    public function test_get_users_returns_404_for_mixed_valid_and_invalid_id_filters(): void
    {
        DB::table('users')->insert(
            ["userid" => "555", "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]
        );

        $response = $this->get('/api/v1/users?ids[]=555&ids[]=556');

        $response->assertExactJson(["error" => "User not found"]);
        $response->assertStatus(404);
    }

    // GET /api/v1/users?usernames[]=johndoe123
    // Test the case where Users table is not empty 1 valid usernames[] and returns the user
    public function test_get_users_returns_user_for_one_valid_username_filter(): void
    {
        DB::table('users')->insert(["userid" => "555", "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]);

        $response = $this->get('/api/v1/users?usernames[]=johndoe123');

        $response->assertExactJson([["userid" => 555, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]]);
    }

    // GET /api/v1/users?usernames[]=johndoe123&usernames[]=janedoe456
    // Test the case where Users table is not empty 2 valid usernames[] and returns the users
    public function test_get_users_returns_users_for_two_valid_username_filters(): void
    {
        DB::table('users')->insert([
            ["userid" => "555", "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"],
            ["userid" => "556", "username" => "janedoe456", "color" => "#0000FF", "firstname" => "Jane", "lastname" => "Doe", "address" => "456 Main St, Anytown, USA"]
        ]);

        $response = $this->get('/api/v1/users?usernames[]=johndoe123&usernames[]=janedoe456');

        $response->assertExactJson([
            ["userid" => 555, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"],
            ["userid" => 556, "username" => "janedoe456", "color" => "#0000FF", "firstname" => "Jane", "lastname" => "Doe", "address" => "456 Main St, Anytown, USA"]
        ]);
    }

    // GET /api/v1/users?usernames[]=johndoe123&usernames[]=janedoe456
    // Test the case where Users table is not empty 1 valid usernames[] and 1 invalid usernames[] and returns 404 error
    public function test_get_users_returns_404_for_mixed_valid_and_invalid_username_filters(): void
    {
        DB::table('users')->insert(
            ["userid" => "555", "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]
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
                ["userid" => "{$i}", "username" => "username{$i}", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]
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
            ["userid" => "555", "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"],
            ["userid" => "556", "username" => "janedoe456", "color" => "#0000FF", "firstname" => "Jane", "lastname" => "Doe", "address" => "456 Main St, Anytown, USA"]
        ]);

        $response = $this->get('/api/v1/users?ids[]=555&usernames[]=janedoe456');

        $response->assertExactJson(
            [
                ["userid" => 555, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]
            ]
        );
    }

    // GET /api/v1/users/{id}
    // Test the case where the user exists and returns the user
    public function test_get_user_by_id_returns_user_when_user_exists(): void
    {
        DB::table('users')->insert(
            ["userid" => "555", "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]
        );

        $response = $this->get('/api/v1/users/555');

        $response->assertExactJson([
            ["userid" => 555, "username" => "johndoe123", "color" => "#000000", "firstname" => "John", "lastname" => "Doe", "address" => "123 Main St, Anytown, USA"]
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
}
