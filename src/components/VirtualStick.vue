<template>
  <div ref="pad" class="virtual-stick" :class="{ active }" role="application" aria-label="Movement joystick"
    @pointerdown.prevent="start" @pointermove.prevent="move" @pointerup.prevent="stop" @pointercancel.prevent="stop" @lostpointercapture="stop">
  </div>
</template>
<script setup>
import { ref } from "vue";
const emit=defineEmits(["move","release"]);
const pad=ref(null),active=ref(false);
let pointerId=null;
function start(event){pointerId=event.pointerId;active.value=true;pad.value?.setPointerCapture(pointerId);move(event);}
function move(event){if(!active.value||event.pointerId!==pointerId)return;const rect=pad.value.getBoundingClientRect();const dx=(event.clientX-(rect.left+rect.width/2))/(rect.width*.34);const dy=(event.clientY-(rect.top+rect.height/2))/(rect.height*.34);const length=Math.hypot(dx,dy)||1;const scale=Math.min(1,1/length);emit("move",{x:Math.round(dx*scale*100)/100,z:Math.round(dy*scale*100)/100});}
function stop(event){if(pointerId!==null&&event?.pointerId!==undefined&&event.pointerId!==pointerId)return;active.value=false;pointerId=null;emit("release");}
</script>