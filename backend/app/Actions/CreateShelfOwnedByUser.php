<?php

namespace App\Actions;

use Illuminate\Support\Facades\DB;

class CreateShelfOwnedByUser
{
    /**
     * Insert a new shelf in the given container and assign user as an owner.
     *
     * @return int The new ShelfID
     */
    public function execute(
        int $containerId,
        int $userId,
        int $shelfSize = 10,
        ?string $dateLastCleaned = '1999-01-01',
        bool $isShared = false,
    ): int {

        $shelfid = DB::table('shelf')->insertGetId([
            'containerid' => $containerId,
            'shelfsize' => $shelfSize,
            'datelastcleaned' => $dateLastCleaned,
            'isshared' => $isShared,
        ], 'shelfid');

        DB::table('ownsshelf')->insert([
            'shelfid' => $shelfid,
            'containerid' => $containerId,
            'userid' => $userId,
        ]);

        return $shelfid;
    }
}
