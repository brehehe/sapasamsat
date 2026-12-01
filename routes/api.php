<?php

declare(strict_types=1);

use App\Http\Controllers\Api\V1\TicketApiController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - SAPA Samsat REST API v1
|--------------------------------------------------------------------------
| Sesuai kontrak perancangan docs/planning/06-api-routes-and-contracts.md
*/

Route::prefix('v1')->name('api.v1.')->group(function () {
    Route::middleware('auth')->group(function () {
        Route::get('/tickets', [TicketApiController::class, 'index'])->name('tickets.index');
        Route::post('/tickets', [TicketApiController::class, 'store'])->name('tickets.store');
        Route::get('/tickets/{ticket}', [TicketApiController::class, 'show'])->name('tickets.show');
        Route::post('/tickets/{ticket}/transition', [TicketApiController::class, 'transition'])->name('tickets.transition');
    });
});
