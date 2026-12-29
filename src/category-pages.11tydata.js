export default {
  eleventyComputed: {
    title(data) {
      const d = data.desk || {};
      if (d.slug === "nhl-starting-goalies") return "NHL Starting Goalies Tonight: Expected and Confirmed Starters";
      if (d.slug === "nba-injury-status") {
        return data.nbaTonight?.isCurrent
          ? "NBA Injury Status Today: Official Report and Game Notes"
          : `NBA Injury Status: Official Report for ${data.nbaTonight?.report?.label || "an earlier night"}`;
      }
      return d.name ? `${d.name} Today: Latest News and Updates` : "Topic";
    },
    // Empty hubs (no published story yet) stay noindex and out of the sitemap/nav (AdSense low-value fix, 20 Nov 2026).
    noindex(data) {
      const d = data.desk || {};
      if (d.slug === "nhl-starting-goalies") return data.noindex;
      if (d.slug === "nba-injury-status" && data.nbaTonight?.report?.games?.length) return data.noindex;
      const posts = (data.collections && data.collections.posts) || [];
      return posts.some((p) => p.data.category === d.name) ? data.noindex : true;
    },
    summary(data) {
      const d = data.desk || {};
      if (d.slug === "nba-injury-status") {
        return data.nbaTonight?.isCurrent
          ? "Who is in, out or questionable tonight, from the NBA official injury report and named sources."
          : "Dated NBA injury reports and earlier game notes. This page is not tonight's official status list.";
      }
      return data.desk?.description || "";
    },
    updatedAt(data) {
      if (data.desk?.slug === "nhl-starting-goalies") return "2026-11-21";
      if (data.desk?.slug === "nba-injury-status") return data.nbaTonight?.report?.date || data.updatedAt;
      return data.updatedAt;
    },
  },
};
