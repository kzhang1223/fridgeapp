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

    public function test_get_recipes_filters_by_preptimelt(): void
    {
        DB::table('recipes')->insert([
            ['mealtype' => 'Breakfast', 'name' => 'Quick Oats', 'preptime' => 5, 'howmanyitfeeds' => 1],
            ['mealtype' => 'Breakfast', 'name' => 'Baked Oats', 'preptime' => 30, 'howmanyitfeeds' => 2],
        ]);

        $quickOats = DB::select('SELECT recipeid FROM recipes WHERE name = ?', ['Quick Oats'])[0];

        $response = $this->get('/api/v1/recipes?preptimelt=10');

        $response->assertOk();
        $response->assertExactJson([
            [
                'recipeid' => (int) $quickOats->recipeid,
                'mealtype' => 'Breakfast',
                'name' => 'Quick Oats',
                'preptime' => 5,
                'howmanyitfeeds' => 1,
            ],
        ]);
    }

    public function test_get_recipes_returns_empty_when_preptimelt_matches_nothing(): void
    {
        DB::table('recipes')->insert([
            'mealtype' => 'Dinner',
            'name' => 'Slow Stew',
            'preptime' => 30,
            'howmanyitfeeds' => 4,
        ]);

        $response = $this->get('/api/v1/recipes?preptimelt=5');

        $response->assertOk();
        $response->assertExactJson([]);
    }

    public function test_get_recipes_filters_by_mealtype(): void
    {
        DB::table('recipes')->insert([
            ['mealtype' => 'Breakfast', 'name' => 'Pancakes', 'preptime' => 15, 'howmanyitfeeds' => 2],
            ['mealtype' => 'Dinner', 'name' => 'Soup', 'preptime' => 20, 'howmanyitfeeds' => 2],
        ]);

        $pancakes = DB::select('SELECT recipeid FROM recipes WHERE name = ?', ['Pancakes'])[0];

        $response = $this->get('/api/v1/recipes?mealtype=Breakfast');

        $response->assertOk();
        $response->assertExactJson([
            [
                'recipeid' => (int) $pancakes->recipeid,
                'mealtype' => 'Breakfast',
                'name' => 'Pancakes',
                'preptime' => 15,
                'howmanyitfeeds' => 2,
            ],
        ]);
    }

    public function test_get_recipes_returns_empty_when_mealtype_matches_nothing(): void
    {
        DB::table('recipes')->insert([
            'mealtype' => 'Dinner',
            'name' => 'Roast',
            'preptime' => 50,
            'howmanyitfeeds' => 5,
        ]);

        $response = $this->get('/api/v1/recipes?mealtype=Lunch');

        $response->assertOk();
        $response->assertExactJson([]);
    }

    public function test_get_recipes_returns_only_requested_single_column(): void
    {
        DB::table('recipes')->insert([
            'mealtype' => 'Dinner',
            'name' => 'Lasagna',
            'preptime' => 45,
            'howmanyitfeeds' => 6,
        ]);

        $response = $this->get('/api/v1/recipes?columns[]=name');

        $response->assertOk();
        $response->assertExactJson([
            ['name' => 'Lasagna'],
        ]);
    }

    public function test_get_recipes_returns_only_requested_multiple_columns(): void
    {
        DB::table('recipes')->insert([
            'mealtype' => 'Dinner',
            'name' => 'Risotto',
            'preptime' => 35,
            'howmanyitfeeds' => 3,
        ]);

        $response = $this->get('/api/v1/recipes?columns[]=preptime&columns[]=name');

        $response->assertOk();
        $response->assertExactJson([
            ['preptime' => 35, 'name' => 'Risotto'],
        ]);
    }

    public function test_get_recipes_falls_back_to_all_columns_when_column_is_unrecognised(): void
    {
        DB::table('recipes')->insert([
            'mealtype' => 'Dinner',
            'name' => 'Curry',
            'preptime' => 25,
            'howmanyitfeeds' => 4,
        ]);

        $curry = DB::select('SELECT recipeid FROM recipes WHERE name = ?', ['Curry'])[0];

        $response = $this->get('/api/v1/recipes?columns[]=nonexistent');

        $response->assertOk();
        $response->assertExactJson([
            [
                'recipeid' => (int) $curry->recipeid,
                'mealtype' => 'Dinner',
                'name' => 'Curry',
                'preptime' => 25,
                'howmanyitfeeds' => 4,
            ],
        ]);
    }

    public function test_get_recipes_combines_all_filters(): void
    {
        DB::table('recipes')->insert([
            ['mealtype' => 'Breakfast', 'name' => 'Toast', 'preptime' => 5, 'howmanyitfeeds' => 1],
            ['mealtype' => 'Breakfast', 'name' => 'Brunch Bowl', 'preptime' => 30, 'howmanyitfeeds' => 2],
            ['mealtype' => 'Dinner', 'name' => 'Toast Dinner', 'preptime' => 5, 'howmanyitfeeds' => 1],
        ]);

        $response = $this->get('/api/v1/recipes?preptimelt=10&mealtype=Breakfast&columns[]=name&columns[]=mealtype');

        $response->assertOk();
        $response->assertExactJson([
            ['name' => 'Toast', 'mealtype' => 'Breakfast'],
        ]);
    }

    // ===============================
    // GET /api/v1/recipes/{id}
    // ===============================

    public function test_get_recipe_by_id_returns_recipe_when_it_exists(): void
    {
        DB::table('recipes')->insert([
            'mealtype' => 'Dinner',
            'name' => 'Pasta',
            'preptime' => 30,
            'howmanyitfeeds' => 4,
        ]);

        $id = (int) DB::select('SELECT recipeid FROM recipes WHERE name = ?', ['Pasta'])[0]->recipeid;
        $row = DB::select(
            'SELECT recipeid, mealtype, name, preptime, howmanyitfeeds FROM recipes WHERE recipeid = ?',
            [$id]
        )[0];

        $response = $this->get("/api/v1/recipes/{$id}");

        $response->assertOk();
        $response->assertExactJson([
            [
                'recipeid' => (int) $row->recipeid,
                'mealtype' => $row->mealtype,
                'name' => $row->name,
                'preptime' => (int) $row->preptime,
                'howmanyitfeeds' => (int) $row->howmanyitfeeds,
            ],
        ]);
    }

    public function test_get_recipe_by_id_returns_404_when_it_does_not_exist(): void
    {
        $response = $this->get('/api/v1/recipes/999999');

        $response->assertStatus(404);
        $response->assertExactJson(['error' => 'Recipe not found']);
    }

    // ===============================
    // POST /api/v1/recipes
    // ===============================

    public function test_post_recipes_returns_201_when_request_body_is_valid(): void
    {
        $response = $this->postJson('/api/v1/recipes', [
            'mealType' => 'Dinner',
            'name' => 'Pasta',
            'prepTime' => 30,
            'howManyItFeeds' => 4,
        ]);

        $response->assertStatus(201);
        $recipeId = $response->json('recipeid');
        $response->assertExactJson(['recipeid' => $recipeId]);

        $this->assertDatabaseHas('recipes', [
            'recipeid' => $recipeId,
            'mealtype' => 'Dinner',
            'name' => 'Pasta',
            'preptime' => 30,
            'howmanyitfeeds' => 4,
        ]);
    }

    public function test_post_recipes_returns_400_when_request_body_has_missing_fields(): void
    {
        $keys = [
            'mealType',
            'name',
            'prepTime',
            'howManyItFeeds',
        ];

        foreach ($keys as $key) {
            $requestBody = [
                $keys[0] => 'Dinner',
                $keys[1] => "recipe_no_{$key}",
                $keys[2] => 30,
                $keys[3] => 4,
            ];

            unset($requestBody[$key]);

            $response = $this->postJson('/api/v1/recipes', $requestBody);

            $response->assertStatus(400);
            $response->assertExactJson(['error' => 'Missing required fields']);
        }

        foreach ($keys as $key) {
            $requestBody = [
                $keys[0] => 'Dinner',
                $keys[1] => "recipe_no_{$key}",
                $keys[2] => 30,
                $keys[3] => 4,
            ];

            $requestBody[$key] = null;

            $response = $this->postJson('/api/v1/recipes', $requestBody);

            $response->assertStatus(400);
            $response->assertExactJson(['error' => 'Missing required fields']);
        }

        foreach ($keys as $key) {
            $requestBody = [
                $keys[0] => 'Dinner',
                $keys[1] => "recipe_no_{$key}",
                $keys[2] => 30,
                $keys[3] => 4,
            ];

            $requestBody[$key] = '';

            $response = $this->postJson('/api/v1/recipes', $requestBody);

            $response->assertStatus(400);
            $response->assertExactJson(['error' => 'Missing required fields']);
        }
    }

    // ===============================
    // PATCH /api/v1/recipes/{id}
    // ===============================

    public function test_patch_recipe_returns_200_and_updates_name_when_recipe_exists(): void
    {
        DB::table('recipes')->insert([
            'mealtype' => 'Dinner',
            'name' => 'Pasta',
            'preptime' => 30,
            'howmanyitfeeds' => 4,
        ]);

        $id = (int) DB::select('SELECT recipeid FROM recipes WHERE name = ?', ['Pasta'])[0]->recipeid;

        $response = $this->patchJson("/api/v1/recipes/{$id}", [
            'name' => 'New Name',
        ]);

        $response->assertStatus(200);
        $response->assertExactJson([
            [
                'recipeid' => $id,
                'mealtype' => 'Dinner',
                'name' => 'New Name',
                'preptime' => 30,
                'howmanyitfeeds' => 4,
            ],
        ]);

        $row = DB::select('SELECT recipeid, mealtype, name, preptime, howmanyitfeeds FROM recipes WHERE recipeid = ?', [$id])[0];
        $this->assertSame($id, (int) $row->recipeid);
        $this->assertSame('Dinner', $row->mealtype);
        $this->assertSame('New Name', $row->name);
        $this->assertSame(30, (int) $row->preptime);
        $this->assertSame(4, (int) $row->howmanyitfeeds);
    }

    public function test_patch_recipe_returns_404_when_recipe_does_not_exist(): void
    {
        $response = $this->patchJson('/api/v1/recipes/99999', [
            'mealType' => 'Dinner',
            'name' => 'Soup',
            'prepTime' => 20,
            'howManyItFeeds' => 3,
        ]);

        $response->assertStatus(404);
        $response->assertExactJson(['error' => 'Recipe not found']);
    }

    public function test_patch_recipe_returns_400_when_body_is_empty(): void
    {
        DB::table('recipes')->insert([
            'mealtype' => 'Dinner',
            'name' => 'Pasta',
            'preptime' => 30,
            'howmanyitfeeds' => 4,
        ]);

        $id = (int) DB::select('SELECT recipeid FROM recipes WHERE name = ?', ['Pasta'])[0]->recipeid;

        $response = $this->patchJson("/api/v1/recipes/{$id}", []);

        $response->assertStatus(400);
        $response->assertExactJson(['error' => 'No fields to update']);
    }

    public function test_patch_recipe_returns_400_when_body_has_only_unrecognised_keys(): void
    {
        DB::table('recipes')->insert([
            'mealtype' => 'Dinner',
            'name' => 'Pasta',
            'preptime' => 30,
            'howmanyitfeeds' => 4,
        ]);

        $id = (int) DB::select('SELECT recipeid FROM recipes WHERE name = ?', ['Pasta'])[0]->recipeid;

        $response = $this->patchJson("/api/v1/recipes/{$id}", [
            'foo' => 'bar',
        ]);

        $response->assertStatus(400);
        $response->assertExactJson(['error' => 'No fields to update']);
    }

    // ===============================
    // DELETE /api/v1/recipes/{id}
    // ===============================

    public function test_delete_recipe_returns_204_and_removes_row_when_recipe_exists(): void
    {
        DB::table('recipes')->insert([
            'mealtype' => 'Dinner',
            'name' => 'ToDelete',
            'preptime' => 25,
            'howmanyitfeeds' => 3,
        ]);

        $id = (int) DB::select('SELECT recipeid FROM recipes WHERE name = ?', ['ToDelete'])[0]->recipeid;

        $response = $this->delete("/api/v1/recipes/{$id}");

        $response->assertNoContent();

        $this->assertSame(0, DB::table('recipes')->where('recipeid', $id)->count());
    }

    public function test_delete_recipe_returns_404_when_recipe_does_not_exist(): void
    {
        $response = $this->delete('/api/v1/recipes/99999');

        $response->assertStatus(404);
        $response->assertExactJson(['error' => 'Recipe not found']);
    }
}
