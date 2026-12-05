import { onScopeDispose, ref } from "vue";
export function useSpringPhysics({ stiffness = 170, damping = 14, mass = 1, initial = 0 } = {}) {
  const value = ref(initial);
  let velocity = 0, target = initial, frame = 0, last = 0;
  const tick = (now) => {
    const dt = Math.min(0.032, (now - (last || now)) / 1000); last = now;
    const acceleration = (-stiffness * (value.value - target) - damping * velocity) / mass;
    velocity += acceleration * dt; value.value += velocity * dt;
    if (Math.abs(velocity) + Math.abs(value.value - target) > 0.001) frame = requestAnimationFrame(tick);
    else { value.value = target; frame = 0; }
  };
  const setTarget = (next) => { target = next; if (!frame) frame = requestAnimationFrame(tick); };
  const impulse = (amount) => { velocity += amount; if (!frame) frame = requestAnimationFrame(tick); };
  onScopeDispose(() => cancelAnimationFrame(frame));
  return { value, setTarget, impulse };
}