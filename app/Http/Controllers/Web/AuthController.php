<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    /**
     * Tampilkan halaman formulir login internal.
     */
    public function showLogin(): Response|RedirectResponse
    {
        if (Auth::check()) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('Auth/Login');
    }

    /**
     * Proses autentikasi akun pengguna.
     */
    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'login' => ['required', 'string'],
            'password' => ['required', 'string'],
        ], [
            'login.required' => 'NIP, NRP, atau username wajib diisi.',
            'password.required' => 'Kata sandi wajib diisi.',
        ]);

        $loginInput = trim($credentials['login']);
        $throttleKey = 'login:'.$request->ip().':'.mb_strtolower($loginInput);

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            throw ValidationException::withMessages([
                'login' => "Terlalu banyak percobaan login gagal. Silakan coba kembali dalam {$seconds} detik.",
            ]);
        }

        $user = User::query()
            ->where('login_id', $loginInput)
            ->orWhere('email', $loginInput)
            ->first();

        $attemptSuccess = false;
        if ($user) {
            $attemptSuccess = Auth::attempt(
                ['email' => $user->email, 'password' => $credentials['password']],
                $request->boolean('remember')
            );
        }

        if (! $user || ! $attemptSuccess) {
            RateLimiter::hit($throttleKey, 60);

            throw ValidationException::withMessages([
                'login' => 'Kombinasi identitas dan kata sandi tidak ditemukan dalam sistem.',
            ]);
        }

        RateLimiter::clear($throttleKey);

        if (strtolower($user->status) !== 'active') {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            throw ValidationException::withMessages([
                'login' => 'Akun Anda dinonaktifkan. Silakan hubungi Administrator Samsat.',
            ]);
        }

        $request->session()->regenerate();
        $user->forceFill(['last_login_at' => now()])->save();

        // Tentukan penempatan aktif default
        $primaryAssignment = $user->assignments()
            ->active()
            ->where('is_primary', true)
            ->first()
            ?? $user->assignments()->active()->first();

        if ($primaryAssignment) {
            $request->session()->put('active_assignment_id', $primaryAssignment->id);
        }

        return redirect()->intended(route('dashboard'))->with('toast', [
            'type' => 'success',
            'title' => 'Selamat Datang',
            'message' => 'Berhasil masuk sebagai '.$user->name.'.',
        ]);
    }

    /**
     * Beralih penempatan aktif jika user memiliki beberapa penugasan.
     */
    public function switchAssignment(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'assignment_id' => ['required', 'uuid'],
        ]);

        /** @var User $user */
        $user = Auth::user();

        $assignment = $user->assignments()
            ->where('assignments.id', $validated['assignment_id'])
            ->active()
            ->first();

        if (! $assignment) {
            return back()->with('toast', [
                'type' => 'error',
                'title' => 'Akses Ditolak',
                'message' => 'Penempatan yang dipilih tidak valid atau sudah tidak aktif.',
            ]);
        }

        $request->session()->put('active_assignment_id', $assignment->id);

        return back()->with('toast', [
            'type' => 'info',
            'title' => 'Penempatan Berubah',
            'message' => 'Konteks penugasan berhasil dialihkan.',
        ]);
    }

    /**
     * Proses keluar dari sistem.
     */
    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login')->with('toast', [
            'type' => 'info',
            'title' => 'Sesi Berakhir',
            'message' => 'Anda telah berhasil keluar dari aplikasi SAPA Samsat.',
        ]);
    }
}
