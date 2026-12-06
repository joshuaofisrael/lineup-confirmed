import { nhlHubNoindex, nhlHubSummary, nhlHubTitle } from "../lib/nhl-board.js";
import { sectionHasFreshStory, sectionTitle } from "../lib/live-intent.js";

export default {
  eleventyComputed: {
    title(data) {
      const d = data.desk || {};
      if (d.slug === "nhl-starting-goalies") return nhlHubTitle(data.nhlTonight);
      const posts = (data.collections && data.collections.posts) || [];
      return sectionTitle(d.name, sectionHasFreshStory(posts, d.name));
    },
    // The NHL hub is noindex while it has no board for the current Eastern date.
    // Empty hubs (no published story yet) stay noindex and out of the sitemap (AdSense low-value fix, 20 Nov 2026).
    noindex(data) {
      const d = data.desk || {};
      if (d.slug === "nhl-starting-goalies") return nhlHubNoindex(data.nhlTonight);
      const posts = (data.collections && data.collections.posts) || [];
      return posts.some((p) => p.data.category === d.name) ? data.noindex : true;
    },
    summary(data) {
      if (data.desk?.slug === "nhl-starting-goalies") return nhlHubSummary(data.nhlTonight);
      return data.desk?.description || "";
    },
    updatedAt(data) {
      if (data.desk?.slug === "nhl-starting-goalies") return data.nhlTonight?.night?.date || data.updatedAt;
      return data.updatedAt;
    },
  },
};
