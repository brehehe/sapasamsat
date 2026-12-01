<?php

declare(strict_types=1);

namespace App\Domain\Ticketing\Services;

use App\Models\Office;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class TicketNumberGenerator
{
    /**
     * Generate an atomic, collision-free ticket number using PostgreSQL UPSERT RETURNING
     * Format: SAPA-{OFFICE_CODE}-{YYYYMMDD}-{SEQ_4_DIGIT}
     */
    public function generate(Office $office, ?Carbon $date = null): string
    {
        $date = $date ?? Carbon::now('Asia/Jakarta');
        $dateStr = $date->format('Y-m-d');
        $dateCompact = $date->format('Ymd');
        $officeCode = strtoupper(preg_replace('/[^A-Z0-9]/', '', $office->code));

        $sql = '
            INSERT INTO ticket_sequences (office_id, sequence_date, last_value)
            VALUES (?, ?, 1)
            ON CONFLICT (office_id, sequence_date)
            DO UPDATE SET last_value = ticket_sequences.last_value + 1
            RETURNING last_value;
        ';

        $result = DB::selectOne($sql, [$office->id, $dateStr]);
        $seq = (int) ($result->last_value ?? 1);

        $seqPadded = str_pad((string) $seq, 4, '0', STR_PAD_LEFT);

        return "SAPA-{$officeCode}-{$dateCompact}-{$seqPadded}";
    }
}
