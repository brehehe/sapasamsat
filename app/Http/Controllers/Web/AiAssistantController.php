<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Domain\AiAssistant\Services\SopAiAssistantService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AiAssistantController extends Controller
{
    public function __construct(
        protected SopAiAssistantService $aiService
    ) {}

    /**
     * Analisis aduan cerdas dan hasilkan draft solusi SOP resmi (Human-in-the-Loop).
     */
    public function analyze(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'subject' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:3000'],
        ]);

        $result = $this->aiService->analyze(
            $validated['subject'],
            $validated['description']
        );

        return response()->json([
            'success' => true,
            'data' => $result,
        ]);
    }
}
