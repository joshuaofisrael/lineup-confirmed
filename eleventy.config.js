import fs from "node:fs";
import site from "./src/_data/site.js";
import { coerceDate, formatDisplayDate, isFreshNews, toIso, toRfc822 } from "./lib/dates.js";
import { freshNewsPosts, renderNewsSitemap } from "./lib/news-sitemap.js";
import { absoluteUrl, pathPrefixFromSiteUrl, prefixRootUrls } from "./lib/site-url.js";
import { buildCrumbs, renderBreadcrumbNav, renderJsonLd } from "./lib/structured-data.js";
import { isPendingPublication } from "./lib/publish-at.js";
import { formatValidationErrors, validatePostsDir } from "./lib/validate-posts.js";
import { buildEngagementReads, splitAfterParagraph } from "./lib/related-reads.js";
import { resolveLiveTitle } from "./lib/live-intent.js";

const pathPrefix = pathPrefixFromSiteUrl(site.url);
const includeDrafts = process.env.ELEVENTY_ENV === "development";


function publishMs(post) {
  // Prefer publishAt, then frontmatter date, then Eleventy's page date.
  // Date-only values stay midnight UTC so same-day posts are not treated as future.
  const raw = post?.data?.publishAt || post?.data?.date || post?.date;
  const when = coerceDate(raw);
  return when ? when.getTime() : 0;
}

function byNewestPublish(a, b) {
  const delta = publishMs(b) - publishMs(a);
  if (delta) return delta;
  return String(b.page?.inputPath || b.inputPath || "").localeCompare(
    String(a.page?.inputPath || a.inputPath || ""),
  );
}


