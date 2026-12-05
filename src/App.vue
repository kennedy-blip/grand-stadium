<template>
  <main class="app-shell">
    <StadiumCanvas :match="game.match" :active-id="activePlayer?.id ?? 5" />
    <header class="topbar"><a class="brand"><span class="brand-mark">G</span><span>GRAND<span class="brand-light">STADIUM</span><small>WORLD FOOTBALL</small></span></a><div class="top-actions"><span class="live-pill"><b></b> LIVE MATCH</span><button class="glass-btn" @click="togglePause">{{ game.match.paused ? "RESUME" : "Ⅱ" }}</button><button class="glass-btn" @click="showSettings = !showSettings">⚙</button></div></header>
    <MatchHud :match="game.match" />
    <div class="match-label"><span>GRAND COLISEUM</span><small>EXHIBITION · PRO</small></div>
    <div class="controls-hint" v-if="showHints"><span>W A S D <small>MOVE</small></span><span>J <small>PASS</small></span><span>K <small>SHOOT</small></span><span>SPACE <small>SPRINT</small></span></div>
    <VirtualStick @move="setTouchInput" @release="clearTouchInput" /><div class="action-cluster"><button @pointerdown.prevent="pass">PASS <small>J</small></button><button class="shoot" @pointerdown.prevent="shoot">SHOOT <small>K</small></button><button @pointerdown.prevent="through">THRU <small>L</small></button></div>
    <div class="module-orb" @click="showModules = !showModules"><span>GS</span></div>
    <nav v-if="showModules" class="module-dock"><button v-for="item in modules" :key="item" @click="openModule(item)">{{ item }}</button></nav>
    <section v-if="showSettings" class="drawer"><button class="close" @click="showSettings=false">×</button><p class="eyebrow">MATCH CONFIGURATION</p><h2>Game settings</h2><label>Difficulty<select v-model="game.difficulty"><option>ROOKIE</option><option>PRO</option><option>LEGEND</option></select></label><label>Weather<select v-model="game.weather"><option>CLEAR</option><option>RAIN</option><option>BREEZE</option></select></label><label>Camera<select v-model="game.camera"><option>BROADCAST</option><option>PLAYER CAM</option><option>END TO END</option></select></label><button class="primary" @click="showSettings=false">BACK TO MATCH</button></section>
    <section v-if="activeModule" class="drawer module-drawer"><button class="close" @click="activeModule=''">×</button><p class="eyebrow">GRAND STADIUM MODULE</p><h2>{{ activeModule }}</h2><p>{{ moduleCopy[activeModule] }}</p><div v-if="activeModule==='PLAY MATCH'"><button class="primary" @click="restart">NEW MATCH</button><button class="secondary" @click="game.autoPlay=!game.autoPlay">{{ game.autoPlay ? "STOP AUTO PLAY" : "AUTO-PLAY DEMO" }}</button></div><div v-else class="module-note">This module is being developed in staged releases. Match simulation remains available underneath.</div></section>
    <div v-if="game.match.status==='FULL TIME'" class="fulltime"><p class="eyebrow">FULL TIME</p><h1>{{ game.match.score.home }} — {{ game.match.score.away }}</h1><button class="primary" @click="restart">PLAY AGAIN</button></div>
    <footer><span>BUILD 42.1</span><span>WEBGL · OFFLINE READY</span><span>© GRAND STADIUM</span></footer>
  </main>
</template>
<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import { useGameStore } from "./stores/game.js";
import { passBall, shootBall, updateTeamAI } from "./engines/matchEngine.js";
import StadiumCanvas from "./components/StadiumCanvas.vue";
import MatchHud from "./components/MatchHud.vue";
import VirtualStick from "./components/VirtualStick.vue";
const game = useGameStore(); game.start();
const showSettings=ref(false), showModules=ref(false), activeModule=ref(""), showHints=ref(true);
const modules=["PLAY MATCH","SET-PIECE LAB","TOURNAMENT","TRAINING ARENA","CLUBHOUSE"];
const moduleCopy={"SET-PIECE LAB":"Practice free kicks and penalties with the live ball flight model.","TOURNAMENT":"Tournament progression and career systems are planned for a later phase.","TRAINING ARENA":"Skill drills will build on the same match physics and player controls.","CLUBHOUSE":"Tactics, kits, match reports and replay tools will arrive in staged releases.","PLAY MATCH":"Play a quick exhibition match or watch the match simulation."};
const activePlayer=computed(()=>game.match.players.find(p=>p.id===game.match.selected));
const input={x:0,z:0}, touchInput={x:0,z:0}; let last=0, raf=0, keys=new Set();
function setTouchInput(value){touchInput.x=value.x;touchInput.z=value.z;showHints.value=false;}
function clearTouchInput(){touchInput.x=0;touchInput.z=0;}
function frame(now){const dt=Math.min(.04,(now-(last||now))/1000);last=now;
  const p=activePlayer.value;
  if(p && !game.match.paused){input.x=(keys.has("d")?1:0)-(keys.has("a")?1:0) || touchInput.x;input.z=(keys.has("s")?1:0)-(keys.has("w")?1:0) || touchInput.z;
    const sprint=keys.has(" ") && p.stamina>5;const speed=sprint?8.2:5.4;p.x=Math.max(-51,Math.min(51,p.x+input.x*speed*dt));p.z=Math.max(-32,Math.min(32,p.z+input.z*speed*dt));p.stamina=Math.max(0,Math.min(100,p.stamina+(sprint?-dt*5:dt*1.1)));
    if(input.x||input.z){const dx=game.match.ball.position.x-p.x,dz=game.match.ball.position.z-p.z;if(Math.hypot(dx,dz)<1.8){game.match.ball.position.x=p.x+input.x*.7;game.match.ball.position.z=p.z+input.z*.7;}}
  }
  if(!game.match.paused) updateTeamAI(game.match,dt,p?.id ?? 5);
  if(game.autoPlay && p && !game.match.paused && Math.random()<.025){shootBall(game.match,p,18,Math.random()*.25-.12);}
  game.tick(dt);raf=requestAnimationFrame(frame);
}
function onKey(e){const key=e.key.toLowerCase();if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(key))e.preventDefault();keys.add(key);if(key==="j")pass();if(key==="k")shoot();if(key==="l")through();if(key==="q")game.match.selected=(game.match.selected+1)%11;if(key==="escape"){showSettings.value=false;activeModule.value="";}}
function onKeyUp(e){keys.delete(e.key.toLowerCase());}
function pass(){if(activePlayer.value)passBall(game.match,activePlayer.value);showHints.value=false;}
function through(){if(activePlayer.value)passBall(game.match,activePlayer.value,true);showHints.value=false;}
function shoot(){if(activePlayer.value)shootBall(game.match,activePlayer.value,keys.has("k")?24:19,.18);showHints.value=false;}
function togglePause(){game.match.paused=!game.match.paused;}
function restart(){game.start();activeModule.value="";showHints.value=true;}
function openModule(item){showModules.value=false;if(item==="PLAY MATCH"){activeModule.value=item;return;}activeModule.value=item;}
onMounted(()=>{window.addEventListener("keydown",onKey);window.addEventListener("keyup",onKeyUp);raf=requestAnimationFrame(frame);});
onBeforeUnmount(()=>{window.removeEventListener("keydown",onKey);window.removeEventListener("keyup",onKeyUp);cancelAnimationFrame(raf);});
</script>