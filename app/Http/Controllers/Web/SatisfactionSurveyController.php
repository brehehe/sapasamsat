<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\SatisfactionSurvey;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SatisfactionSurveyController extends Controller
{
    /**
     * Tampilkan formulir survei kepuasan masyarakat (IKM) berdasarkan token unik pelapor.
     */
    public function show(string $token): Response
    {
        $survey = SatisfactionSurvey::query()
            ->with(['ticket.category', 'office'])
            ->where('token', $token)
            ->firstOrFail();

        return Inertia::render('Public/Survey', [
            'survey' => [
                'token' => $survey->token,
                'is_submitted' => (bool) $survey->is_submitted,
                'submitted_at' => $survey->submitted_at?->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y HH:mm'),
                'overall_rating' => $survey->overall_rating,
                'ikm_index' => $survey->ikm_index,
                'feedback' => $survey->feedback,
                'ticket_number' => $survey->ticket?->public_number ?? 'SAPA-UMUM',
                'category_name' => $survey->ticket?->category?->name ?? 'Layanan Samsat Jawa Timur',
                'office_name' => $survey->office?->name ?? 'Samsat Terpadu Jawa Timur',
            ],
        ]);
    }

    /**
     * Simpan evaluasi survei kepuasan masyarakat 5 dimensi standar Permenpan RB.
     */
    public function submit(Request $request, string $token): RedirectResponse
    {
        $survey = SatisfactionSurvey::where('token', $token)->firstOrFail();

        if ($survey->is_submitted) {
            return redirect()->back()->with('toast', [
                'type' => 'warning',
                'title' => 'Survei Sudah Diisi',
                'message' => 'Penilaian survei untuk tiket ini sudah pernah dikirimkan sebelumnya.',
            ]);
        }

        $validated = $request->validate([
            'speed_score' => ['required', 'integer', 'min:1', 'max:5'],
            'access_score' => ['required', 'integer', 'min:1', 'max:5'],
            'hospitality_score' => ['required', 'integer', 'min:1', 'max:5'],
            'clarity_score' => ['required', 'integer', 'min:1', 'max:5'],
            'quality_score' => ['required', 'integer', 'min:1', 'max:5'],
            'feedback' => ['nullable', 'string', 'max:500'],
        ]);

        $ikmIndex = SatisfactionSurvey::calculateIkm(
            (int) $validated['speed_score'],
            (int) $validated['access_score'],
            (int) $validated['hospitality_score'],
            (int) $validated['clarity_score'],
            (int) $validated['quality_score']
        );

        $overallRating = (int) round(($validated['speed_score'] + $validated['access_score'] + $validated['hospitality_score'] + $validated['clarity_score'] + $validated['quality_score']) / 5);

        $survey->update([
            'speed_score' => $validated['speed_score'],
            'access_score' => $validated['access_score'],
            'hospitality_score' => $validated['hospitality_score'],
            'clarity_score' => $validated['clarity_score'],
            'quality_score' => $validated['quality_score'],
            'overall_rating' => $overallRating,
            'ikm_index' => $ikmIndex,
            'feedback' => $validated['feedback'] ?? null,
            'is_submitted' => true,
            'submitted_at' => now(),
        ]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Penilaian Berhasil Disimpan',
            'message' => 'Terima kasih atas penilaian Anda dengan indeks IKM '.number_format($ikmIndex, 1).'/100 untuk Samsat Jawa Timur.',
        ]);
    }
}
