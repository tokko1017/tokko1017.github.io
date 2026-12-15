/*
 * 表示ロジック。books-data.js の内容を読み取ってページを組み立てます。
 * 通常はこのファイルを編集する必要はありません。
 */
(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Amazonアソシエイトタグをリンクに付与する（既にクエリがある場合も壊さない）
  function withAssociateTag(url, tag) {
    if (!tag) return url;
    try {
      const u = new URL(url, window.location.href);
      u.searchParams.set("tag", tag);
      return u.toString();
    } catch (e) {
      // URLとして不正な値が入っていた場合はそのまま返す（ページを壊さない）
      return url;
    }
  }

  function renderBookCard(book, associateTag, volumeText) {
    const href = withAssociateTag(book.amazonUrl || "#", associateTag);
    const volumeHtml = volumeText
      ? `<p class="book-volume">${escapeHtml(volumeText)}</p>`
      : "";
    const badgeHtml = book.badge
      ? `<span class="badge">${escapeHtml(book.badge)}</span>`
      : "";

    // 画像読み込み失敗時、タイトルを表示するフォールバックに切り替える（壊れた画像アイコンを出さない）
    const fallbackId = `fallback-${escapeHtml(book.id)}`;

    return `
      <article class="book-card">
        <div class="book-cover-wrap">
          <img
            src="${escapeHtml(book.coverImage)}"
            alt="${escapeHtml(book.title)} の表紙"
            loading="lazy"
            onerror="this.style.display='none'; document.getElementById('${fallbackId}').style.display='flex';"
          >
          <div class="book-cover-fallback" id="${fallbackId}" style="display:none;">
            ${escapeHtml(book.title)}
          </div>
          ${badgeHtml}
        </div>
        <div class="book-body">
          ${volumeHtml}
          <h3 class="book-title">${escapeHtml(book.title)}</h3>
          ${book.author ? `<p class="book-author">著者: ${escapeHtml(book.author)}</p>` : ""}
          <p class="book-desc">${escapeHtml(book.description)}</p>
          <a class="book-btn" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">
            Amazonで見る
          </a>
        </div>
      </article>
    `;
  }

  function renderGrid(list, associateTag) {
    if (!list.length) return "";
    return `<div class="book-grid">${list.map((b) => renderBookCard(b, associateTag)).join("")}</div>`;
  }

  // シリーズ1つ分のまとまり（見出し＋巻数順の本）
  function renderSeriesBlock(seriesDef, seriesBooks, associateTag) {
    const sorted = seriesBooks
      .slice()
      .sort((a, b) => (Number(a.seriesVolume) || 0) - (Number(b.seriesVolume) || 0));
    const volumeFormat = seriesDef.volumeLabel || "第{n}巻";
    const cards = sorted
      .map((b) => {
        const volumeText = b.seriesVolume ? volumeFormat.replace("{n}", b.seriesVolume) : "";
        return renderBookCard(b, associateTag, volumeText);
      })
      .join("");
    return `
      <section class="series-block" aria-label="${escapeHtml(seriesDef.label)}">
        <div class="series-head">
          <h3 class="series-title">${escapeHtml(seriesDef.label)}</h3>
          <span class="series-count">全${sorted.length}冊</span>
        </div>
        ${seriesDef.description ? `<p class="series-desc">${escapeHtml(seriesDef.description)}</p>` : ""}
        <div class="book-grid series-grid">${cards}</div>
      </section>
    `;
  }

  /*
   * カテゴリー内の並び:
   *   1. 先頭 featuredCount 冊（売れ筋・最新刊）… シリーズ本でもここに表示
   *   2. シリーズごとのまとまり（SITE_CONFIG.series の順、巻数順）
   *   3. その他の作品（シリーズに属さない残りの本、books 配列の順）
   */
  function renderCategorySection(categoryDef, booksInCategory, associateTag, seriesDefs, featuredCount) {
    const heading = `<h2>${escapeHtml(categoryDef.label)}</h2>`;
    if (!booksInCategory.length) {
      return `
        <section class="category-section">
          ${heading}
          <div class="empty-state">${escapeHtml(categoryDef.emptyText || "現在準備中です。")}</div>
        </section>
      `;
    }

    const knownSeries = new Set(seriesDefs.map((s) => s.key));
    const inSeries = (b) => b.series && knownSeries.has(b.series);

    const featured = booksInCategory.slice(0, featuredCount);
    const rest = booksInCategory.slice(featuredCount).filter((b) => !inSeries(b));

    const seriesHtml = seriesDefs
      .map((def) => {
        const list = booksInCategory.filter((b) => b.series === def.key);
        return list.length ? renderSeriesBlock(def, list, associateTag) : "";
      })
      .join("");

    // シリーズ本がないカテゴリーは、従来どおり1つのグリッドで表示
    if (!seriesHtml) {
      return `
        <section class="category-section">
          ${heading}
          ${renderGrid(booksInCategory, associateTag)}
        </section>
      `;
    }

    return `
      <section class="category-section">
        ${heading}
        ${renderGrid(featured, associateTag)}
        <h3 class="sub-heading">シリーズ</h3>
        ${seriesHtml}
        ${rest.length ? `<h3 class="sub-heading">その他の作品</h3>${renderGrid(rest, associateTag)}` : ""}
      </section>
    `;
  }

  function init() {
    const config = typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : {};
    const allBooks = typeof books !== "undefined" ? books : [];

    document.title = config.siteTitle || "アラト出版";
    const siteTitleEl = document.getElementById("site-title");
    const introTextEl = document.getElementById("intro-text");
    const footerYearEl = document.getElementById("footer-year");
    const footerPublisherEl = document.getElementById("footer-publisher");
    const sectionsEl = document.getElementById("book-sections");

    if (siteTitleEl) siteTitleEl.textContent = config.siteTitle || "アラト出版";
    if (introTextEl) introTextEl.textContent = config.introText || "";
    if (footerYearEl) footerYearEl.textContent = new Date().getFullYear();
    if (footerPublisherEl) footerPublisherEl.textContent = config.siteTitle || "アラト出版";

    const categories = Array.isArray(config.categories) && config.categories.length
      ? config.categories
      : [
          { key: "ebook", label: "電子書籍（Kindle）", emptyText: "現在準備中です。" },
          { key: "paperback", label: "ペーパーバック", emptyText: "現在準備中です。" }
        ];

    const associateTag = config.amazonAssociateTag || "";
    const seriesDefs = Array.isArray(config.series) ? config.series : [];
    const featuredCount = Number.isInteger(config.featuredCount) ? config.featuredCount : 4;

    const html = categories
      .map((cat) => {
        const inCategory = allBooks.filter((b) => b.category === cat.key);
        return renderCategorySection(cat, inCategory, associateTag, seriesDefs, featuredCount);
      })
      .join("");

    if (sectionsEl) sectionsEl.innerHTML = html;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
