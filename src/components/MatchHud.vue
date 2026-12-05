<template>
  <div class="scorebug"><span class="team">HOME</span><strong>{{ match.score.home }} <i>:</i> {{ match.score.away }}</strong><span class="team away">AWAY</span><small>{{ clock }} · {{ match.half === 1 ? "1ST HALF" : "2ND HALF" }}</small></div>
</template>
<script setup>
import { computed } from "vue";
const props = defineProps({ match: { type: Object, required: true } });
const clock = computed(() => { const m = Math.floor(props.match.clock / 60), s = Math.floor(props.match.clock % 60); return String(m).padStart(2,"0") + ":" + String(s).padStart(2,"0"); });
</script>