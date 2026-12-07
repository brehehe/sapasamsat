<?php

declare(strict_types=1);

use App\Http\Controllers\Web\AiAssistantController;
use App\Http\Controllers\Web\AnalyticsController;
use App\Http\Controllers\Web\AuditLogController;
use App\Http\Controllers\Web\AuthController;
use App\Http\Controllers\Web\DashboardController;
use App\Http\Controllers\Web\DataMiningController;
use App\Http\Controllers\Web\EGuidelineController;
use App\Http\Controllers\Web\EscalationController;
use App\Http\Controllers\Web\FaqController;
use App\Http\Controllers\Web\IkmSurveyController;
use App\Http\Controllers\Web\IntegrationController;
use App\Http\Controllers\Web\MeritController;
use App\Http\Controllers\Web\OrganizationController;
use App\Http\Controllers\Web\PublicHomeController;
use App\Http\Controllers\Web\PublicTicketController;
use App\Http\Controllers\Web\PublicTrackingController;
use App\Http\Controllers\Web\ReportController;
use App\Http\Controllers\Web\SatisfactionSurveyController;
use App\Http\Controllers\Web\ServiceScheduleController;
use App\Http\Controllers\Web\SettingsController;
use App\Http\Controllers\Web\TaskController;
use App\Http\Controllers\Web\TicketCommentController;
use App\Http\Controllers\Web\TicketController;
use App\Http\Controllers\Web\TicketTaskController;
use App\Http\Controllers\Web\TicketTransitionController;
use App\Http\Controllers\Web\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes - SAPA Samsat (Sistem Aplikasi Pengaduan & Aspirasi Samsat)
|--------------------------------------------------------------------------
*/

// Beranda Resmi Layanan Publik SAPA Samsat
Route::get('/', [PublicHomeController::class, 'index'])->name('home');

// Auth Guest Routes
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.post');
});

// Portal Layanan Publik (Fase 4 & 5: Service Excellence & Intelligent Samsat)
Route::prefix('public')->name('public.')->group(function () {
    Route::get('/track', [PublicTrackingController::class, 'index'])->name('track');
    Route::get('/tickets/create', [PublicTicketController::class, 'create'])->name('tickets.create');
    Route::post('/tickets', [PublicTicketController::class, 'store'])->name('tickets.store');
    Route::get('/surveys/{token}', [SatisfactionSurveyController::class, 'show'])->name('surveys.show');
    Route::post('/surveys/{token}', [SatisfactionSurveyController::class, 'submit'])->name('surveys.submit');
    Route::get('/faq', [DashboardController::class, 'faqSurvei'])->name('faq');
    Route::post('/faq/survey', [DashboardController::class, 'submitSurvei'])->name('faq.survey.submit');
});

