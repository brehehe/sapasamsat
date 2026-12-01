<?php

declare(strict_types=1);

use App\Domain\Integration\Services\TripartiteIntegrationService;

test('tripartite integration checks regident polri and returns ranmor data', function () {
    $service = new TripartiteIntegrationService;
    $result = $service->checkRegidentPolri('L 1234 AB');

    expect($result['status'])->toBe('SUCCESS')
        ->and($result['agency'])->toBe('POLRI')
        ->and($result['block_status'])->toBe('TIDAK ADA BLOKIR')
        ->and($result['stnk_expiry'])->not->toBeEmpty();
});

test('tripartite integration checks bapenda pkb and returns tax calculation with pemutihan', function () {
    $service = new TripartiteIntegrationService;
    $result = $service->checkBapendaPkb('L 1234 AB');

    expect($result['status'])->toBe('SUCCESS')
        ->and($result['agency'])->toBe('BAPENDA')
        ->and($result['pkb_pokok'])->toBeGreaterThan(0)
        ->and($result['incentive_program'])->toContain('Pemutihan');
});

test('tripartite integration checks jasa raharja insurance status', function () {
    $service = new TripartiteIntegrationService;
    $result = $service->checkJasaRaharja('L 1234 AB');

    expect($result['status'])->toBe('SUCCESS')
        ->and($result['agency'])->toBe('JASA_RAHARJA')
        ->and($result['insurance_status'])->toContain('SWDKLLJ');
});

test('tripartite integration handles offline fallback gracefully', function () {
    $service = new TripartiteIntegrationService;
    $result = $service->checkRegidentPolri('L 1234 AB', forceOffline: true);

    expect($result['status'])->toBe('OFFLINE_MODE')
        ->and($result['is_fallback'])->toBeTrue()
        ->and($result['message'])->toContain('pemeliharaan');
});
