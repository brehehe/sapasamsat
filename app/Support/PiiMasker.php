<?php

declare(strict_types=1);

namespace App\Support;

class PiiMasker
{
    /**
     * Mask NIK KTP (16 digit) menjadi format terlindungi e.g. 3578********0001.
     */
    public static function maskNik(?string $nik): string
    {
        if (! $nik || trim($nik) === '') {
            return '-';
        }

        $clean = trim($nik);
        $len = strlen($clean);

        if ($len < 8) {
            return str_repeat('*', $len);
        }

        $prefix = substr($clean, 0, 4);
        $suffix = substr($clean, -4);
        $maskedLength = max(1, $len - 8);

        return $prefix.str_repeat('*', $maskedLength).$suffix;
    }

    /**
     * Mask Nomor Telepon / HP e.g. 0812****7890.
     */
    public static function maskPhone(?string $phone): string
    {
        if (! $phone || trim($phone) === '') {
            return '-';
        }

        $clean = trim($phone);
        $len = strlen($clean);

        if ($len < 7) {
            return str_repeat('*', $len);
        }

        $prefix = substr($clean, 0, 4);
        $suffix = substr($clean, -4);
        $maskedLength = max(1, $len - 8);

        return $prefix.str_repeat('*', $maskedLength).$suffix;
    }

    /**
     * Mask Nama Wajib Pajak / Pelapor untuk privasi publik e.g. Ahmad Sucipto -> Ahmad S.
     */
    public static function maskName(?string $name): string
    {
        if (! $name || trim($name) === '') {
            return 'Anonim';
        }

        $parts = preg_split('/\s+/', trim($name));
        if (! $parts || count($parts) <= 1) {
            return $name;
        }

        $firstName = $parts[0];
        $rest = array_slice($parts, 1);
        $maskedRest = array_map(fn ($p) => mb_substr($p, 0, 1).'.', $rest);

        return $firstName.' '.implode(' ', $maskedRest);
    }
}
