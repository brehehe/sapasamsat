<?php

declare(strict_types=1);

use App\Domain\Sla\BusinessCalendarCalculator;
use App\Models\BusinessCalendar;
use Carbon\Carbon;

test('kalkulator kalender bisnis menghitung batas jatuh tempo dalam jam kerja wib', function () {
    $calculator = new BusinessCalendarCalculator;

    $calendar = new BusinessCalendar([
        'timezone' => 'Asia/Jakarta',
        'working_hours' => [
            'monday' => ['start' => '08:00', 'end' => '15:00'], // 7 jam = 420 menit
            'tuesday' => ['start' => '08:00', 'end' => '15:00'],
            'wednesday' => ['start' => '08:00', 'end' => '15:00'],
            'thursday' => ['start' => '08:00', 'end' => '15:00'],
            'friday' => ['start' => '08:00', 'end' => '14:00'],
            'saturday' => ['start' => '08:00', 'end' => '12:00'],
        ],
        'holiday_dates' => ['2026-11-25'], // Rabu libur
    ]);

    // Mulai Senin jam 09:00 WIB (02:00 UTC) dengan target 120 menit (2 jam)
    $startMondayUtc = Carbon::parse('2026-11-23 02:00:00', 'UTC');
    $dueUtc = $calculator->calculateDueAt($startMondayUtc, 120, $calendar);

    // Harus jatuh tempo Senin jam 11:00 WIB (04:00 UTC)
    expect($dueUtc->setTimezone('Asia/Jakarta')->format('Y-m-d H:i'))->toBe('2026-11-23 11:00');
});

test('kalkulator kalender bisnis melompati hari libur dan akhir pekan', function () {
    $calculator = new BusinessCalendarCalculator;

    $calendar = new BusinessCalendar([
        'timezone' => 'Asia/Jakarta',
        'working_hours' => [
            'monday' => ['start' => '08:00', 'end' => '15:00'],
            'tuesday' => ['start' => '08:00', 'end' => '15:00'],
            'wednesday' => ['start' => '08:00', 'end' => '15:00'],
            'thursday' => ['start' => '08:00', 'end' => '15:00'],
            'friday' => ['start' => '08:00', 'end' => '14:00'],
            'saturday' => ['start' => '08:00', 'end' => '12:00'],
        ],
        'holiday_dates' => ['2026-11-25'], // Rabu 25 Nov 2026 libur
    ]);

    // Mulai Selasa jam 14:00 WIB (sisa 60 menit kerja hari Selasa) dengan target 120 menit
    // 60 menit terpakai di Selasa (14:00 - 15:00), Rabu libur -> 60 menit sisanya di Kamis jam 08:00 - 09:00 WIB
    $startTuesdayUtc = Carbon::parse('2026-11-24 07:00:00', 'UTC'); // 14:00 WIB
    $dueUtc = $calculator->calculateDueAt($startTuesdayUtc, 120, $calendar);

    expect($dueUtc->setTimezone('Asia/Jakarta')->format('Y-m-d H:i'))->toBe('2026-11-26 09:00');
});

test('kalkulator otomatis memajukan waktu jika diajukan di luar jam kerja', function () {
    $calculator = new BusinessCalendarCalculator;

    $calendar = new BusinessCalendar([
        'timezone' => 'Asia/Jakarta',
        'working_hours' => [
            'monday' => ['start' => '08:00', 'end' => '15:00'],
        ],
        'holiday_dates' => [],
    ]);

    // Tiket masuk Minggu malam jam 21:00 WIB
    $sundayNightUtc = Carbon::parse('2026-11-22 14:00:00', 'UTC'); // 21:00 WIB
    $dueUtc = $calculator->calculateDueAt($sundayNightUtc, 60, $calendar);

    // Harus mulai dari Senin 08:00 WIB + 60 menit = Senin 09:00 WIB
    expect($dueUtc->setTimezone('Asia/Jakarta')->format('Y-m-d H:i'))->toBe('2026-11-23 09:00');
});