function pageContext(bound) {
  const data = bound?.ctx ?? bound ?? {};
  return { ...data, page: bound?.page || data.page };
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({ CNAME: "CNAME" });
  eleventyConfig.addWatchTarget("src/assets");

  eleventyConfig.addFilter("displayDate", formatDisplayDate);
  eleventyConfig.addFilter("isoDate", toIso);
  eleventyConfig.addFilter("relatedPosts", (posts, url, category, n = 4) =>
    [...(posts || [])]
      .filter((p) => p.url !== url && p.data.category === category)
      .sort(byNewestPublish)
      .slice(0, n));
  eleventyConfig.addFilter("engagementReads", (posts, url, category, tags, date) =>
    buildEngagementReads(posts, { url, category, tags, date }),
  );
  eleventyConfig.addFilter("splitAfterParagraph", (html, count = 2) =>
    splitAfterParagraph(html, count),
  );
  eleventyConfig.addFilter("liveDocument", (text, liveUntil) => resolveLiveTitle(text, liveUntil));
  eleventyConfig.addFilter("liveHeadline", (post) => {
    const data = post?.data || {};
    return resolveLiveTitle(data.title, data.liveUntil || post?.date || data.date).h1;
  });
  eleventyConfig.addFilter("dayStamp", (value) => {
    const iso = toIso(value);
    return iso ? iso.slice(0, 10) : "";
  });
  eleventyConfig.addFilter("rfc822", toRfc822);
  eleventyConfig.addFilter("isFreshNews", (value) => isFreshNews(value));
  eleventyConfig.addFilter("freshNewsPosts", (posts) => freshNewsPosts(posts));
  eleventyConfig.addShortcode("newsSitemap", function (posts) {
    return renderNewsSitemap({ posts, site });
  });
  eleventyConfig.addFilter("absoluteUrl", (pageUrl) => absoluteUrl(site.url, pageUrl || "/"));
  eleventyConfig.addFilter("limit", (items, count) => (items || []).slice(0, count));
  eleventyConfig.addFilter("whereCategory", (posts, name) =>
    (posts || []).filter((post) => post.data.category === name),
  );
  eleventyConfig.addFilter("whereTag", (posts, tag) =>
    (posts || []).filter((post) => (post.data.tags || []).includes(tag)),
  );
  eleventyConfig.addFilter("postsBySlugs", (posts, slugs) => {
    const bySlug = new Map();
    for (const post of posts || []) {
      const match = String(post?.url || "").match(/\/articles\/([^/]+)\/?$/);
      if (match) bySlug.set(match[1], post);
    }
    return (slugs || []).map((slug) => bySlug.get(slug)).filter(Boolean);
  });
  eleventyConfig.addFilter("categorySlug", (name) => {
    const desk = site.categories.find((category) => category.name === name);
    return desk?.slug || "";
  });
  eleventyConfig.addFilter("categoryPath", (name) => site.categories.find((c) => c.name === name)?.path || "/");
  eleventyConfig.addFilter("safeHttpUrl", (value) => {
    const url = String(value ?? "").trim();
    return /^https?:\/\/\S+$/i.test(url) ? url : "";
  });
  eleventyConfig.addFilter("isPlaceholderEmail", (email) => {
    const value = String(email ?? "").toLowerCase();
    return value.endsWith("@example.com") || value.endsWith("@example.org");
  });
  eleventyConfig.addFilter("pageTitle", function (title) {
    const pageUrl = this.page?.url || "/";
    if (!title) return site.tagline;
    if (pageUrl === "/" || title.length > 48 || title.includes(site.name)) return title;
    return `${title} | ${site.name}`;
  });
  eleventyConfig.addFilter("metaDescription", (summary) =>
    {
      const t = String(summary || site.description).replace(/\s+/g, " ").trim();
      if (t.length <= 160) return t;
      const cut = t.slice(0, 157);
      return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "") + "…";
    },
  );

  eleventyConfig.addShortcode("structuredData", function () {
    return renderJsonLd(pageContext(this), site);
  });
  eleventyConfig.addShortcode("breadcrumbNav", function () {
    return renderBreadcrumbNav(buildCrumbs(pageContext(this), site));
  });

  eleventyConfig.addCollection("posts", (api) =>
    api
      .getFilteredByGlob("src/content/posts/**/*.md")
      .filter((post) => includeDrafts || (post.data.draft !== true && !isPendingPublication(post.data)))
      .sort(byNewestPublish),
  );
  eleventyConfig.addCollection("publishedPosts", (api) =>
    api
      .getFilteredByGlob("src/content/posts/**/*.md")
      .filter((post) => post.data.draft !== true && !isPendingPublication(post.data))
      .sort(byNewestPublish),
  );
  eleventyConfig.addCollection("publicTagList", (api) => {
    const tags = new Set();
    for (const post of api.getFilteredByGlob("src/content/posts/**/*.md")) {
      if (post.data.draft === true || isPendingPublication(post.data)) continue;
      for (const tag of post.data.tags || []) {
        if (typeof tag === "string" && tag.trim() && tag !== "post") tags.add(tag.trim());
      }
    }
    return [...tags].sort((a, b) => a.localeCompare(b, "en"));
  });

  eleventyConfig.addTransform("prefix-root-urls", (content, outputPath) => {
    if (!outputPath || !outputPath.endsWith(".html")) return content;
    return prefixRootUrls(content, pathPrefix);
  });

  eleventyConfig.on("eleventy.before", () => {
    const expectedHost = new URL(site.url).hostname;
    const cname = fs.readFileSync("CNAME", "utf8").trim();
    if (cname !== expectedHost) {
      throw new Error(`CNAME must contain ${expectedHost} so it matches site.url. Found: ${cname}`);
    }
    const dir = process.env.POSTS_DIR || "src/content/posts";
    const result = validatePostsDir(dir);
    if (!result.ok) {
      throw new Error(`Published articles failed the sources check:\n${formatValidationErrors(result)}`);
    }
    for (const warning of result.warnings) console.warn(`Source check warning: ${warning}`);
  });

  return {
    pathPrefix,
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
    templateFormats: ["md", "njk", "html", "11ty.js"],
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
  };
}
