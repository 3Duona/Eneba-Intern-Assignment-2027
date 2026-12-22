<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        RateLimiter::clear('auth|127.0.0.1');
    }

    public function test_user_can_register_and_use_returned_token(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Jane Doe',
            'email' => '  Jane@Example.com ',
            'password' => 'secret1234',
            'password_confirmation' => 'secret1234',
        ]);

        $response->assertCreated()
            ->assertJsonStructure([
                'data' => [
                    'user' => ['id', 'name', 'email'],
                    'token',
                ],
            ])
            ->assertJsonPath('data.user.name', 'Jane Doe')
            ->assertJsonPath('data.user.email', 'jane@example.com');

        $user = User::where('email', 'jane@example.com')->firstOrFail();
        $this->assertTrue(Hash::check('secret1234', $user->password));

        $token = $response->json('data.token');
        $this->withToken($token)
            ->getJson('/api/v1/auth/user')
            ->assertOk()
            ->assertExactJson([
                'data' => [
                    'id' => $user->id,
                    'name' => 'Jane Doe',
                    'email' => 'jane@example.com',
                ],
            ]);
    }

    public function test_register_validates_password_length_confirmation_and_unique_email(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Short Pass',
            'email' => 'new@example.com',
            'password' => 'short',
            'password_confirmation' => 'short',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['password']);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Mismatch Pass',
            'email' => 'new@example.com',
            'password' => 'secret1234',
            'password_confirmation' => 'different1234',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['password']);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Dup Email',
            'email' => 'TAKEN@example.com',
            'password' => 'secret1234',
            'password_confirmation' => 'secret1234',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_user_can_login_and_access_user_endpoint(): void
    {
        $user = User::factory()->create([
            'name' => 'Player One',
            'email' => 'player@example.com',
            'password' => 'secret1234',
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'Player@Example.com',
            'password' => 'secret1234',
        ]);

        $response->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'user' => ['id', 'name', 'email'],
                    'token',
                ],
            ])
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.user.email', 'player@example.com');

        $token = $response->json('data.token');
        $this->withToken($token)
            ->getJson('/api/v1/auth/user')
            ->assertOk()
            ->assertJsonPath('data.email', 'player@example.com');
    }

    public function test_login_returns_generic_422_for_wrong_password_or_unknown_email(): void
    {
        User::factory()->create([
            'email' => 'player@example.com',
            'password' => 'secret1234',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'player@example.com',
            'password' => 'wrong-password',
        ])->assertUnprocessable()
            ->assertJsonPath('message', 'Invalid credentials.')
            ->assertJsonPath('errors.email.0', 'Invalid credentials.');

        $this->postJson('/api/v1/auth/login', [
            'email' => 'nobody@example.com',
            'password' => 'secret1234',
        ])->assertUnprocessable()
            ->assertJsonPath('message', 'Invalid credentials.')
            ->assertJsonPath('errors.email.0', 'Invalid credentials.');
    }

    public function test_auth_user_requires_valid_token(): void
    {
        $this->getJson('/api/v1/auth/user')
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);

        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/v1/auth/user')
            ->assertOk()
            ->assertExactJson([
                'data' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ],
            ]);
    }

    public function test_logout_revokes_current_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/v1/auth/logout')
            ->assertNoContent();

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/v1/auth/user')
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);
    }

    public function test_auth_endpoints_are_rate_limited_to_10_requests_per_minute_per_ip(): void
    {
        $ip = '203.0.113.42';

        for ($i = 0; $i < 10; $i++) {
            $this->withServerVariables(['REMOTE_ADDR' => $ip])
                ->postJson('/api/v1/auth/login', [
                    'email' => 'nobody@example.com',
                    'password' => 'secret1234',
                ])
                ->assertUnprocessable();
        }

        $this->withServerVariables(['REMOTE_ADDR' => $ip])
            ->postJson('/api/v1/auth/login', [
                'email' => 'nobody@example.com',
                'password' => 'secret1234',
            ])
            ->assertStatus(429)
            ->assertExactJson(['message' => 'Too many requests.']);
    }

    public function test_cors_allows_configured_frontend_origin_without_credentials(): void
    {
        $allowedResponse = $this->options('/api/v1/auth/login', [], [
            'Origin' => 'http://localhost:5173',
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'Authorization, Content-Type',
        ]);

        $allowedResponse->assertNoContent();
        $allowedResponse->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
        $this->assertNull($allowedResponse->headers->get('Access-Control-Allow-Credentials'));

        $disallowedResponse = $this->options('/api/v1/auth/login', [], [
            'Origin' => 'https://evil.example.com',
            'Access-Control-Request-Method' => 'POST',
        ]);

        $this->assertNotSame(
            'https://evil.example.com',
            $disallowedResponse->headers->get('Access-Control-Allow-Origin')
        );
    }
}
