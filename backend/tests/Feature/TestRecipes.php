<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class TestRecipes extends TestCase
{
    use DatabaseTransactions;

    // ===============================
    // GET /api/v1/recipes
    // ===============================

    public function test_get_recipes_returns_empty_when_table_is_empty(): void
    {
        $response = $this->get('/api/v1/recipes');

        $response->assertOk();
        $response->assertExactJson([]);
    }

    public function test_get_recipes_returns_all_recipes(): void
    {
        DB::table('recipes')->insert([
            ['mealtype' => 'Dinner', 'name' => 'Pasta', 'preptime' => 30, 'howmanyitfeeds' => 4],
            ['mealtype' => 'Lunch', 'name' => 'Salad', 'preptime' => 15, 'howmanyitfeeds' => 2],
        ]);

        $idPasta = DB::select('SELECT recipeid FROM recipes WHERE name = ?', ['Pasta'])[0]->recipeid;
        $idSalad = DB::select('SELECT recipeid FROM recipes WHERE name = ?', ['Salad'])[0]->recipeid;

        $response = $this->get('/api/v1/recipes');

        $response->assertOk();
        $response->assertExactJson([
            ['recipeid' => $idPasta, 'mealtype' => 'Dinner', 'name' => 'Pasta', 'preptime' => 30, 'howmanyitfeeds' => 4],
            ['recipeid' => $idSalad, 'mealtype' => 'Lunch', 'name' => 'Salad', 'preptime' => 15, 'howmanyitfeeds' => 2],
        ]);
    }

    public function test_get_recipes_returns_maximum_50_recipes(): void
    {
        $rows = [];
        for ($i = 0; $i < 50; $i++) {
            $rows[] = ['mealtype' => 'Dinner', 'name' => "Recipe {$i}", 'preptime' => 10, 'howmanyitfeeds' => 2];
        }
        DB::table('recipes')->insert($rows);

        $response = $this->get('/api/v1/recipes');

        $response->assertOk();
        $response->assertJsonCount(50);
    }
}
