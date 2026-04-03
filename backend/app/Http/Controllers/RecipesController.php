<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RecipesController extends Controller
{
    /**
     * Fetches up to 50 recipes from the Recipes table.
     *
     * Happy path: when recipes exist, returns HTTP 200 with a JsonResponse whose body is an array of recipe objects.
     * Each object includes recipeid, mealtype, name, preptime, and howmanyitfeeds.
     * 
     * Supported optional query parameters:
     * - preptimelt: returns only rows where PrepTime is less than the provided value.
     * - mealtype: returns only rows where MealType equals the provided value.
     * - columns[]: selects only requested columns (allowed: recipeid, mealtype, name, preptime, howmanyitfeeds).
     *
     * Empty table: when no recipes exist, returns HTTP 200 with a JsonResponse whose body is an empty array [].
     * 
     * If no columns[] values are provided, all recipe columns are returned.
     * Query parameters can be combined in the same request.
     *
     * No query parameters are supported; any extra query parameters on the request are ignored.
     *
     * @param Request $request An HTTP request
     * @return JsonResponse An array of recipe objects (max 50)
     * @example [{"recipeid":1,"mealtype":"Dinner","name":"Pasta","preptime":30,"howmanyitfeeds":4}]
     * @example GET /api/v1/recipes
     * @example GET /api/v1/recipes?preptimelt=10&mealtype=Breakfast
     * @example GET /api/v1/recipes?columns[]=preptime&columns[]=name
     */
    public function index(Request $request): JsonResponse
    {
        $allowedColumns = [
            'recipeid',
            'mealtype',
            'name',
            'preptime',
            'howmanyitfeeds',
        ];

        $requestedColumns = $request->query('columns');

        $selectedColumns = [];

        if (empty($requestedColumns)) {
            $selectedColumns = $allowedColumns;
        } else {
            foreach ($requestedColumns as $column) {
                $lowerColumn = strtolower((string) $column);
                if (in_array($lowerColumn, $allowedColumns, true)) {
                    $selectedColumns[] = $lowerColumn;
                }
            }

            if (empty($selectedColumns)) {
                $selectedColumns = $allowedColumns;
            }
        }

        $selectClause = implode(', ', $selectedColumns);

        $wheres = [];
        $bindings = [];

        $prepTimeLessThan = $request->query('preptimelt');
        
        if ($prepTimeLessThan !== null) {
            $wheres[] = 'PrepTime < ?';
            $bindings[] = (int) $prepTimeLessThan;
        }

        $mealType = $request->query('mealtype');
        if ($mealType !== null) {
            $wheres[] = 'MealType = ?';
            $bindings[] = $mealType;
        }

        $whereClause = empty($wheres) ? '' : 'WHERE ' . implode(' AND ', $wheres);

        $data = DB::select(
            "SELECT {$selectClause} FROM Recipes {$whereClause} LIMIT 50",
            $bindings
        );

        return new JsonResponse($data);
    }

    /**
     * Fetches a single recipe by its RecipeID from the database.
     *
     * If the recipe exists, returns HTTP 200 with a JsonResponse
     * whose body is a single-element array containing the recipe object
     * with fields recipeid, mealtype, name, preptime, and howmanyitfeeds.
     *
     * If no recipe with that id exists, returns HTTP 404 with a JsonResponse body of {"error": "Recipe not found"}.
     *
     * If $id is a non-integer value at the framework level, Laravel returns HTTP 500.
     *
     * @param int $id The RecipeID of the recipe
     * @return JsonResponse A JSON object of recipe data or 404 error
     * @example [{"recipeid":1,"mealtype":"Dinner","name":"Pasta","preptime":30,"howmanyitfeeds":4}]
     *
     * @example GET /api/v1/recipes/1
     */
    public function show(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT RecipeID,
                MealType,
                Name,
                PrepTime,
                HowManyItFeeds
            FROM Recipes WHERE recipeid = ?',
            [$id]
        );

        if (count($data) !== 1) {
            return new JsonResponse(['error' => 'Recipe not found'], 404);
        }

        return new JsonResponse($data);
    }

    /**
     * Adds a new recipe to the Recipes table.
     *
     * Expects Content-Type application/json and a JSON body with mealType (string, required), name (string, required),
     * prepTime (integer, required), and howManyItFeeds (integer, required).
     *
     * On success, returns HTTP 201 with a JsonResponse body {"recipeid": <id>}.
     *
     * If any required field is absent, null, or an empty string, returns HTTP 400 with body {"error": "Missing required fields"}.
     *
     * @param Request $request An HTTP request with JSON body
     * @return JsonResponse HTTP 201 with recipeid on success, or HTTP 400 with error on missing fields
     * @example Request body {"mealType":"Dinner","name":"Pasta","prepTime":30,"howManyItFeeds":4}
     * @example Response {"recipeid": 1}
     */
    public function store(Request $request): JsonResponse
    {
        if (! $this->isRequiredFieldsProvided($request)) {
            return new JsonResponse(['error' => 'Missing required fields'], 400);
        }

        $mealType = trim($request->input('mealType'));
        $name = trim($request->input('name'));
        $prepTime = (int) $request->input('prepTime');
        $howManyItFeeds = (int) $request->input('howManyItFeeds');

        $recipeId = DB::selectOne(
            'INSERT INTO Recipes (MealType, Name, PrepTime, HowManyItFeeds)
            VALUES (?, ?, ?, ?)
            RETURNING RecipeID',
            [$mealType, $name, $prepTime, $howManyItFeeds]
        )->recipeid;

        return new JsonResponse(['recipeid' => (int) $recipeId], 201);
    }

    /**
     * Partially updates a recipe identified by RecipeID.
     * 
     * The recipe is identified only by {id} in the URL path.
     * Only fields present in the request body are updated:
     * mealType, name, prepTime, and howManyItFeeds.
     * 
     * Any field absent from the body is left unchanged in the database.
     *
     * When the recipe exists and the request includes at least one recognised field,
     * the row is updated and the response is HTTP 200 with a JsonResponse
     * whose body is a JSON array containing exactly one object:
     * the full updated recipe row with keys recipeid, mealtype, name, preptime, and howmanyitfeeds.
     *
     * When no recipe exists with the given RecipeID, the response is HTTP 404
     * with body {"error": "Recipe not found"}.
     *
     * When the request body is empty ({}) or contains only keys that are not recognised for update,
     * the response is HTTP 400 with body {"error": "No fields to update"}.
     *
     * When {id} in the URL is not a valid integer, Laravel may throw a
     * framework-level error (i.e. HTTP 500).
     *
     * @param Request $request HTTP request with a JSON body containing only the fields to change
     * @param int $id RecipeID taken from the route parameter {id}
     * @return JsonResponse HTTP 200 with a one-element array of the updated recipe object
     * @example [{"recipeid":1,"mealtype":"Dinner","name":"New Name","preptime":45,"howmanyitfeeds":4}]
     * 
     * @example PATCH /api/v1/recipes/1 with body {"name":"New Name","prepTime":45}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $existing = DB::select(
            'SELECT RecipeID FROM Recipes WHERE recipeid = ?',
            [$id]
        );

        if (count($existing) !== 1) {
            return new JsonResponse(['error' => 'Recipe not found'], 404);
        }

        $payload = $request->json()->all();
        $updates = array_intersect_key($payload, array_flip(['mealType', 'name', 'prepTime', 'howManyItFeeds']));

        if ($updates === []) {
            return new JsonResponse(['error' => 'No fields to update'], 400);
        }

        $columnByKey = [
            'mealType' => 'mealtype',
            'name' => 'name',
            'prepTime' => 'preptime',
            'howManyItFeeds' => 'howmanyitfeeds',
        ];

        $setFragments = [];
        $bindings = [];

        foreach (['mealType', 'name', 'prepTime', 'howManyItFeeds'] as $key) {
            if (! array_key_exists($key, $updates)) {
                continue;
            }

            $setFragments[] = $columnByKey[$key] . ' = ?';
            $bindings[] = $updates[$key];
        }

        $bindings[] = $id;

        DB::update(
            'UPDATE Recipes SET ' . implode(', ', $setFragments) . ' WHERE recipeid = ?',
            $bindings
        );

        $data = DB::select(
            'SELECT RecipeID,
                MealType,
                Name,
                PrepTime,
                HowManyItFeeds
            FROM Recipes WHERE recipeid = ?',
            [$id]
        );

        return new JsonResponse($data, 200);
    }

    /**
     * Deletes the recipe with the given RecipeID from the Recipes table.
     * 
     * The recipe is identified only by {id} in the URL path.
     *
     * If the recipe exists, the row is deleted and the response is
     * HTTP 204 No Content with an empty response body.
     *
     * If no row matches {id}, the response is 
     * HTTP 404 with a JsonResponse body of {"error": "Recipe not found"}.
     *
     * If {id} is not a valid integer at the framework level,
     * Laravel may throw a framework error (i.e. HTTP 500).
     *
     * @param int $id Primary key of the recipe row to delete (RecipeID in Recipes)
     * @return JsonResponse HTTP 204 No Content on success with an empty body, or HTTP 404 with the error body if not found
     *
     * @example DELETE /api/v1/recipes/1
     */
    public function destroy(int $id): JsonResponse
    {
        $deleted = DB::delete('DELETE FROM Recipes WHERE recipeid = ?', [$id]);

        if ($deleted === 0) {
            return new JsonResponse(['error' => 'Recipe not found'], 404);
        }

        return new JsonResponse(null, 204);
    }

    /**
     * @return bool True when mealType and name are non-empty strings and prepTime and howManyItFeeds are non-zero integers
     */
    private function isRequiredFieldsProvided(Request $request): bool
    {
        $mealType = $request->input('mealType');
        $name = $request->input('name');
        $prepTime = $request->input('prepTime');
        $howManyItFeeds = $request->input('howManyItFeeds');

        if (! is_string($mealType) || trim($mealType) === '') {
            return false;
        }

        if (! is_string($name) || trim($name) === '') {
            return false;
        }

        $prepTimeInt = filter_var($prepTime, FILTER_VALIDATE_INT);
        if ($prepTimeInt === false || $prepTimeInt === 0) {
            return false;
        }

        $howManyInt = filter_var($howManyItFeeds, FILTER_VALIDATE_INT);
        if ($howManyInt === false || $howManyInt === 0) {
            return false;
        }

        return true;
    }

    public function countNumberOfMealType(string $mealtype): JsonResponse {
        $data = DB::select(
            'SELECT mealtype, COUNT(recipeid)
            FROM Recipes 
            GROUP BY mealtype
            HAVING mealtype = ?',
            [$mealtype]
        );

        if (count($data) !== 1) {
            return new JsonResponse(['error' => 'Count not found'], 404);
        }

        return new JsonResponse($data);
    }
}
