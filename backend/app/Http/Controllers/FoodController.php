<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class FoodController extends Controller
{
    function update()
    {
        $expirationdate = request('expirationdate');
        $spoiled = request('spoiled');
        try {
            DB::update('UPDATE food1 SET expirationdate = ? WHERE spoiled = ?', [$expirationdate, $spoiled]);
        } catch (\Exception $e) {
            return ['error' => 'Failed to update food1'];
        }
        return ['message' => 'Successfully updated food1'];
    }

    function show() {
        $food1 = DB::select('SELECT * FROM food1');
        return $food1;
    }
}
