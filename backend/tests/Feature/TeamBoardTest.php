<?php

namespace Tests\Feature;

use App\Models\Team;
use App\Models\TeamMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeamBoardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_see_the_team_board(): void
    {
        $this->getJson('/api/teams')->assertUnauthorized();
    }

    public function test_creating_a_team_makes_the_creator_its_first_member(): void
    {
        $user = User::factory()->create(['xp_total' => 120]);

        $this->actingAs($user)->postJson('/api/teams', ['name' => 'Bridge Builders', 'school' => 'SMK Satu'])
            ->assertCreated()
            ->assertJsonPath('data.teams.0.name', 'Bridge Builders')
            ->assertJsonPath('data.teams.0.points', 120)
            ->assertJsonPath('data.teams.0.isMine', true);

        $this->assertDatabaseHas('team_members', ['user_id' => $user->id]);
    }

    public function test_teams_are_ranked_by_members_combined_xp(): void
    {
        $low = Team::create(['name' => 'Low Team', 'slug' => 'low-team']);
        $high = Team::create(['name' => 'High Team', 'slug' => 'high-team']);
        foreach ([[$low, 50], [$high, 200], [$high, 30]] as [$team, $xp]) {
            TeamMember::create(['team_id' => $team->id, 'user_id' => User::factory()->create(['xp_total' => $xp])->id, 'joined_at' => now()]);
        }

        $this->actingAs(User::factory()->create())->getJson('/api/teams')
            ->assertOk()
            ->assertJsonPath('data.teams.0.name', 'High Team')
            ->assertJsonPath('data.teams.0.rank', 1)
            ->assertJsonPath('data.teams.0.points', 230)
            ->assertJsonPath('data.teams.1.name', 'Low Team');
    }

    public function test_a_learner_can_only_be_in_one_team(): void
    {
        $user = User::factory()->create();
        $first = Team::create(['name' => 'First', 'slug' => 'first']);
        $second = Team::create(['name' => 'Second', 'slug' => 'second']);

        $this->actingAs($user)->postJson("/api/teams/{$first->id}/join")->assertOk()->assertJsonPath('data.myTeamId', $first->id);
        $this->actingAs($user)->postJson("/api/teams/{$second->id}/join")->assertStatus(409)->assertJsonPath('code', 'ALREADY_IN_TEAM');
    }

    public function test_a_full_team_rejects_new_members(): void
    {
        $team = Team::create(['name' => 'Full', 'slug' => 'full']);
        foreach (range(1, Team::MAX_MEMBERS) as $ignored) {
            TeamMember::create(['team_id' => $team->id, 'user_id' => User::factory()->create()->id, 'joined_at' => now()]);
        }

        $this->actingAs(User::factory()->create())->postJson("/api/teams/{$team->id}/join")
            ->assertStatus(409)
            ->assertJsonPath('code', 'TEAM_FULL');
    }

    public function test_leaving_removes_an_empty_learner_made_team_but_keeps_starter_teams(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->postJson('/api/teams', ['name' => 'Short Lived'])->assertCreated();
        $this->actingAs($user)->deleteJson('/api/teams/membership')->assertOk()->assertJsonPath('data.myTeamId', null);
        $this->assertDatabaseMissing('teams', ['name' => 'Short Lived']);

        $starter = Team::create(['name' => 'Starter', 'slug' => 'starter']);
        $this->actingAs($user)->postJson("/api/teams/{$starter->id}/join")->assertOk();
        $this->actingAs($user)->deleteJson('/api/teams/membership')->assertOk();
        $this->assertDatabaseHas('teams', ['name' => 'Starter']);
    }

    public function test_team_names_must_be_unique(): void
    {
        Team::create(['name' => 'Taken', 'slug' => 'taken']);

        $this->actingAs(User::factory()->create())->postJson('/api/teams', ['name' => 'Taken'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('name');
    }
}
