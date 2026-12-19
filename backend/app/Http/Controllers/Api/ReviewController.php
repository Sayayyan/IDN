<?php

namespace App\Http\Controllers\Api;

use App\Services\SmartReviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class ReviewController extends Controller
{
    public function __construct(private readonly SmartReviewService $review) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->review->forUser($request->user())]);
    }
}
