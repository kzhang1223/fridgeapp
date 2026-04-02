<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FoodPromotionsController extends Controller
{
    /**
     * Fetches up to 50 food promotions from the FoodPromotions table.
     *
     * When promotions exist, returns 200 JsonResponse with an array of promotion objects. Each object
     * includes id, label, discount, startdate, enddate, storeid, and globalid.
     *
     * When the table has no rows, returns 200 JsonResponse with an empty array [].
     *
     * No query parameters are supported; any extra parameters on the request are ignored.
     *
     * @param Request $request An HTTP request
     * @return JsonResponse An array of food promotion objects (max 50)
     * @example [{"id":1,"label":"Weekly Special","discount":"20% off","startdate":"2026-03-29","enddate":"2026-04-05","storeid":1,"globalid":5}]
     *
     * @example GET /api/v1/food-promotions
     */
    public function index(Request $request): JsonResponse
    {
        $data = DB::select(
            'SELECT ID,
                Label,
                Discount,
                StartDate,
                EndDate,
                StoreID,
                GlobalID
                FROM foodpromotions
                LIMIT 50'
        );

        return new JsonResponse($data);
    }

    /**
     * Fetches a single food promotion by its ID.
     *
     * When a promotion exists for the given ID, returns 200 JsonResponse with a single-element array
     * containing the promotion object. The object includes id, label, discount, startdate, enddate,
     * storeid, and globalid.
     *
     * When no promotion exists for that ID, returns 404 JsonResponse with body
     * {"error": "Food promotion not found"}.
     *
     * When $id is not an integer, Laravel returns 500.
     *
     * @param int $id The ID of the food promotion
     * @return JsonResponse A single-element array of promotion data or a 404 error body
     * @example [{"id":1,"label":"Weekly Special","discount":"20% off","startdate":"2026-03-29","enddate":"2026-04-05","storeid":1,"globalid":5}]
     *
     * @example GET /api/v1/food-promotions/1
     */
    public function show(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT ID,
                Label,
                Discount,
                StartDate,
                EndDate,
                StoreID,
                GlobalID
                FROM foodpromotions WHERE id = ?',
            [$id]
        );

        if (count($data) !== 1) {
            return new JsonResponse(['error' => 'Food promotion not found'], 404);
        }

        return new JsonResponse($data);
    }

    /**
     * Adds a new food promotion to the FoodPromotions table, representing that a specific food type
     * is on sale at a specific store; all seven fields are required.
     *
     * Expects Content-Type: application/json. The request body fields are: label (string, required),
     * discount (string, required), startDate (date string YYYY-MM-DD, required), endDate (date string
     * YYYY-MM-DD, required), storeID (integer, required - must match Stores.StoreID), and globalID
     * (integer, required - must match FoodType.GlobalID).
     *
     * On success, returns 201 Created with body {"id": <id>} where <id> is the new row's primary key.
     *
     * If any required field is absent, null, or an empty string, returns 400 Bad Request with body
     * {"error": "Missing required fields"}.
     *
     * If storeID does not identify a row in Stores, returns 404 Not Found with body
     * {"error": "Store not found"}.
     *
     * If globalID does not identify a row in FoodType, returns 404 Not Found with body
     * {"error": "Food type not found"}.
     *
     * PostgreSQL reports foreign key violations with database error code 23503.
     *
     * @param Request $request An HTTP request with JSON body
     * @return JsonResponse 201 with id on success, 400 for missing fields, 404 for FK violations
     * @example request body {"label":"Weekly Special","discount":"20% off","startDate":"2026-03-29","endDate":"2026-04-05","storeID":1,"globalID":5}
     * @example response {"id": 1}
     */
    public function store(Request $request): JsonResponse
    {
        if (! $this->isRequiredFieldsProvided($request)) {
            return new JsonResponse(['error' => 'Missing required fields'], 400);
        }

        $label = (string) $request->string('label');
        $discount = (string) $request->string('discount');
        $startDate = (string) $request->string('startDate');
        $endDate = (string) $request->string('endDate');
        $storeID = (int) $request->input('storeID');
        $globalID = (int) $request->input('globalID');

        $storeExists = DB::table('stores')
            ->where('storeid', $storeID)
            ->exists();

        if (! $storeExists) {
            return new JsonResponse(['error' => 'Store not found'], 404);
        }

        $foodTypeExists = DB::table('foodtype')
            ->where('globalid', $globalID)
            ->exists();

        if (! $foodTypeExists) {
            return new JsonResponse(['error' => 'Food type not found'], 404);
        }

        $id = (int) DB::table('foodpromotions')->insertGetId([
            'label' => $label,
            'discount' => $discount,
            'startdate' => $startDate,
            'enddate' => $endDate,
            'storeid' => $storeID,
            'globalid' => $globalID,
        ], 'id');

        return new JsonResponse(['id' => $id], 201);
    }

    /**
     * Partially updates a food promotion identified by ID.
     *
     * The promotion is identified only by `{id}` in the URL; any `id` (or similar) in the JSON body is ignored.
     * Only fields present in the request body are updated from the allowed set: `label`, `discount`, `startDate`,
     * `endDate`, `storeID`, and `globalID`. Absent fields are left unchanged.
     *
     * If the promotion exists and at least one recognised field is provided, updates the row and returns **200**
     * JsonResponse with a JSON array containing exactly one object: the full updated promotion row, with properties
     * `id`, `label`, `discount`, `startdate`, `enddate`, `storeid`, and `globalid`.
     *
     * If no promotion exists for `{id}`, returns **404** JsonResponse with body
     * `{"error": "Food promotion not found"}`.
     *
     * If the JSON body is empty (`{}`), or contains only unrecognised keys, returns **400** JsonResponse with body
     * `{"error": "No fields to update"}`.
     *
     * If the update sets `storeID` to a value that does not match a row in `Stores`, returns **404**
     * JsonResponse with body `{"error": "Store not found"}`.
     *
     * If the update sets `globalID` to a value that does not match a row in `FoodType`, returns **404** JsonResponse
     * with body `{"error": "Food type not found"}`.
     *
     * If `{id}` is not a valid integer (the route parameter cannot be resolved to `int`), Laravel may throw a
     * framework error (i.e. HTTP 500).
     *
     * @param Request $request HTTP request with JSON body containing fields to change only
     * @param int $id ID of the food promotion from the route
     * @return JsonResponse **200** with updated promotion as a one-element array, **400** with error when the body
     *                       is empty or has no recognised fields, or **404** when the promotion, store, or food type
     *                       cannot be resolved
     *
     * @example PATCH /api/v1/food-promotions/1 with body {"label":"Flash Sale","discount":"30% off"}
     * @example [{"id":1,"label":"Flash Sale","discount":"30% off","startdate":"2026-03-29","enddate":"2026-04-05","storeid":1,"globalid":5}]
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $existing = DB::select(
            'SELECT ID,
                Label,
                Discount,
                StartDate,
                EndDate,
                StoreID,
                GlobalID
                FROM foodpromotions WHERE id = ?',
            [$id]
        );

        if (count($existing) !== 1) {
            return new JsonResponse(['error' => 'Food promotion not found'], 404);
        }

        $payload = $request->json()->all() ?? [];
        $allowedKeys = ['label', 'discount', 'startDate', 'endDate', 'storeID', 'globalID'];
        $updates = array_intersect_key($payload, array_flip($allowedKeys));

        if ($updates === []) {
            return new JsonResponse(['error' => 'No fields to update'], 400);
        }

        $merged = array_change_key_case((array) $existing[0], CASE_LOWER);

        $requestKeyToColumn = [
            'label' => 'label',
            'discount' => 'discount',
            'startDate' => 'startdate',
            'endDate' => 'enddate',
            'storeID' => 'storeid',
            'globalID' => 'globalid',
        ];

        foreach ($updates as $key => $value) {
            $column = $requestKeyToColumn[$key];
            $merged[$column] = $key === 'globalID' ? (int) $value : (string) $value;
        }

        $storeExists = DB::table('stores')
            ->where('storeid', $merged['storeid'])
            ->exists();

        if (! $storeExists) {
            return new JsonResponse(['error' => 'Store not found'], 404);
        }

        $foodTypeExists = DB::table('foodtype')
            ->where('globalid', $merged['globalid'])
            ->exists();

        if (! $foodTypeExists) {
            return new JsonResponse(['error' => 'Food type not found'], 404);
        }

        $dbUpdates = [];
        if (array_key_exists('label', $updates)) {
            $dbUpdates['label'] = (string) $updates['label'];
        }
        if (array_key_exists('discount', $updates)) {
            $dbUpdates['discount'] = (string) $updates['discount'];
        }
        if (array_key_exists('startDate', $updates)) {
            $dbUpdates['startdate'] = (string) $updates['startDate'];
        }
        if (array_key_exists('endDate', $updates)) {
            $dbUpdates['enddate'] = (string) $updates['endDate'];
        }
        if (array_key_exists('storeID', $updates)) {
            $dbUpdates['storeid'] = (int) $updates['storeID'];
        }
        if (array_key_exists('globalID', $updates)) {
            $dbUpdates['globalid'] = (int) $updates['globalID'];
        }

        DB::table('foodpromotions')->where('id', $id)->update($dbUpdates);

        $data = DB::select(
            'SELECT ID,
                Label,
                Discount,
                StartDate,
                EndDate,
                StoreID,
                GlobalID
                FROM foodpromotions WHERE id = ?',
            [$id]
        );

        return new JsonResponse($data, 200);
    }

    /**
     * Deletes the food promotion with the given ID from the FoodPromotions table.
     *
     * The promotion is identified only by `{id}` in the URL path; the request body is not used to choose the row.
     *
     * If the promotion exists, the row is deleted and the response is **204** No Content with an empty response body.
     *
     * If no row matches `{id}`, the response is **404** JsonResponse with body `{"error": "Food promotion not found"}`.
     *
     * If `{id}` is not a valid integer (the route parameter cannot be resolved to `int`), Laravel may throw a
     * framework error (e.g. HTTP 500).
     *
     * @param int $id Primary key of the food promotion row to delete (`ID` in FoodPromotions)
     * @return JsonResponse **204** No Content with empty body when deleted, or **404** with the error body when not found
     *
     * @example DELETE /api/v1/food-promotions/1
     */
    public function destroy(int $id): JsonResponse
    {
        $deleted = DB::delete('DELETE FROM foodpromotions WHERE id = ?', [$id]);

        if ($deleted === 0) {
            return new JsonResponse(['error' => 'Food promotion not found'], 404);
        }

        return new JsonResponse(null, 204);
    }

    private function isRequiredFieldsProvided(Request $request): bool
    {
        $label = (string) $request->string('label');
        $discount = (string) $request->string('discount');
        $startDate = (string) $request->string('startDate');
        $endDate = (string) $request->string('endDate');
        if (! $label || ! $discount || ! $startDate || ! $endDate) {
            return false;
        }

        if (! $request->exists('storeID')) {
            return false;
        }

        if (! $request->exists('globalID')) {
            return false;
        }

        $storeID = $request->input('storeID');
        $globalID = $request->input('globalID');

        if ($storeID === null || $storeID === '' || $globalID === null || $globalID === '') {
            return false;
        }

        return true;
    }

    public function findMaxDiscount(): JsonResponse {
        $data = DB::select(
            'SELECT f1.storeid, f1.discount
                FROM foodpromotions f1
                WHERE f1.discount >= ALL (SELECT MAX(f2.discount)
                                        FROM foodpromotions f2
                                        GROUP BY f2.storeid)'
        );

        if (count($data) < 0) {
            return new JsonResponse(['error' => 'Food promotions not found'], 404);
        }

        return new JsonResponse($data);
    }
}
