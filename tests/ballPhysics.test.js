import test from "node:test";
import assert from "node:assert/strict";
import { createBall, kickBall, stepBall } from "../src/engines/ballPhysics.js";
import { createMatch, seedTeams, movePlayer } from "../src/engines/matchEngine.js";

test("ball starts on the pitch with regulation radius", () => {
  const ball = createBall();
  assert.equal(ball.position.y, 0.11);
  assert.equal(ball.radius, 0.11);
});
test("kick applies horizontal and vertical velocity", () => {
  const ball = createBall();
  kickBall(ball, { x: 0, z: -1 }, 20, 0.2, 0.4);
  assert.ok(ball.velocity.z < 0);
  assert.ok(ball.velocity.y > 0);
  assert.equal(ball.spin.y, 8.8);
});
test("ball integrates gravity and remains above the turf", () => {
  const ball = createBall();
  kickBall(ball, { x: 1, z: 0 }, 10, 0.2, 0);
  stepBall(ball, 1 / 60);
  assert.ok(ball.position.x > 0);
  assert.ok(ball.position.y >= ball.radius);
});
test("match seeds two complete teams", () => {
  const match = createMatch();
  seedTeams(match);
  assert.equal(match.players.length, 22);
  assert.equal(match.players.filter(player => player.team === 0).length, 11);
  assert.equal(match.players.filter(player => player.team === 1).length, 11);
});
test("player movement respects pitch bounds", () => {
  const player = { x: 50.9, z: 0, vx: 0, vz: 0, stamina: 100 };
  movePlayer(player, { x: 1, z: 0 }, 0.1, true);
  assert.ok(player.x <= 51);
  assert.ok(player.stamina < 100);
});

import { updateTeamAI } from "../src/engines/matchEngine.js";

test("team AI updates the other players without leaving pitch bounds", () => {
  const match = createMatch();
  seedTeams(match);
  updateTeamAI(match, 1 / 30, 5);
  assert.equal(match.players.length, 22);
  assert.ok(match.players.every(player => player.x >= -51 && player.x <= 51));
  assert.ok(match.players.every(player => player.z >= -32 && player.z <= 32));
  assert.equal(match.players.find(player => player.id === 5).x, match.players[5].x);
});
