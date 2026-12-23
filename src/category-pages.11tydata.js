export default {
  eleventyComputed: {
    title(data) {
      const d = data.desk || {};
      if (d.slug === "nhl-starting-goalies") {
        if (data.nhlTonight?.isCurrent) return "NHL Starting Goalies Tonight: Expected and Confirmed Starters";
        return "NHL Starting Goalies: Last Verified Board, Archive and Sources";
      }
      return d.name ? `${d.name} Today: Latest News and Updates` : "Topic";
    },
    staleTitle(data) {
      const d = data.desk || {};
      if (d.slug === "nhl-starting-goalies") return "NHL Starting Goalies: Last Verified Board, Archive and Sources";
      return "";
    },
    staleHeading(data) {
      const d = data.desk || {};
      if (d.slug === "nhl-starting-goalies") return "NHL Starting Goalies: Last Verified Board, Archive and Sources";
      return "";
    },
    // Empty hubs (no published story yet) stay noindex and out of the sitemap/nav (AdSense low-value fix, 20 Nov 2026).
    noindex(data) {
      const d = data.desk || {};
      if (d.slug === "nhl-starting-goalies") return data.noindex;
      const posts = (data.collections && data.collections.posts) || [];
      return posts.some((p) => p.data.category === d.name) ? data.noindex : true;
    },
    summary(data) {
      const d = data.desk || {};
      if (d.slug === "nhl-starting-goalies" && data.nhlTonight && !data.nhlTonight.isCurrent) {
        return "Last verified NHL starting goalies from this desk's board, marked expected or confirmed with the team or reporter source. Starter names are not guessed.";
      }
      return d.description || "";
    },
    updatedAt(data) {
      if (data.desk?.slug === "nhl-starting-goalies") return data.nhlTonight?.boardDate || data.nhlTonight?.night?.date || "2026-11-21";
      return data.updatedAt;
    },
  },
};
