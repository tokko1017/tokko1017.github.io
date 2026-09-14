/*
 * Amazon の商品ページURLを渡すだけで、タイトル・著者名・表紙画像を自動取得し、
 * js/books-data.js の「最新刊の指定席」（4番目）に登録する補助スクリプト（任意実行）。
 *
 * 使い方:
 *   node scripts/add-book.js https://www.amazon.co.jp/dp/XXXXXXXXXX
 *
 * やること:
 *   1. Amazon商品ページを取得し、ASIN・タイトル・著者名・表紙画像URLを自動抽出
 *   2. 表紙画像を images/ フォルダに自動ダウンロード
 *   3. 紹介文・カテゴリ・帯文言だけ対話形式で確認/入力
 *   4. books 配列の4番目に新刊を挿入し、それまでの4番目以降を1つずつ後ろにずらして保存
 *
 * ビルド不要・npm依存なし（Node.js標準モジュールのみ使用）。
 */
"use strict";

const fs = require("fs");
const path = require("path");
const https = require("https");
const vm = require("vm");
const readline = require("readline/promises");
const { stdin, stdout } = require("process");

const DATA_FILE = path.join(__dirname, "..", "js", "books-data.js");
const IMAGES_DIR = path.join(__dirname, "..", "images");

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

function fetchUrl(url, encoding) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": UA, "Accept-Language": "ja-JP,ja;q=0.9" } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          resolve(fetchUrl(res.headers.location, encoding));
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(`HTTPステータス ${res.statusCode}: ${url}`));
          return;
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const buf = Buffer.concat(chunks);
          resolve(encoding === "buffer" ? buf : buf.toString("utf8"));
        });
      })
      .on("error", reject);
  });
}

function extractAsin(url) {
  const m = url.match(/\/(?:dp|gp\/product|ASIN)\/([A-Z0-9]{10})/i);
  if (m) return m[1].toUpperCase();
  const m2 = url.match(/([A-Z0-9]{10})/);
  if (m2) return m2[1].toUpperCase();
  throw new Error("URLからASIN（商品コード）を読み取れませんでした。dp/XXXXXXXXXX を含むURLを指定してください。");
}

function decodeEntities(str) {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function extractTitle(html) {
  const m = html.match(/id="productTitle"[^>]*>([^<]*)</);
  if (!m) throw new Error("商品タイトルが見つかりませんでした。ページ構造が変わっている可能性があります。");
  return decodeEntities(m[1]).replace(/\s+/g, " ").trim();
}

function extractAuthor(html) {
  const m = html.match(/class="author[^"]*"[\s\S]{0,500}?<a[^>]*>([^<]*)<\/a>/);
  if (!m) return "";
  return decodeEntities(m[1]).replace(/\s+/g, " ").trim();
}

function extractCoverImageUrl(html) {
  const m = html.match(/"hiRes":"([^"]+)"/);
  if (m) return m[1].replace(/\\u002F/g, "/");
  const m2 = html.match(/data-a-dynamic-image="([^"]+)"/);
  if (m2) {
    const firstUrl = decodeEntities(m2[1]).match(/"(https:[^"]+)"/);
    if (firstUrl) return firstUrl[1];
  }
  return null;
}

