import nights from "./nhlNights.js";
import { buildGoalieRotation } from "../../lib/goalie-rotation.js";

export default function () {
  return buildGoalieRotation(nights);
}
