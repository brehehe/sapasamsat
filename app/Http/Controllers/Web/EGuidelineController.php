<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\EGuideline;
use App\Models\Office;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class EGuidelineController extends Controller
{
    /**
     * Tampilkan perpustakaan E-Pedoman per Kantor Samsat & Instansi Pembina dengan Flipbook Viewer.
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = Auth::user();
        $officeFilter = $request->query('office_id');
        $orgFilter = $request->query('organization_id');
        $categoryFilter = $request->query('category');
        $search = trim((string) $request->query('search', ''));

        $query = EGuideline::query()
            ->with(['office:id,code,name', 'organization:id,code,name', 'uploader:id,name'])
            ->where('is_active', true)
            ->latest();

        if ($officeFilter) {
            $query->where('office_id', $officeFilter);
        }

        if ($orgFilter) {
            $query->where('organization_id', $orgFilter);
        }

        if ($categoryFilter) {
            $query->where('category', strtoupper($categoryFilter));
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'ilike', "%{$search}%")
                    ->orWhere('description', 'ilike', "%{$search}%");
            });
        }

        $guidelines = $query->get()->map(fn (EGuideline $item) => [
            'id' => $item->id,
            'title' => $item->title,
            'slug' => $item->slug,
            'category' => $item->category,
            'version' => $item->version,
            'description' => $item->description,
            'office_id' => $item->office_id,
            'office_name' => $item->office?->name,
            'office_code' => $item->office?->code,
            'organization_id' => $item->organization_id,
            'organization_name' => $item->organization?->name,
            'organization_code' => $item->organization?->code,
            'file_name' => $item->file_name,
            'file_size_kb' => max(1, (int) round($item->file_size / 1024)),
            'pdf_url' => route('e-pedoman.pdf', $item->id, false),
            'download_url' => route('e-pedoman.pdf', ['guideline' => $item->id, 'download' => 1], false),
            'uploader_name' => $item->uploader?->name ?? 'Admin Pusat',
            'updated_at' => $item->updated_at->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y'),
        ]);

        $offices = Office::where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']);
        $organizations = Organization::where('is_active', true)->orderBy('code')->get(['id', 'code', 'name']);

        $canManage = $user->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat', 'supervisor_cso']);

        return Inertia::render('EPedoman/Index', [
            'guidelines' => $guidelines,
            'offices' => $offices,
            'organizations' => $organizations,
            'canManage' => $canManage,
            'filters' => [
                'office_id' => $officeFilter,
                'organization_id' => $orgFilter,
                'category' => $categoryFilter,
                'search' => $search,
            ],
        ]);
    }

    /**
     * Unggah buku pedoman PDF baru untuk kantor Samsat atau instansi pembina.
     */
    public function store(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        if (! $user->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat', 'supervisor_cso'])) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengunggah E-Pedoman.');
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'min:3', 'max:200'],
            'category' => ['required', 'string', 'in:SAMSAT,POLRI_REGIDENT,BAPENDA_PAJAK,JASA_RAHARJA,SOP_UMUM'],
            'office_id' => ['nullable', 'uuid', 'exists:offices,id'],
            'organization_id' => ['nullable', 'uuid', 'exists:organizations,id'],
            'version' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string', 'max:20000'],
            'pdf_file' => ['required', 'file', 'mimes:pdf', 'max:20480'],
        ], [
            'title.required' => 'Judul buku pedoman wajib diisi.',
            'description.max' => 'Ringkasan isi pedoman maksimal 20.000 karakter.',
            'pdf_file.required' => 'Berkas PDF buku pedoman wajib diunggah.',
            'pdf_file.mimes' => 'Berkas harus berformat PDF.',
            'pdf_file.max' => 'Ukuran berkas PDF maksimal 20 MB.',
        ]);

        $file = $request->file('pdf_file');
        $storedPath = $file->store('pedoman', 'local');
        if (! is_string($storedPath) || $storedPath === '') {
            return redirect()->back()->withErrors([
                'pdf_file' => 'Gagal menyimpan berkas PDF ke penyimpanan server.',
            ]);
        }
        $originalName = $file->getClientOriginalName();
        $slug = Str::slug($validated['title']).'-'.Str::lower(Str::random(5));

        EGuideline::create([
            'title' => trim($validated['title']),
            'slug' => $slug,
            'category' => strtoupper($validated['category']),
            'office_id' => $validated['office_id'] ?? null,
            'organization_id' => $validated['organization_id'] ?? null,
            'version' => trim((string) ($validated['version'] ?? 'v1.0')),
            'description' => ! empty($validated['description']) ? trim((string) $validated['description']) : null,
            'file_path' => $storedPath,
            'file_name' => $originalName,
            'file_size' => $file->getSize() ?: 0,
            'is_active' => true,
            'uploaded_by' => $user->id,
        ]);

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'E-Pedoman Diunggah',
            'message' => 'Buku pedoman PDF berhasil disimpan dan siap dibaca melalui Flipbook.',
        ]);
    }

    /**
     * Stream inline atau unduh berkas PDF E-Pedoman.
     */
    public function showPdf(Request $request, EGuideline $guideline): BinaryFileResponse
    {
        if (! Storage::disk('local')->exists($guideline->file_path)) {
            abort(404, 'Berkas PDF pedoman tidak ditemukan.');
        }

        $path = Storage::disk('local')->path($guideline->file_path);
        $disposition = $request->boolean('download') ? 'attachment' : 'inline';
        $safeFilename = preg_replace('/[^A-Za-z0-9._-]/', '_', basename((string) $guideline->file_name)) ?: 'pedoman.pdf';

        return response()->file($path, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => $disposition.'; filename="'.$safeFilename.'"',
        ]);
    }

    /**
     * Hapus E-Pedoman dari perpustakaan.
     */
    public function destroy(EGuideline $guideline): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        if (! $user->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat', 'supervisor_cso'])) {
            abort(403, 'Anda tidak memiliki hak akses untuk menghapus E-Pedoman.');
        }

        $guideline->delete();

        return redirect()->back()->with('toast', [
            'type' => 'success',
            'title' => 'E-Pedoman Dihapus',
            'message' => 'Buku pedoman berhasil dihapus dari daftar.',
        ]);
    }
}
