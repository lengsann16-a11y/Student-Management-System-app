<?php

namespace Tests\Unit;

use App\Services\GradeScale;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;

class GradeScaleTest extends TestCase
{
    public function test_it_calculates_percentages_and_grade_points(): void
    {
        $percentage = GradeScale::percentage(45, 50);

        $this->assertSame(90.0, $percentage);
        $this->assertSame('A', GradeScale::letterGrade($percentage));
        $this->assertSame(4.0, GradeScale::gradePoints($percentage));
    }

    public function test_it_applies_standard_letter_grade_thresholds(): void
    {
        $this->assertSame('B', GradeScale::letterGrade(89.99));
        $this->assertSame('C', GradeScale::letterGrade(79.99));
        $this->assertSame('D', GradeScale::letterGrade(69.99));
        $this->assertSame('F', GradeScale::letterGrade(59.99));
    }

    public function test_it_rejects_a_non_positive_maximum_score(): void
    {
        $this->expectException(InvalidArgumentException::class);

        GradeScale::percentage(10, 0);
    }
}
