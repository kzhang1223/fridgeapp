<?php

namespace App\Http\Controllers;

use App\Actions\CreateShelfOwnedByUser;
use App\Http\Requests\StoreUserContainerShelfRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class UserContainerShelvesController extends Controller
{
    public function __construct(
        private readonly CreateShelfOwnedByUser $createShelfOwnedByUser,
    ) {}

    /**
     * Create a new shelf in a container and assign it to the given user.
     *
     * @example POST /api/v1/users/3/containers/7/shelves
     * @example {"shelfsize": 10, "datelastcleaned": "2026-01-01", "isshared": true}
     */
    public function store(StoreUserContainerShelfRequest $request, int $userId, int $containerId): JsonResponse
    {
        if (! DB::table('users')->where('userid', $userId)->exists()) {
            return new JsonResponse(['error' => 'User not found'], 404);
        }

        if (! DB::table('container')->where('containerid', $containerId)->exists()) {
            return new JsonResponse(['error' => 'Container not found'], 404);
        }

        $shelfSize = (int) ($request->input('shelfsize') ?? 10);
        $dateLastCleaned = $request->input('datelastcleaned');
        $isShared = $request->boolean('isshared');

        $shelfId = DB::transaction(fn(): int => $this->createShelfOwnedByUser->execute(
            $containerId,
            $userId,
            $shelfSize,
            $dateLastCleaned ?? '1999-01-01',
            $isShared,
        ));

        return new JsonResponse([
            'shelfid' => $shelfId,
            'containerid' => $containerId,
            'userid' => $userId,
        ], 201);
    }
}
