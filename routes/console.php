<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Scheduler pemantau SLA dan eskalasi otomatis tiap 5 menit (Idempotent)
Schedule::command('sapa:check-sla-escalations')
    ->everyFiveMinutes()
    ->withoutOverlapping();
