<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\UserResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TeacherController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $this->authorize('manage-catalog');

        return UserResource::collection(
            User::query()->where('role', 'teacher')->orderBy('name')->get()
        );
    }
}
