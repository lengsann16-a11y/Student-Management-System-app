<?php

use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\CourseStudentController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\GradeController;
use App\Http\Controllers\Api\SchoolClassController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\TeacherController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::put('/me/avatar', [StudentController::class, 'updateOwnAvatar']);
        Route::get('/dashboard', DashboardController::class);
        Route::get('/teachers', [TeacherController::class, 'index']);
        Route::get('/school-classes', [SchoolClassController::class, 'index']);

        Route::apiResource('students', StudentController::class);
        Route::get('/students/{student}/schedule', [StudentController::class, 'schedule']);
        Route::get('/students/{student}/report-card.pdf', [StudentController::class, 'reportCard']);
        Route::put('/students/{student}/avatar', [StudentController::class, 'updateAvatar']);

        Route::apiResource('courses', CourseController::class);
        Route::get('/courses/{course}/students', [CourseStudentController::class, 'index']);
        Route::post('/courses/{course}/students', [CourseStudentController::class, 'store']);
        Route::delete('/courses/{course}/students/{student}', [CourseStudentController::class, 'destroy']);
        Route::get('/attendances', [AttendanceController::class, 'index']);
        Route::post('/courses/{course}/attendance/bulk', [AttendanceController::class, 'storeBulk']);

        Route::apiResource('grades', GradeController::class)->only([
            'index',
            'show',
            'store',
            'update',
            'destroy',
        ]);
    });
});
