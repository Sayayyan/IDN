<?php

namespace App\Http\Controllers\Api;

use App\Services\PassportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class PassportController extends Controller
{
    public function __construct(private readonly PassportService $passport) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->passport->passport($request->user())]);
    }
}
