<?php

declare(strict_types=1);

use App\Domain\AiAssistant\Services\SopAiAssistantService;

test('sop ai assistant analyzes mutasi complaint and suggests tripartite workflow', function () {
    $service = new SopAiAssistantService;

    $analysis = $service->analyze(
        subject: 'Kendala berkas mutasi keluar',
        description: 'Saya ingin mutasi kendaraan dari Samsat Manyar Surabaya ke Malang tapi berkas fiskal belum terbit.'
    );

    expect($analysis['category_code'])->toBe('MUTASI_KELUAR')
        ->and($analysis['suggested_agency'])->toBe('POLRI')
        ->and($analysis['confidence_score'])->toBeGreaterThanOrEqual(0.95)
        ->and($analysis['human_review_required'])->toBeTrue()
        ->and(count($analysis['required_subtasks']))->toBeGreaterThanOrEqual(2);
});

test('sop ai assistant analyzes balik nama complaint and references pemutihan program', function () {
    $service = new SopAiAssistantService;

    $analysis = $service->analyze(
        subject: 'Pertanyaan biaya balik nama motor bekas',
        description: 'Apakah ada pembebasan bea balik nama kedua untuk motor beat plat L?'
    );

    expect($analysis['category_code'])->toBe('BALIK_NAMA')
        ->and($analysis['suggested_agency'])->toBe('BAPENDA')
        ->and($analysis['draft_solution'])->toContain('BBN-KB II')
        ->and($analysis['draft_solution'])->toContain('Pemutihan');
});
