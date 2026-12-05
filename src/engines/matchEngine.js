import { createBall, kickBall, stepBall } from "./ballPhysics.js";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function createMatch() {
  return {
    ball: createBall(0, 0.11, 0), players: [],
    score: { home: 0, away: 0 }, clock: 0, half: 1,
    status: "LIVE", possession: "HOME", events: [],
    selected: 5, paused: false, mode: "QUICK MATCH"
  };
}
export function seedTeams(match) {
  match.players = [];
  for (let team = 0; team < 2; team++) {
    for (let i = 0; i < 11; i++) {
      const x = team === 0 ? -27 + (i % 4) * 8 : 27 - (i % 4) * 8;
      const z = (i - 5) * 5.3;
      match.players.push({ id: team * 11 + i, team, x, z, vx: 0, vz: 0, stamina: 100, role: i === 0 ? "GK" : "FIELD" });
    }
  }
}
export function movePlayer(player, input, dt, sprint = false) {
  const speed = sprint && player.stamina > 5 ? 8.2 : 5.4;
  const ix = clamp(input.x || 0, -1, 1), iz = clamp(input.z || 0, -1, 1);
  const len = Math.hypot(ix, iz) || 1;
  player.vx += (ix / len * speed - player.vx) * Math.min(1, dt * 9);
  player.vz += (iz / len * speed - player.vz) * Math.min(1, dt * 9);
  player.x = clamp(player.x + player.vx * dt, -51, 51);
  player.z = clamp(player.z + player.vz * dt, -32, 32);
  player.stamina = clamp(player.stamina + (sprint ? -dt * 5 : dt * 1.1), 0, 100);
}
export function passBall(match, player, through = false) {
  const target = match.players.filter(p => p.team === player.team && p.id !== player.id)
    .sort((a, b) => Math.hypot(a.x-player.x,a.z-player.z) - Math.hypot(b.x-player.x,b.z-player.z))[through ? 1 : 0];
  if (!target) return;
  const dx = target.x - player.x, dz = target.z - player.z;
  kickBall(match.ball, { x: dx, z: dz }, through ? 19 : 13, through ? 0.12 : 0.06, 0);
  match.possession = player.team === 0 ? "HOME" : "AWAY";
}
export function shootBall(match, player, power = 21, curl = 0) {
  const goalZ = player.team === 0 ? -52.5 : 52.5;
  const dx = (player.team === 0 ? 1 : -1) * 0.12;
  const dz = goalZ - player.z;
  kickBall(match.ball, { x: dx, z: dz }, power, 0.19, curl);
  match.events.unshift({ type: "SHOT", time: match.clock });
}
export function updateMatch(match, dt) {
  if (match.paused || match.status !== "LIVE") return;
  const fixed = Math.min(dt, 0.04);
  stepBall(match.ball, fixed);
  match.clock += fixed;
  const p = match.ball.position;
  if (Math.abs(p.z) > 52.5 && Math.abs(p.x) < 3.66 && p.y < 2.44) {
    if (p.z < 0) match.score.home++; else match.score.away++;
    match.events.unshift({ type: "GOAL", team: p.z < 0 ? "HOME" : "AWAY", time: match.clock });
    match.ball = createBall(0, 0.11, 0);
    match.players.forEach((pl, i) => { pl.x = (i < 11 ? -1 : 1) * (27 - (i % 4) * 8); pl.z = (i % 11 - 5) * 5.3; });
  } else if (Math.abs(p.z) > 54 || Math.abs(p.x) > 35) {
    match.ball = createBall(0, 0.11, 0);
  }
  if (match.clock >= 240 && match.half === 1) { match.half = 2; match.clock = 0; match.events.unshift({ type: "HALF TIME", time: 0 }); }
  if (match.clock >= 240 && match.half === 2) { match.status = "FULL TIME"; match.paused = true; }
}
export function updateTeamAI(match, dt, userPlayerId = 5) {
  const ball = match.ball.position;
  for (const player of match.players) {
    if (player.id === userPlayerId) continue;
    const ownGoal = player.team === 0 ? -52.5 : 52.5;
    const attackingDirection = player.team === 0 ? 1 : -1;
    let targetX = (player.team === 0 ? -1 : 1) * (27 - (player.id % 4) * 8);
    let targetZ = (player.id % 11 - 5) * 5.3;
    if (player.role === "GK") {
      targetX = clamp(ball.x * 0.35, -3.2, 3.2);
      targetZ = ownGoal + (player.team === 0 ? 4 : -4);
    } else {
      const teammates = match.players.filter(other => other.team !== player.team);
      const nearestOpponent = teammates.reduce((best, other) => {
        const distance = Math.hypot(other.x - player.x, other.z - player.z);
        return distance < best.distance ? { player: other, distance } : best;
      }, { player: null, distance: Infinity });
      const nearestToBall = match.players.filter(other => other.team === player.team && other.role !== "GK")
        .reduce((best, other) => {
          const distance = Math.hypot(other.x - ball.x, other.z - ball.z);
          return distance < best.distance ? { player: other, distance } : best;
        }, { player: null, distance: Infinity });
      if (nearestToBall.player?.id === player.id) {
        targetX = ball.x;
        targetZ = ball.z;
      } else if (nearestOpponent.distance < 7) {
        targetX += (ball.x - targetX) * 0.22;
        targetZ += (ball.z - targetZ) * 0.22;
      } else {
        targetZ += attackingDirection * 2.5;
      }
    }
    const dx = targetX - player.x, dz = targetZ - player.z;
    const distance = Math.hypot(dx, dz);
    const speed = player.role === "GK" ? 4.2 : 3.7;
    if (distance > 0.4) {
      const step = Math.min(distance, speed * Math.min(dt, 0.04));
      player.x += dx / distance * step;
      player.z += dz / distance * step;
    }
    player.x = clamp(player.x, -51, 51);
    player.z = clamp(player.z, -32, 32);
  }
}
