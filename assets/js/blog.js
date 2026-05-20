/* PMT Biotech — blog loader
   - Fetches posts/index.json
   - Renders latest 3 on home (#latest-posts), all on blog page (#all-posts)
   - Renders individual post on post.html (uses ?slug=)
*/

(function () {
  const INDEX_URL = "posts/index.json";

  let indexCache = null;

  async function loadIndex() {
    if (indexCache) return indexCache;
    try {
      const res = await fetch(INDEX_URL, { cache: "no-cache" });
      if (!res.ok) throw new Error("Failed to load posts index");
      indexCache = await res.json();
      // Sort by date desc
      indexCache.posts.sort((a, b) => (a.date < b.date ? 1 : -1));
      return indexCache;
    } catch (err) {
      console.error(err);
      return { posts: [] };
    }
  }

  function formatDate(iso, lang) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const locale = lang === "en" ? "en-US" : "uk-UA";
    return d.toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" });
  }

  function postCard(post, lang) {
    const title = (post.title && post.title[lang]) || post.title?.en || post.slug;
    const excerpt = (post.excerpt && post.excerpt[lang]) || "";
    const date = formatDate(post.date, lang);
    const readLabel = (window.PMT_I18N && lang === "en") ? "Read →" : "Читати →";

    const a = document.createElement("a");
    a.className = "post-card";
    a.href = `post.html?slug=${encodeURIComponent(post.slug)}`;
    a.innerHTML = `
      <span class="post-card__date">${date}</span>
      <h3 class="post-card__title"></h3>
      <p class="post-card__excerpt"></p>
      <span class="post-card__more">${readLabel}</span>
    `;
    a.querySelector(".post-card__title").textContent = title;
    a.querySelector(".post-card__excerpt").textContent = excerpt;
    return a;
  }

  async function renderList(containerId, limit) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const lang = (window.PMT_I18N && window.PMT_I18N.getLang()) || "uk";
    const data = await loadIndex();
    const posts = limit ? data.posts.slice(0, limit) : data.posts;

    container.innerHTML = "";
    if (!posts.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = lang === "en" ? "Posts will appear here soon." : "Незабаром тут з'являться публікації.";
      container.appendChild(empty);
      return;
    }
    posts.forEach((p) => container.appendChild(postCard(p, lang)));
  }

  async function renderPost() {
    const contentEl = document.getElementById("post-content");
    const metaEl = document.getElementById("post-meta");
    if (!contentEl) return;

    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");
    const lang = (window.PMT_I18N && window.PMT_I18N.getLang()) || "uk";

    if (!slug) {
      contentEl.innerHTML = `<p>Post not found.</p>`;
      return;
    }

    const data = await loadIndex();
    const post = data.posts.find((p) => p.slug === slug);
    if (!post) {
      contentEl.innerHTML = `<p>Post not found.</p>`;
      return;
    }

    const title = (post.title && post.title[lang]) || post.title?.en || post.slug;
    document.title = `${title} — PMT Biotech`;
    if (metaEl) metaEl.textContent = formatDate(post.date, lang);

    // Try lang-specific md first, fallback to .en.md
    const candidates = [`posts/${slug}.${lang}.md`, `posts/${slug}.en.md`, `posts/${slug}.md`];

    let mdText = null;
    for (const url of candidates) {
      try {
        const res = await fetch(url, { cache: "no-cache" });
        if (res.ok) {
          mdText = await res.text();
          break;
        }
      } catch (_) { /* try next */ }
    }

    if (!mdText) {
      contentEl.innerHTML = `<p>Failed to load post content.</p>`;
      return;
    }

    if (window.marked) {
      // Configure marked for safe-ish defaults
      window.marked.setOptions({ gfm: true, breaks: false });
      contentEl.innerHTML = window.marked.parse(mdText);
    } else {
      // Fallback: render as preformatted
      const pre = document.createElement("pre");
      pre.textContent = mdText;
      contentEl.appendChild(pre);
    }
  }

  function isPostPage() {
    return /post\.html$/.test(window.location.pathname) || document.getElementById("post-content");
  }

  function init() {
    if (document.getElementById("latest-posts")) renderList("latest-posts", 3);
    if (document.getElementById("all-posts")) renderList("all-posts", null);
    if (isPostPage()) renderPost();
  }

  document.addEventListener("DOMContentLoaded", init);

  // Re-render when language changes
  document.addEventListener("langchange", () => {
    if (document.getElementById("latest-posts")) renderList("latest-posts", 3);
    if (document.getElementById("all-posts")) renderList("all-posts", null);
    if (isPostPage()) renderPost();
  });
})();
