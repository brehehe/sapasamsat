<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class FaqController extends Controller
{
    /**
     * Tampilkan halaman Master FAQ untuk pengelolaan pertanyaan umum & SOP.
     */
    public function index(Request $request): Response
    {
        $categoryFilter = $request->query('category');
        $search = trim((string) $request->query('search', ''));

        $query = Faq::query()
            ->with('creator:id,name')
            ->orderBy('sort_order')
            ->latest();

        if ($categoryFilter) {
            $query->where('category', $categoryFilter);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('question', 'ilike', "%{$search}%")
                    ->orWhere('answer', 'ilike', "%{$search}%");
            });
        }

        $faqs = $query->get()->map(fn (Faq $faq) => [
            'id' => $faq->id,
            'category' => $faq->category,
            'question' => $faq->question,
            'answer' => $faq->answer,
            'sort_order' => $faq->sort_order,
            'is_active' => (bool) $faq->is_active,
            'creator_name' => $faq->creator?->name ?? 'Admin Pusat',
            'updated_at' => $faq->updated_at->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y'),
        ]);

        $categories = Faq::query()
            ->select('category')
            ->distinct()
            ->orderBy('category')
            ->pluck('category');

        return Inertia::render('Admin/Faqs/Index', [
            'faqs' => $faqs,
            'categories' => $categories,
            'stats' => [
                'total' => Faq::count(),
                'active' => Faq::where('is_active', true)->count(),
                'inactive' => Faq::where('is_active', false)->count(),
            ],
            'filters' => [
                'category' => $categoryFilter,
                'search' => $search,
            ],
        ]);
    }

    /**
     * Simpan FAQ baru.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorizeManage();

        $validated = $request->validate([
            'category' => ['required', 'string', 'max:60'],
            'question' => ['required', 'string', 'min:5', 'max:255'],
            'answer' => ['required', 'string', 'min:5', 'max:3000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['boolean'],
        ], [
            'question.required' => 'Pertanyaan wajib diisi.',
            'answer.required' => 'Jawaban wajib diisi.',
        ]);

        Faq::create([
            'category' => trim($validated['category']),
            'question' => trim($validated['question']),
            'answer' => trim($validated['answer']),
            'sort_order' => $validated['sort_order'] ?? ((int) Faq::max('sort_order') + 1),
            'is_active' => $validated['is_active'] ?? true,
            'created_by' => Auth::id(),
        ]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'FAQ Ditambahkan',
            'message' => 'Pertanyaan umum baru berhasil disimpan dan dipublikasikan.',
        ]);
    }

    /**
     * Perbarui data FAQ.
     */
    public function update(Request $request, Faq $faq): RedirectResponse
    {
        $this->authorizeManage();

        $validated = $request->validate([
            'category' => ['required', 'string', 'max:60'],
            'question' => ['required', 'string', 'min:5', 'max:255'],
            'answer' => ['required', 'string', 'min:5', 'max:3000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['boolean'],
        ]);

        $faq->update([
            'category' => trim($validated['category']),
            'question' => trim($validated['question']),
            'answer' => trim($validated['answer']),
            'sort_order' => $validated['sort_order'] ?? $faq->sort_order,
            'is_active' => $validated['is_active'] ?? $faq->is_active,
        ]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'FAQ Diperbarui',
            'message' => 'Perubahan pertanyaan dan jawaban berhasil disimpan.',
        ]);
    }

    /**
     * Aktifkan atau nonaktifkan FAQ.
     */
    public function toggle(Faq $faq): RedirectResponse
    {
        $this->authorizeManage();

        $faq->update(['is_active' => ! $faq->is_active]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'Status FAQ Diperbarui',
            'message' => $faq->is_active ? 'FAQ diaktifkan.' : 'FAQ dinonaktifkan.',
        ]);
    }

    /**
     * Hapus FAQ (soft delete).
     */
    public function destroy(Faq $faq): RedirectResponse
    {
        $this->authorizeManage();

        $faq->delete();

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'FAQ Dihapus',
            'message' => 'Item FAQ berhasil dihapus dari daftar.',
        ]);
    }

    protected function authorizeManage(): void
    {
        /** @var User|null $user */
        $user = Auth::user();
        if (! $user || ! $user->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat', 'supervisor_cso'])) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengelola Master FAQ.');
        }
    }
}
