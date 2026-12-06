import { homeSummary, homeTitle } from "../lib/nhl-board.js";

export default {
  eleventyComputed: {
    title(data) {
      return homeTitle(data.nhlTonight);
    },
    summary(data) {
      return homeSummary(data.nhlTonight);
    },
  },
};
