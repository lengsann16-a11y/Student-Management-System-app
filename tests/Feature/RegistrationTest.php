<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_creates_a_student_and_issues_an_authenticated_token(): void
    {
        $response = $this->postJson('/api/v1/register', [
            'name' => 'New Student',
            'email' => 'new.student@example.com',
            'password' => 'secure-password',
            'password_confirmation' => 'secure-password',
            'role' => 'admin',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.name', 'New Student')
            ->assertJsonPath('user.role', 'student')
            ->assertJsonStructure(['access_token', 'token_type', 'user']);

        $user = User::query()->where('email', 'new.student@example.com')->firstOrFail();
        $this->assertSame('student', $user->role);
        $this->assertTrue(Hash::check('secure-password', $user->password));

        $this->withToken($response->json('access_token'))
            ->getJson('/api/v1/me')
            ->assertOk()
            ->assertJsonPath('data.role', 'student');
    }

    public function test_registration_rejects_duplicate_emails_and_unconfirmed_passwords(): void
    {
        User::factory()->create(['email' => 'existing@example.com']);

        $response = $this->postJson('/api/v1/register', [
            'name' => 'Another Student',
            'email' => 'existing@example.com',
            'password' => 'secure-password',
            'password_confirmation' => 'different-password',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
        $this->assertDatabaseCount('users', 1);
    }
}