// Authenticated Routes
Route::middleware('auth')->group(function () {
    // Sesi & Penugasan
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    Route::post('/assignment/switch', [AuthController::class, 'switchAssignment'])->name('assignment.switch');

    // Dashboard Internal
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Basis Pengetahuan, Jadwal Layanan, E-Pedoman Flipbook & Survei Kepuasan (IKM)
    Route::get('/faq-survei', [DashboardController::class, 'faqSurvei'])->name('faq.survei');
    Route::get('/service-schedule', [ServiceScheduleController::class, 'index'])->name('service.schedule');
    Route::get('/ikm', [IkmSurveyController::class, 'index'])->name('ikm.index');
    Route::post('/survei', [DashboardController::class, 'submitSurvei'])->name('survei.submit');

    Route::prefix('e-pedoman')->name('e-pedoman.')->group(function () {
        Route::get('/', [EGuidelineController::class, 'index'])->name('index');
        Route::post('/', [EGuidelineController::class, 'store'])->name('store');
        Route::get('/{guideline}/pdf', [EGuidelineController::class, 'showPdf'])->name('pdf');
        Route::delete('/{guideline}', [EGuidelineController::class, 'destroy'])->name('destroy');
    });

    // Manajemen Tiket Aduan
    Route::prefix('tickets')->name('tickets.')->group(function () {
        Route::get('/status', [TicketController::class, 'status'])->name('status');
        Route::get('/', [TicketController::class, 'index'])->name('index');
        Route::get('/create', [TicketController::class, 'create'])->name('create');
        Route::post('/', [TicketController::class, 'store'])->name('store');
        Route::get('/{ticket}', [TicketController::class, 'show'])->name('show');

        // State Machine Transisi
        Route::post('/{ticket}/transition', [TicketTransitionController::class, 'update'])->name('transition');

        // Komentar
        Route::post('/{ticket}/comments', [TicketCommentController::class, 'store'])->name('comments.store');

        // Sub-tasks multi-instansi (Polri, Bapenda, Jasa Raharja)
        Route::post('/{ticket}/tasks', [TicketTaskController::class, 'store'])->name('tasks.store');
        Route::patch('/{ticket}/tasks/{task}/status', [TicketTaskController::class, 'updateStatus'])->name('tasks.status');
    });

    // Antrean Tugas PIC Lintas Instansi (Fase 2 & 5)
    Route::prefix('tasks')->name('tasks.')->group(function () {
        Route::get('/', [TaskController::class, 'index'])->name('index');
        Route::post('/{task}/resolve', [TaskController::class, 'resolve'])->name('resolve');
    });

    // Monitoring Eskalasi & Breach SLA (Fase 2 & 5)
    Route::prefix('escalations')->name('escalations.')->group(function () {
        Route::get('/', [EscalationController::class, 'index'])->name('index');
        Route::post('/{escalation}/acknowledge', [EscalationController::class, 'acknowledge'])->name('acknowledge');
    });

    // Master Struktur Organisasi, Kantor & Unit Kerja
    Route::get('/organization', [OrganizationController::class, 'index'])->name('organization.index');
    Route::post('/organization/offices', [OrganizationController::class, 'storeOffice'])->name('organization.offices.store');
    Route::put('/organization/offices/{office}', [OrganizationController::class, 'updateOffice'])->name('organization.offices.update');
    Route::post('/organization/units', [OrganizationController::class, 'storeUnit'])->name('organization.units.store');
    Route::put('/organization/units/{unit}', [OrganizationController::class, 'updateUnit'])->name('organization.units.update');

    // Manajemen Pengguna & Penempatan
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/users', [UserController::class, 'index'])->name('users.index');
        Route::post('/users', [UserController::class, 'store'])->name('users.store');
        Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::patch('/users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggle');
        Route::get('/faqs', [FaqController::class, 'index'])->name('faqs.index');
        Route::post('/faqs', [FaqController::class, 'store'])->name('faqs.store');
        Route::put('/faqs/{faq}', [FaqController::class, 'update'])->name('faqs.update');
        Route::patch('/faqs/{faq}/toggle', [FaqController::class, 'toggle'])->name('faqs.toggle');
        Route::delete('/faqs/{faq}', [FaqController::class, 'destroy'])->name('faqs.destroy');
        Route::get('/audit-logs', [AuditLogController::class, 'index'])->name('audit.index');
    });

    // Laporan & Ekspor Analitik (Fase 3: MVP Pilot)
    Route::prefix('reports')->name('reports.')->group(function () {
        Route::get('/', [ReportController::class, 'index'])->name('index');
        Route::post('/', [ReportController::class, 'store'])->name('store');
        Route::get('/download/{type}', [ReportController::class, 'downloadPeriodic'])->name('download.periodic');
        Route::get('/{reportJob}/download', [ReportController::class, 'downloadJob'])->name('download');
    });

    // Modul Manajemen & Analitik Terpisah
    Route::get('/analytics', [AnalyticsController::class, 'index'])->name('analytics.index');
    Route::get('/data-mining', [DataMiningController::class, 'index'])->name('datamining.index');
    Route::get('/merit-system', [MeritController::class, 'index'])->name('merit.index');
    Route::get('/integration', [IntegrationController::class, 'index'])->name('integration.index');
    Route::get('/settings', [SettingsController::class, 'index'])->name('settings.index');
    Route::post('/settings', [SettingsController::class, 'update'])->name('settings.update');

    // AI Assistant & Integrasi Data Terpadu (Fase 5: Intelligent Samsat P2)
    Route::post('/ai/assist', [AiAssistantController::class, 'analyze'])->name('ai.assist');
    Route::get('/integration/check', [IntegrationController::class, 'check'])->name('integration.check');
});
