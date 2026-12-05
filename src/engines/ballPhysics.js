const GRAVITY = 9.81;
const DRAG = 0.00042;
export function createBall(x = 0, y = 0.11, z = 0) {
  return { position: { x, y, z }, velocity: { x: 0, y: 0, z: 0 }, spin: { x: 0, y: 0, z: 0 }, radius: 0.11 };
}
export function kickBall(ball, direction, power = 18, lift = 0.12, curl = 0) {
  const length = Math.hypot(direction.x, direction.z) || 1;
  ball.velocity.x = direction.x / length * power;
  ball.velocity.z = direction.z / length * power;
  ball.velocity.y = Math.max(2, power * lift);
  ball.spin.y = curl * 22;
}
export function stepBall(ball, dt, wet = false) {
  const p = ball.position, v = ball.velocity;
  const speed = Math.hypot(v.x, v.y, v.z);
  const drag = DRAG * speed * speed;
  const magnus = Math.min(2.8, Math.abs(ball.spin.y) * speed * 0.0022);
  v.x += (-Math.sign(v.x) * drag + Math.sign(ball.spin.y) * v.z * magnus) * dt;
  v.z += (-Math.sign(v.z) * drag - Math.sign(ball.spin.y) * v.x * magnus) * dt;
  v.y -= GRAVITY * dt;
  p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt;
  ball.spin.y *= Math.pow(0.985, dt * 60);
  if (p.y < ball.radius) {
    p.y = ball.radius;
    if (Math.abs(v.y) > 1.1) v.y = -v.y * (wet ? 0.48 : 0.58);
    else v.y = 0;
    const friction = wet ? 0.994 : 0.982;
    v.x *= Math.pow(friction, dt * 60);
    v.z *= Math.pow(friction, dt * 60);
  }
  return ball;
}