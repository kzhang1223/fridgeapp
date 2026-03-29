<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
class FoodController extends Controller
{
    public function getExpireByDate(string $date): JsonResponse
    {
        $data = DB::select(
            'SELECT *
                FROM Food1 f1, Food2 f2 WHERE f1.expirationdate <= ? AND f1.expirationdate = f2.expirationdate',
            [$date]
        );

        if (count($data) <= 0) {
            return new JsonResponse(["No food found"]);
        }

        return new JsonResponse($data);
    }
    public function show(int $id): JsonResponse
    {
        $data = DB::select(
            'SELECT *
                FROM Food1 f1, Food2 f2 WHERE f2.foodid = ? AND f1.expirationdate = f2.expirationdate',
            [$id]
        );

        if (count($data) !== 1) {
            return new JsonResponse(["error" => "Food not found"], 404);
        }

        return new JsonResponse($data);
    }

    public function store(Request $request): array
    {
        $expirationdate = $request->input('expirationdate');
        $spoiled = $request->input('spoiled');
        $isshared = $request->input('isshared');
        $name = $request->input('name');
        $quantity = $request->input('quantity');
        $globalid = $request->input('globalid');
        $shelfid = $request->input('shelfid');
        $containerid = $request->input('containerid');
        $dateputin = $request->input('dateputin');

        try {
            if ($expirationdate) {
                $foodonequery = DB::select(
                    'SELECT *
                    FROM Food1 f1 WHERE f1.expirationdate = ?',
                    [$expirationdate]
                ); 
                if (count($foodonequery) <= 0) {
                    DB::insert(
                        'INSERT INTO food1 (expirationdate, spoiled) 
                        VALUES (?, ?)', 
                        [$expirationdate, $spoiled]
                    );
                }
                
                DB::insert(
                    'INSERT INTO food2 (expirationdate, isshared, name, quantity, globalid, shelfid, containerid, dateputin) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)', 
                    [$expirationdate, $isshared, $name, $quantity, $globalid, $shelfid, $containerid, $dateputin]
                );
            } else {
                DB::insert(
                    'INSERT INTO food2 (isshared, name, quantity, globalid, shelfid, containerid, dateputin) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)', 
                    [$isshared, $name, $quantity, $globalid, $shelfid, $containerid, $dateputin]
                );
            }
           
        } catch (\Exception $e) {
            return ['error' => $e->getMessage()];
        }
        return ['message' => 'Successfully created food'];
    }

    public function update(Request $request, int $id): array
    {
        $expirationdate = $request->input('expirationdate');
        $spoiled = $request->input('spoiled');
        $isshared = $request->input('isshared');
        $name = $request->input('name');
        $quantity = $request->input('quantity');
        $dateputin = $request->input('dateputin');

        try {
            if ($expirationdate !== null || $spoiled !== null) {
                $result = DB::select(
                    'SELECT expirationdate
                        FROM Food2 f2 WHERE f2.foodid = ?',
                    [$id]
                );
                if (count($result) === 1) {
                    $prevexpirationdate = $result[0]->expirationdate;
                    if ($spoiled !== null) {
                        DB::update('UPDATE food1 SET spoiled = ? WHERE expirationdate = ?', [$spoiled, $prevexpirationdate]);
                    }
                    if ($expirationdate !== null) {
                        DB::update('UPDATE food1 SET expirationdate = ? WHERE expirationdate = ?', [$expirationdate, $prevexpirationdate]);
                    }
                }
                DB::update('UPDATE food2 SET expirationdate = ? WHERE foodid = ?', [$expirationdate, $id]);
            }
            if ($isshared !== null) {
                DB::update('UPDATE food2 SET isshared = ? WHERE foodid = ?', [$isshared, $id]);
            }
            if ($name !== null) {
                DB::update('UPDATE food2 SET name = ? WHERE foodid = ?', [$name, $id]);
            }
            if ($quantity !== null) {
                DB::update('UPDATE food2 SET quantity = ? WHERE foodid = ?', [$quantity, $id]);
            }
            if ($dateputin !== null) {
                DB::update('UPDATE food2 SET dateputin = ? WHERE foodid = ?', [$dateputin, $id]);
            }
        } catch (\Exception $e) {
            return ['error' => $e->getMessage()];
        }
        return ['message' => 'Successfully updated food'];
    }

    public function destroy(int $id): array
    {
        try {
            $result = DB::select(
                'SELECT expirationdate
                    FROM Food2 f2 WHERE f2.foodid = ?',
                [$id]
            );
            if (count($result) === 1) {
                $expirationdate = $result[0]->expirationdate;
                DB::delete('DELETE FROM food1 WHERE expirationdate = ?', [$expirationdate]);
            }
            DB::delete('DELETE FROM food2 WHERE foodid = ?', [$id]);
        } catch (\Exception $e) {
            return ['error' => $e->getMessage()];
        }
        return ['message' => 'Successfully deleted food'];
    }
}
