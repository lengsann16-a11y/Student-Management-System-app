<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Student Report Card</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #1f2937; font-size: 12px; }
        h1, h2 { color: #111827; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0 20px; }
        th, td { border: 1px solid #d1d5db; padding: 6px; text-align: left; }
        th { background: #f3f4f6; }
    </style>
</head>
<body>
    <h1>Student Report Card</h1>
    <p><strong>Student:</strong> {{ $student->name }} ({{ $student->email }})</p>
    <p><strong>Overall GPA:</strong> {{ $gpa === null ? 'N/A' : number_format($gpa, 2) }}</p>

    <h2>Courses and Grades</h2>
    <table>
        <thead>
            <tr>
                <th>Course</th>
                <th>Credits</th>
                <th>Assessment</th>
                <th>Score</th>
                <th>Percent</th>
                <th>Letter</th>
                <th>GPA Points</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($courses as $courseReport)
                @forelse ($courseReport['grades'] as $grade)
                    <tr>
                        <td>{{ $courseReport['course']->code }} - {{ $courseReport['course']->title }}</td>
                        <td>{{ $courseReport['course']->credits }}</td>
                        <td>{{ $grade['assessment_name'] }}</td>
                        <td>{{ number_format($grade['score'], 2) }} / {{ number_format($grade['max_score'], 2) }}</td>
                        <td>{{ number_format($grade['percentage'], 2) }}%</td>
                        <td>{{ $grade['letter_grade'] }}</td>
                        <td>{{ number_format($grade['gpa_points'], 2) }}</td>
                    </tr>
                @empty
                    <tr>
                        <td>{{ $courseReport['course']->code }} - {{ $courseReport['course']->title }}</td>
                        <td>{{ $courseReport['course']->credits }}</td>
                        <td colspan="5">No grades recorded</td>
                    </tr>
                @endforelse
            @empty
                <tr><td colspan="7">No course enrollments found.</td></tr>
            @endforelse
        </tbody>
    </table>

    <h2>Attendance</h2>
    <table>
        <thead>
            <tr><th>Date</th><th>Course</th><th>Status</th></tr>
        </thead>
        <tbody>
            @forelse ($attendances as $attendance)
                <tr>
                    <td>{{ $attendance['date']->toDateString() }}</td>
                    <td>{{ $attendance['course']->code }} - {{ $attendance['course']->title }}</td>
                    <td>{{ ucfirst($attendance['status']) }}</td>
                </tr>
            @empty
                <tr><td colspan="3">No attendance records found.</td></tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
