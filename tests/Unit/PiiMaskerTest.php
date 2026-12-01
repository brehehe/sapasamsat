<?php

declare(strict_types=1);

use App\Support\PiiMasker;

test('pii masker masks 16-digit NIK preserving first 4 and last 4 digits', function () {
    $nik = '3578012345670001';
    $masked = PiiMasker::maskNik($nik);

    expect($masked)->toBe('3578********0001')
        ->and(strlen($masked))->toBe(16);
});

test('pii masker masks phone numbers preserving first 4 and last 4 digits', function () {
    $phone = '081234567890';
    $masked = PiiMasker::maskPhone($phone);

    expect($masked)->toBe('0812****7890')
        ->and(strlen($masked))->toBe(12);
});

test('pii masker masks full name preserving first name and abbreviating rest', function () {
    expect(PiiMasker::maskName('Ahmad Sucipto'))->toBe('Ahmad S.')
        ->and(PiiMasker::maskName('Budi Winarno Santoso'))->toBe('Budi W. S.')
        ->and(PiiMasker::maskName('Andi'))->toBe('Andi')
        ->and(PiiMasker::maskName(null))->toBe('Anonim');
});

test('pii masker handles empty or null values gracefully', function () {
    expect(PiiMasker::maskNik(null))->toBe('-')
        ->and(PiiMasker::maskNik(''))->toBe('-')
        ->and(PiiMasker::maskPhone(null))->toBe('-')
        ->and(PiiMasker::maskPhone(''))->toBe('-');
});