function extractDescriptionPreview(html) {
  const m = html.match(/id="bookDescription_feature_div"[\s\S]*?<span>([\s\S]*?)<\/span>/);
  const block = m ? m[1] : "";
  const text = decodeEntities(block.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  return text;
}

function jsStringLiteral(value) {
  return JSON.stringify(value);
}

function serializeBook(book) {
  const lines = [
    "  {",
    `    id: ${jsStringLiteral(book.id)},`,
    `    title: ${jsStringLiteral(book.title)},`,
    `    author: ${jsStringLiteral(book.author)},`,
    `    description: ${jsStringLiteral(book.description)},`,
    `    coverImage: ${jsStringLiteral(book.coverImage)},`,
    `    amazonUrl: ${jsStringLiteral(book.amazonUrl)},`,
    `    category: ${jsStringLiteral(book.category)},`,
    `    badge: ${jsStringLiteral(book.badge)}`,
    "  }"
  ];
  return lines.join("\n");
}

function loadBooksData(code) {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(code + "\n;this.__books = books;", sandbox, { filename: "books-data.js" });
  return sandbox.__books;
}

async function downloadCoverImage(imageUrl, asin) {
  const ext = (imageUrl.match(/\.(jpg|jpeg|png)(?:[?_]|$)/i) || [, "jpg"])[1].toLowerCase();
  const fileName = `${asin.toLowerCase()}.${ext}`;
  const destPath = path.join(IMAGES_DIR, fileName);
  const buf = await fetchUrl(imageUrl, "buffer");
  fs.writeFileSync(destPath, buf);
  return `images/${fileName}`;
}

async function main() {
  const amazonUrl = process.argv[2];
  if (!amazonUrl) {
    console.error("使い方: node scripts/add-book.js <AmazonのURL>");
    process.exit(1);
  }

  const asin = extractAsin(amazonUrl);
  const canonicalUrl = `https://www.amazon.co.jp/dp/${asin}`;

  console.log(`Amazon商品ページを取得しています... (${canonicalUrl})`);
  const html = await fetchUrl(canonicalUrl);

  const title = extractTitle(html);
  const author = extractAuthor(html);
  const coverImageUrl = extractCoverImageUrl(html);
  const descriptionPreview = extractDescriptionPreview(html);

  console.log("\n--- 取得できた情報 ---");
  console.log(`ASIN       : ${asin}`);
  console.log(`タイトル   : ${title}`);
  console.log(`著者       : ${author || "(取得できませんでした。手動で入力してください)"}`);
  console.log(`表紙画像   : ${coverImageUrl || "(取得できませんでした)"}`);
  if (descriptionPreview) {
    console.log(`\n商品説明(参考・全文):\n${descriptionPreview}\n`);
  }

  const rl = readline.createInterface({ input: stdin, output: stdout });

  try {
    const suggestedDescription = descriptionPreview
      ? descriptionPreview.slice(0, 70) + (descriptionPreview.length > 70 ? "…" : "")
      : "";
    const finalAuthor =
      author || (await rl.question("著者名を入力してください: ")).trim();

    const descAnswer = await rl.question(
      `紹介文（40〜80文字目安。Enterで下記の自動案を使用）\n  自動案: ${suggestedDescription}\n> `
    );
    const description = descAnswer.trim() || suggestedDescription;

    const categoryAnswer = (await rl.question("カテゴリ [ebook/paperback] (Enterで ebook): ")).trim();
    const category = categoryAnswer === "paperback" ? "paperback" : "ebook";

    const badgeAnswer = await rl.question('帯文言 (Enterで "Kindle Unlimited 対象"。不要なら - を入力): ');
    const badge = badgeAnswer.trim() === "-" ? "" : badgeAnswer.trim() || "Kindle Unlimited 対象";

    const idAnswer = (await rl.question(`id (半角英数字。Enterで "${asin.toLowerCase()}"): `)).trim();
    const id = idAnswer || asin.toLowerCase();

    let coverImage = "";
    if (coverImageUrl) {
      console.log("表紙画像をダウンロードしています...");
      coverImage = await downloadCoverImage(coverImageUrl, asin);
      console.log(`保存しました -> ${coverImage}`);
    } else {
      coverImage = (await rl.question("表紙画像のパスを入力してください（例: images/xx.jpg）: ")).trim();
    }

    const newBook = {
      id,
      title,
      author: finalAuthor,
      description,
      coverImage,
      amazonUrl: canonicalUrl,
      category,
      badge
    };

    const fileContent = fs.readFileSync(DATA_FILE, "utf8");
    const books = loadBooksData(fileContent);

    if (books.some((b) => b.id === newBook.id)) {
      throw new Error(`id "${newBook.id}" は既に使われています。別のidを指定してやり直してください。`);
    }

    // 4番目（index 3）に挿入。それ以降の本は自動的に1つずつ後ろへずれる。
    const insertAt = Math.min(3, books.length);
    books.splice(insertAt, 0, newBook);

    const newArrayLiteral = "const books = [\n" + books.map(serializeBook).join(",\n") + "\n];\n";
    const updatedContent = fileContent.replace(/const books = \[[\s\S]*\];\s*$/, newArrayLiteral);

    if (updatedContent === fileContent) {
      throw new Error("books-data.js 内の books 配列を置き換えられませんでした。ファイル構造を確認してください。");
    }

    fs.writeFileSync(DATA_FILE, updatedContent);
    console.log(`\n✓ js/books-data.js の${insertAt + 1}番目に「${title}」を追加しました。`);
    console.log("  node scripts/validate-books.js で内容を確認してから、コミット・pushしてください。");
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error("✗ " + err.message);
  process.exit(1);
});
