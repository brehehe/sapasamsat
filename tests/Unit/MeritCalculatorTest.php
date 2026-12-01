<?php

declare(strict_types=1);

use App\Domain\Analytics\Services\MeritCalculatorService;

test('merit calculator calculates score from sla, volume, and satisfaction components', function () {
    $service = new MeritCalculatorService;

    // 300 tiket = 100% volume (30 poin), 100% sla = 40 poin, 100% kepuasan = 30 poin -> Total 100.0
    $perfectScore = $service->calculateScore(300, 100.0, 100.0);
    expect($perfectScore)->toBe(100.0);

    // Kasus riil Bripda Andi: 318 tiket, SLA 98.4%, IKM 98.0%, bonus 0.5
    $scoreAndi = $service->calculateScore(318, 98.4, 98.0, 0.5);
    expect($scoreAndi)->toBeGreaterThanOrEqual(98.0);
});

test('merit calculator clamps final score between 0 and 100', function () {
    $service = new MeritCalculatorService;

    $overScore = $service->calculateScore(500, 100.0, 100.0, 10.0);
    expect($overScore)->toBe(100.0);

    $negativeScore = $service->calculateScore(0, 0.0, 0.0, -10.0);
    expect($negativeScore)->toBe(0.0);
});

test('merit leaderboard returns ranked officers with proper badges', function () {
    $service = new MeritCalculatorService;
    $leaderboard = $service->getLeaderboard();

    expect($leaderboard)->toBeArray()
        ->and(count($leaderboard))->toBeGreaterThanOrEqual(3);

    expect($leaderboard[0]['rank'])->toBe(1);
    expect($leaderboard[0]['badge'])->toContain('Emas');
    expect($leaderboard[1]['rank'])->toBe(2);
    expect($leaderboard[1]['badge'])->toContain('Perak');
    expect($leaderboard[2]['rank'])->toBe(3);
    expect($leaderboard[2]['badge'])->toContain('Perunggu');
});
