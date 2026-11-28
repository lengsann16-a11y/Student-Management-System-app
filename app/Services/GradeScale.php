<?php

namespace App\Services;

use InvalidArgumentException;

class GradeScale
{
    public static function percentage(float|int|string $score, float|int|string $maxScore): float
    {
        $maxScore = (float) $maxScore;

        if ($maxScore <= 0) {
            throw new InvalidArgumentException('Maximum score must be greater than zero.');
        }

        return round(((float) $score / $maxScore) * 100, 2);
    }

    public static function letterGrade(float $percentage): string
    {
        return match (true) {
            $percentage >= 90 => 'A',
            $percentage >= 80 => 'B',
            $percentage >= 70 => 'C',
            $percentage >= 60 => 'D',
            default => 'F',
        };
    }

    public static function gradePoints(float $percentage): float
    {
        return match (self::letterGrade($percentage)) {
            'A' => 4.0,
            'B' => 3.0,
            'C' => 2.0,
            'D' => 1.0,
            default => 0.0,
        };
    }
}
