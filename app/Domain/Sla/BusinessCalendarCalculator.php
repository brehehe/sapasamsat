<?php

declare(strict_types=1);

namespace App\Domain\Sla;

use App\Models\BusinessCalendar;
use Carbon\Carbon;

class BusinessCalendarCalculator
{
    public const DEFAULT_TIMEZONE = 'Asia/Jakarta';

    /**
     * Hitung waktu jatuh tempo SLA (response atau resolution) berdasarkan jam kerja kalender.
     */
    public function calculateDueAt(
        Carbon $fromUtc,
        int $targetMinutes,
        ?BusinessCalendar $calendar = null
    ): Carbon {
        $calendar ??= $this->getDefaultCalendar();
        $tz = $calendar->timezone ?? self::DEFAULT_TIMEZONE;

        $current = $fromUtc->copy()->setTimezone($tz);
        $minutesLeft = $targetMinutes;

        // Pastikan kursor waktu mulai dari waktu kerja yang sah
        $current = $this->fastForwardToWorkingTime($current, $calendar);

        while ($minutesLeft > 0) {
            $dayKey = strtolower($current->format('l'));
            $hours = $calendar->working_hours[$dayKey] ?? null;

            if (! $hours || $this->isHoliday($current, $calendar)) {
                $current = $this->moveToNextWorkingDay($current, $calendar);

                continue;
            }

            [$endHour, $endMinute] = explode(':', $hours['end']);
            $windowEnd = $current->copy()->setTime((int) $endHour, (int) $endMinute, 0);

            if ($current->greaterThanOrEqualTo($windowEnd)) {
                $current = $this->moveToNextWorkingDay($current, $calendar);

                continue;
            }

            $availableMinutesToday = (int) $current->diffInMinutes($windowEnd);

            if ($minutesLeft <= $availableMinutesToday) {
                $current->addMinutes($minutesLeft);
                $minutesLeft = 0;
            } else {
                $minutesLeft -= $availableMinutesToday;
                $current = $this->moveToNextWorkingDay($current, $calendar);
            }
        }

        return $current->setTimezone('UTC');
    }

    /**
     * Majukan kursor waktu ke jam kerja berikutnya jika berada di luar jam operasional.
     */
    public function fastForwardToWorkingTime(Carbon $time, BusinessCalendar $calendar): Carbon
    {
        $current = $time->copy();

        while (! $this->isWorkingTime($current, $calendar)) {
            $dayKey = strtolower($current->format('l'));
            $hours = $calendar->working_hours[$dayKey] ?? null;

            if ($hours && ! $this->isHoliday($current, $calendar)) {
                [$startHour, $startMinute] = explode(':', $hours['start']);
                $windowStart = $current->copy()->setTime((int) $startHour, (int) $startMinute, 0);

                if ($current->lessThan($windowStart)) {
                    return $windowStart;
                }
            }

            $current = $this->moveToNextWorkingDay($current, $calendar);
        }

        return $current;
    }

    /**
     * Pindah ke awal jam kerja hari kerja berikutnya.
     */
    public function moveToNextWorkingDay(Carbon $time, BusinessCalendar $calendar): Carbon
    {
        $next = $time->copy()->addDay()->startOfDay();

        while (true) {
            $dayKey = strtolower($next->format('l'));
            $hours = $calendar->working_hours[$dayKey] ?? null;

            if ($hours && ! $this->isHoliday($next, $calendar)) {
                [$startHour, $startMinute] = explode(':', $hours['start']);

                return $next->setTime((int) $startHour, (int) $startMinute, 0);
            }

            $next->addDay();
        }
    }

    /**
     * Periksa apakah saat ini berada dalam rentang jam kerja.
     */
    public function isWorkingTime(Carbon $time, BusinessCalendar $calendar): bool
    {
        if ($this->isHoliday($time, $calendar)) {
            return false;
        }

        $dayKey = strtolower($time->format('l'));
        $hours = $calendar->working_hours[$dayKey] ?? null;

        if (! $hours) {
            return false;
        }

        [$startHour, $startMinute] = explode(':', $hours['start']);
        [$endHour, $endMinute] = explode(':', $hours['end']);

        $windowStart = $time->copy()->setTime((int) $startHour, (int) $startMinute, 0);
        $windowEnd = $time->copy()->setTime((int) $endHour, (int) $endMinute, 0);

        return $time->greaterThanOrEqualTo($windowStart) && $time->lessThan($windowEnd);
    }

    /**
     * Periksa apakah tanggal tertentu adalah hari libur kalender.
     */
    public function isHoliday(Carbon $time, BusinessCalendar $calendar): bool
    {
        $dateStr = $time->format('Y-m-d');
        $holidays = $calendar->holiday_dates ?? [];

        return in_array($dateStr, $holidays, true);
    }

    /**
     * Hitung durasi kerja yang telah terpakai dalam menit antara dua timestamp.
     */
    public function calculateElapsedWorkingMinutes(
        Carbon $fromUtc,
        Carbon $toUtc,
        ?BusinessCalendar $calendar = null
    ): int {
        $calendar ??= $this->getDefaultCalendar();
        $tz = $calendar->timezone ?? self::DEFAULT_TIMEZONE;

        $start = $fromUtc->copy()->setTimezone($tz);
        $end = $toUtc->copy()->setTimezone($tz);

        if ($start->greaterThanOrEqualTo($end)) {
            return 0;
        }

        $totalMinutes = 0;
        $current = $this->fastForwardToWorkingTime($start, $calendar);

        while ($current->lessThan($end)) {
            $dayKey = strtolower($current->format('l'));
            $hours = $calendar->working_hours[$dayKey] ?? null;

            if (! $hours || $this->isHoliday($current, $calendar)) {
                $current = $this->moveToNextWorkingDay($current, $calendar);

                continue;
            }

            [$endHour, $endMinute] = explode(':', $hours['end']);
            $windowEnd = $current->copy()->setTime((int) $endHour, (int) $endMinute, 0);

            $effectiveEnd = $end->lessThan($windowEnd) ? $end : $windowEnd;

            if ($current->lessThan($effectiveEnd)) {
                $totalMinutes += (int) $current->diffInMinutes($effectiveEnd);
            }

            if ($end->lessThanOrEqualTo($windowEnd)) {
                break;
            }

            $current = $this->moveToNextWorkingDay($current, $calendar);
        }

        return $totalMinutes;
    }

    public function getDefaultCalendar(): BusinessCalendar
    {
        return BusinessCalendar::query()->where('is_default', true)->first()
            ?? BusinessCalendar::query()->first()
            ?? new BusinessCalendar([
                'name' => 'Default WIB Calendar',
                'timezone' => self::DEFAULT_TIMEZONE,
                'working_hours' => [
                    'monday' => ['start' => '08:00', 'end' => '15:00'],
                    'tuesday' => ['start' => '08:00', 'end' => '15:00'],
                    'wednesday' => ['start' => '08:00', 'end' => '15:00'],
                    'thursday' => ['start' => '08:00', 'end' => '15:00'],
                    'friday' => ['start' => '08:00', 'end' => '14:00'],
                    'saturday' => ['start' => '08:00', 'end' => '12:00'],
                ],
                'holiday_dates' => [],
                'is_default' => true,
            ]);
    }
}
