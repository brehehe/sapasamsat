<?php

declare(strict_types=1);

use App\Models\SatisfactionSurvey;

test('satisfaction survey calculates correct ikm index based on 5 dimensions', function () {
    // 5 dimensi nilai 5 -> rata-rata 5/5 * 100 = 100.0
    $perfectIkm = SatisfactionSurvey::calculateIkm(5, 5, 5, 5, 5);
    expect($perfectIkm)->toBe(100.0);

    // 5 dimensi nilai 4 -> rata-rata 4/5 * 100 = 80.0
    $goodIkm = SatisfactionSurvey::calculateIkm(4, 4, 4, 4, 4);
    expect($goodIkm)->toBe(80.0);

    // Variasi riil: 5, 5, 4, 5, 5 -> total 24 / 5 = 4.8 -> 4.8 / 5 * 100 = 96.0
    $sampleIkm = SatisfactionSurvey::calculateIkm(5, 5, 4, 5, 5);
    expect($sampleIkm)->toBe(96.0);
});
