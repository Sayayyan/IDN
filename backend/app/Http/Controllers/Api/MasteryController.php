<?php

namespace App\Http\Controllers\Api;

use App\Services\MasteryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class MasteryController extends Controller
{
    public function __construct(private readonly MasteryService $mastery) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->mastery->forUser($request->user())]);
    }
}
