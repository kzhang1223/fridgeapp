<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class TestFoodPromotions extends TestCase
{
    use DatabaseTransactions;

    // ===============================
    // GET /api/v1/food-promotions
    // ===============================

    public function test_get_food_promotions_returns_empty_array_when_table_is_empty(): void
    {
        $response = $this->get('/api/v1/food-promotions');

        $response->assertOk();
        $response->assertExactJson([]);
    }

    public function test_get_food_promotions_returns_all_promotion_rows_with_expected_shape(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);
        DB::table('foodpromotions')->insert([
            [
                'label' => 'Weekly Special',
                'discount' => '20% off',
                'startdate' => '2026-03-29',
                'enddate' => '2026-04-05',
                'storeid' => $storeId,
                'globalid' => 5,
            ],
            [
                'label' => 'Flash Sale',
                'discount' => '10% off',
                'startdate' => '2026-04-01',
                'enddate' => '2026-04-10',
                'storeid' => $storeId,
                'globalid' => 5,
            ],
        ]);

        $ids = DB::table('foodpromotions')->orderBy('id')->pluck('id');
        $firstId = (int) $ids[0];
        $secondId = (int) $ids[1];

        $response = $this->get('/api/v1/food-promotions');

        $response->assertOk();
        $expected = collect([
            [
                'id' => $firstId,
                'label' => 'Weekly Special',
                'discount' => '20% off',
                'startdate' => '2026-03-29',
                'enddate' => '2026-04-05',
                'storeid' => $storeId,
                'globalid' => 5,
            ],
            [
                'id' => $secondId,
                'label' => 'Flash Sale',
                'discount' => '10% off',
                'startdate' => '2026-04-01',
                'enddate' => '2026-04-10',
                'storeid' => $storeId,
                'globalid' => 5,
            ],
        ])->sortBy('id')->values()->all();
        $actual = collect($response->json())->sortBy('id')->values()->all();
        $this->assertSame($expected, $actual);
    }

    public function test_get_food_promotions_returns_at_most_fifty_rows(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);

        $rows = [];
        for ($i = 0; $i < 50; $i++) {
            $rows[] = [
                'label' => "Promo {$i}",
                'discount' => '5% off',
                'startdate' => '2026-03-01',
                'enddate' => '2026-03-31',
                'storeid' => $storeId,
                'globalid' => 5,
            ];
        }
        DB::table('foodpromotions')->insert($rows);

        $response = $this->get('/api/v1/food-promotions');

        $response->assertOk();
        $response->assertJsonCount(50);
    }

    public function test_get_food_promotions_ignores_unsupported_query_parameters(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);
        DB::table('foodpromotions')->insert([
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startdate' => '2026-03-29',
            'enddate' => '2026-04-05',
            'storeid' => $storeId,
            'globalid' => 5,
        ]);

        $id = (int) DB::table('foodpromotions')->value('id');
        $expected = [[
            'id' => $id,
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startdate' => '2026-03-29',
            'enddate' => '2026-04-05',
            'storeid' => $storeId,
            'globalid' => 5,
        ]];

        $plain = $this->get('/api/v1/food-promotions');
        $withQuery = $this->get('/api/v1/food-promotions?filter=ignored&page=99');

        $plain->assertOk();
        $withQuery->assertOk();
        $plain->assertExactJson($expected);
        $withQuery->assertExactJson($expected);
    }

    // ===============================
    // POST /api/v1/food-promotions
    // ===============================

    public function test_post_food_promotions_returns_201_when_request_body_is_valid(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);

        $response = $this->post('/api/v1/food-promotions', [
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startDate' => '2026-03-29',
            'endDate' => '2026-04-05',
            'storeID' => $storeId,
            'globalID' => 5,
        ]);

        $response->assertCreated();
        $id = (int) $response->json('id');
        $response->assertExactJson(['id' => $id]);

        $row = DB::table('foodpromotions')->where('id', $id)->first();
        $this->assertNotNull($row);
        $this->assertSame('Weekly Special', $row->label);
        $this->assertSame('20% off', $row->discount);
        $this->assertSame('2026-03-29', Carbon::parse($row->startdate)->toDateString());
        $this->assertSame('2026-04-05', Carbon::parse($row->enddate)->toDateString());
        $this->assertSame($storeId, (int) $row->storeid);
        $this->assertSame(5, (int) $row->globalid);
    }

    public function test_post_food_promotions_returns_400_when_request_body_has_missing_fields(): void
    {
        $keys = [
            'label',
            'discount',
            'startDate',
            'endDate',
            'storeID',
            'globalID',
        ];

        $base = [
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startDate' => '2026-03-29',
            'endDate' => '2026-04-05',
            'storeID' => 1,
            'globalID' => 5,
        ];

        foreach ($keys as $key) {
            $body = $base;
            unset($body[$key]);

            $response = $this->post('/api/v1/food-promotions', $body);

            $response->assertStatus(400);
            $response->assertExactJson(['error' => 'Missing required fields']);
        }

        foreach ($keys as $key) {
            $body = $base;
            $body[$key] = null;

            $response = $this->post('/api/v1/food-promotions', $body);

            $response->assertStatus(400);
            $response->assertExactJson(['error' => 'Missing required fields']);
        }

        foreach ($keys as $key) {
            $body = $base;
            $body[$key] = '';

            $response = $this->post('/api/v1/food-promotions', $body);

            $response->assertStatus(400);
            $response->assertExactJson(['error' => 'Missing required fields']);
        }
    }

    public function test_post_food_promotions_returns_404_when_store_not_found(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);

        $response = $this->post('/api/v1/food-promotions', [
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startDate' => '2026-03-29',
            'endDate' => '2026-04-05',
            'storeID' => $storeId + 999,
            'globalID' => 5,
        ]);

        $response->assertStatus(404);
        $response->assertExactJson(['error' => 'Store not found']);
        $this->assertSame(0, DB::table('foodpromotions')->count());
    }

    public function test_post_food_promotions_returns_404_when_food_type_not_found(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);

        $response = $this->post('/api/v1/food-promotions', [
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startDate' => '2026-03-29',
            'endDate' => '2026-04-05',
            'storeID' => $storeId,
            'globalID' => 999,
        ]);

        $response->assertStatus(404);
        $response->assertExactJson(['error' => 'Food type not found']);
        $this->assertSame(0, DB::table('foodpromotions')->count());
    }

    // =====================================
    // PATCH /api/v1/food-promotions/{id}
    // =====================================

    public function test_patch_food_promotion_returns_200_with_full_updated_row_when_promotion_exists(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);
        DB::table('foodpromotions')->insert([
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startdate' => '2026-03-29',
            'enddate' => '2026-04-05',
            'storeid' => $storeId,
            'globalid' => 5,
        ]);

        $id = (int) DB::table('foodpromotions')->value('id');

        $response = $this->patchJson("/api/v1/food-promotions/{$id}", [
            'label' => 'Flash Sale',
            'discount' => '30% off',
        ]);

        $response->assertOk();
        $response->assertExactJson([[
            'id' => $id,
            'label' => 'Flash Sale',
            'discount' => '30% off',
            'startdate' => '2026-03-29',
            'enddate' => '2026-04-05',
            'storeid' => $storeId,
            'globalid' => 5,
        ]]);
    }

    public function test_patch_food_promotion_returns_404_when_promotion_does_not_exist(): void
    {
        $response = $this->patchJson('/api/v1/food-promotions/99999', [
            'label' => 'Any',
        ]);

        $response->assertNotFound();
        $response->assertExactJson(['error' => 'Food promotion not found']);
    }

    public function test_patch_food_promotion_returns_400_when_body_is_empty_object(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);
        DB::table('foodpromotions')->insert([
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startdate' => '2026-03-29',
            'enddate' => '2026-04-05',
            'storeid' => $storeId,
            'globalid' => 5,
        ]);

        $id = (int) DB::table('foodpromotions')->value('id');

        $response = $this->patchJson("/api/v1/food-promotions/{$id}", []);

        $response->assertStatus(400);
        $response->assertExactJson(['error' => 'No fields to update']);
    }

    public function test_patch_food_promotion_returns_400_when_body_has_only_unrecognised_keys(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);
        DB::table('foodpromotions')->insert([
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startdate' => '2026-03-29',
            'enddate' => '2026-04-05',
            'storeid' => $storeId,
            'globalid' => 5,
        ]);

        $id = (int) DB::table('foodpromotions')->value('id');

        $response = $this->patchJson("/api/v1/food-promotions/{$id}", [
            'foo' => 'bar',
        ]);

        $response->assertStatus(400);
        $response->assertExactJson(['error' => 'No fields to update']);
    }

    public function test_patch_food_promotion_returns_404_when_updated_store_not_found(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);
        DB::table('foodpromotions')->insert([
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startdate' => '2026-03-29',
            'enddate' => '2026-04-05',
            'storeid' => $storeId,
            'globalid' => 5,
        ]);

        $id = (int) DB::table('foodpromotions')->value('id');

        $response = $this->patchJson("/api/v1/food-promotions/{$id}", [
            'storeID' => $storeId + 999,
        ]);

        $response->assertNotFound();
        $response->assertExactJson(['error' => 'Store not found']);
    }

    public function test_patch_food_promotion_returns_404_when_updated_global_id_not_in_food_type(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);
        DB::table('foodpromotions')->insert([
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startdate' => '2026-03-29',
            'enddate' => '2026-04-05',
            'storeid' => $storeId,
            'globalid' => 5,
        ]);

        $id = (int) DB::table('foodpromotions')->value('id');

        $response = $this->patchJson("/api/v1/food-promotions/{$id}", [
            'globalID' => 99999,
        ]);

        $response->assertNotFound();
        $response->assertExactJson(['error' => 'Food type not found']);
    }

    // ===============================
    // DELETE /api/v1/food-promotions/{id}
    // ===============================

    public function test_delete_food_promotion_returns_204_and_removes_row_when_promotion_exists(): void
    {
        DB::table('stores')->insert([
            'name' => 'Walmart',
            'address' => '123 Main St',
            'hours' => '9-5',
            'type' => 'Grocery',
        ]);
        $storeId = (int) DB::table('stores')->value('storeid');
        DB::table('foodtype')->insert([
            'globalid' => 5,
            'name' => 'Milk',
            'category' => 'Dairy',
            'isperishable' => true,
        ]);
        DB::table('foodpromotions')->insert([
            'label' => 'Weekly Special',
            'discount' => '20% off',
            'startdate' => '2026-03-29',
            'enddate' => '2026-04-05',
            'storeid' => $storeId,
            'globalid' => 5,
        ]);

        $id = (int) DB::table('foodpromotions')->value('id');

        $response = $this->delete("/api/v1/food-promotions/{$id}");

        $response->assertNoContent();

        $this->assertSame(
            0,
            DB::table('foodpromotions')->where('id', $id)->count()
        );
    }

    public function test_delete_food_promotion_returns_404_when_promotion_does_not_exist(): void
    {
        $response = $this->delete('/api/v1/food-promotions/99999');

        $response->assertStatus(404);
        $response->assertExactJson(['error' => 'Food promotion not found']);
    }
}
