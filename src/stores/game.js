import { defineStore } from "pinia";
import { createMatch, seedTeams, updateMatch } from "../engines/matchEngine.js";
export const useGameStore = defineStore("game", {
  state: () => ({ match: createMatch(), difficulty: "PRO", weather: "CLEAR", stadium: "GRAND COLISEUM", camera: "BROADCAST", autoPlay: false }),
  actions: {
    start() { this.match = createMatch(); seedTeams(this.match); },
    tick(dt) { updateMatch(this.match, dt); }
  }
});