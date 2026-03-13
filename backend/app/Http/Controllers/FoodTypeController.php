<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\DB;
class FoodTypeController extends Controller
{
    function store()
    {
        $name = request('name');
        $globalid = request('globalid');
        try {
            DB::insert('INSERT INTO foodType (name, globalid) VALUES (?, ?)', [$name, $globalid]);
        } catch (\Exception $e) {
            return ['error' => 'Failed to create food type'];
        }
        return ['message' => 'Successfully created food type'];
    }
    function show()
    {
        $data = DB::select('SELECT * FROM foodType');
        return $data;
    }
}
