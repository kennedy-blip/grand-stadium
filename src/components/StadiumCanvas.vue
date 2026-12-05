<template><canvas ref="canvas" class="stadium-canvas" aria-label="Live 3D football stadium"></canvas></template>
<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import { createStadiumRenderer } from "../engines/renderer.js";
const props = defineProps({ match: { type: Object, required: true }, activeId: { type: Number, default: 5 } });
const canvas = ref(null); let engine, raf = 0;
function draw() { if (!engine) return; engine.render(props.match, props.activeId); raf = requestAnimationFrame(draw); }
onMounted(() => { try { engine = createStadiumRenderer(canvas.value); draw(); } catch (error) { console.error("Stadium renderer failed", error); } });
onBeforeUnmount(() => { cancelAnimationFrame(raf); engine?.dispose(); });
watch(() => props.match.players.length, () => {});
</script>