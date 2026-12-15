/*
 * ============================================================
 *  本の情報はこのファイルだけを編集すればOKです。
 *  コマンド実行やビルド作業は一切不要です。
 *
 *  【並び順のルール】※重要
 *   books 配列の 1〜3番目は「売れ筋・人気作」として固定表示する枠です。
 *   （現在: 1.結婚してはいけない男の脳科学的見分け方 / 2.フリーランス1年目の教科書 /
 *          3.2026年版Googleマップ超進化論）
 *   この3冊は新刊が出ても動かさず、そのままの位置をキープしてください。
 *
 *   books 配列の4番目は「最新刊」の指定席です。
 *   新しい本を出したら、この4番目を新刊の内容に入れ替えてください。
 *   それまで4番目にあった本は、5番目（＝下記の「新しい順」エリアの先頭）に移動させます。
 *
 *   5番目以降は、新しい順（新しく出た本ほど上）に並べる通常エリアです。
 *
 *  【本を1冊追加する手順】
 *   1. 新刊を出したら、4番目（最新刊の指定席）に新しい本のブロックを入れる
 *   2. それまで4番目にあった本のブロックを、5番目（先頭）に移動する
 *   3. 表紙画像を images フォルダに入れて、coverImage にファイル名を書く
 *   4. ファイルを保存して index.html をブラウザで開く（更新する）
 *      → 自動的に一覧に反映されます
 *
 *  【各項目の説明】
 *   id          : 他の本と重複しない半角英数字のID（例: "book-002"）
 *   title       : 本のタイトル
 *   author      : その本の著者名（本によって異なる場合はそれぞれ入力）
 *   description : タイトルの下に表示する短い紹介文（40〜80文字程度が目安）
 *   coverImage  : 表紙画像のパス（images フォルダに置いた画像ファイルを指定）
 *   amazonUrl   : Amazon の商品ページ（購入 or Kindle Unlimited で読めるページ）のURL
 *   category    : "ebook"（電子書籍） または "paperback"（ペーパーバック）
 *   badge       : （任意）"Kindle Unlimited 対象" など、カードに表示したいタグ文言。
 *                 不要な場合は空文字 "" のままでOK
 *   series      : （任意）シリーズ本のときだけ書く。下の SITE_CONFIG.series の key を指定
 *                 （例: "hito-no-yoku"）。書いた本は「シリーズ」のまとまりに巻数順で表示されます
 *   seriesVolume: （series を書いたときは必須）何巻目か（半角数字。例: 6）
 *
 *  【シリーズの新刊を出したとき】
 *   ふつうの新刊と同じく4番目（最新刊の指定席）に入れ、series と seriesVolume を書き足すだけでOK。
 *   最新刊の枠とシリーズのまとまりの両方に表示されます。
 *   新しいシリーズを始めるときは、SITE_CONFIG.series に1件追加してください。
 * ============================================================
 */

const SITE_CONFIG = {
  // ページ上部に表示するサイトタイトル（レーベル/出版社名）と紹介文
  // 著者名はサイト全体ではなく、本ごとに books 配列内の author に入力します
  siteTitle: "アラト出版",
  introText: "アラト出版が出版している本をご紹介しています。\n気になる本があれば、下のボタンからAmazonのページをご覧ください。",

  // Amazonアソシエイト（アフィリエイト）タグ。
  // 例: "yourid-22" のように設定すると、すべてのAmazonリンクに自動で
  // ?tag=yourid-22 が付与されます。使わない/まだ持っていない場合は空文字のままでOK。
  amazonAssociateTag: "",

  // カテゴリーの表示名（並び順もこの配列の順番で決まる）
  categories: [
    { key: "ebook", label: "電子書籍（Kindle）", emptyText: "現在、電子書籍の準備中です。" },
    { key: "paperback", label: "ペーパーバック", emptyText: "ペーパーバック版は準備中です。今後追加予定です。" }
  ],

  // 売れ筋・最新刊として各カテゴリーの先頭に表示する冊数（books 配列の1〜4番目）
  featuredCount: 4,

  // シリーズの一覧（表示順もこの配列の順番で決まる）
  //   key         : 本の series に書く半角英数字の名前
  //   label       : シリーズ名
  //   description : シリーズ見出しの下に出す一言紹介（不要なら空文字 ""）
  //   volumeLabel : 巻数の表示形式。{n} が巻数に置き換わる（例: "第{n}巻" / "第{n}話"）
  series: [
    {
      key: "hito-no-yoku",
      label: "「人の欲」シリーズ",
      description: "物欲・推し・承認欲求・やめられない欲・食欲。「欲しい」のしくみを脳と心理学からやさしく解き明かすシリーズ。どの巻からでも読めます。",
      volumeLabel: "第{n}巻"
    },
    {
      key: "wagaya-tenshi",
      label: "わが家の天使は、本業・破壊神でした",
      description: "全国のママが共感する、育児あるある満載のフルカラーコミックエッセイ。",
      volumeLabel: "第{n}話"
    }
  ]
};

const books = [
  {
    id: "kekkon-mibunkekata",
    title: "30代女性必読！「結婚してはいけない男」の脳科学的見分け方",
    author: "男性脳ナビゲーター 雫",
    description: "「また同じタイプに惹かれてしまった…」30代女性必読。脳科学的な見分け方を25項目のチェックリストと30日間アクションプランで解説。",
    coverImage: "images/2.png",
    amazonUrl: "https://www.amazon.co.jp/dp/B0G18LRW2M",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "b0gxrtfj33",
    title: "フリーランス1年目の教科書: 独立前の準備から確定申告まで、最初の1年でつまずかないための実務と心構え",
    author: "フリーランス実務アドバイザー 水月 雫",
    description: "開業届、確定申告、保険と年金、仕事の取り方。独立前の準備から最初の1年でつまずかないための実務と心構えをまとめた教科書。",
    coverImage: "images/b0gxrtfj33.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0GXRTFJ33",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "googlemap-choshinkaron",
    title: "2026年版 Googleマップ超進化論 完全マニュアル ―AI時代の最強パートナー―",
    author: "AIアドバイザー 水月 雫",
    description: "探す・迷う・悩む時間はもう終わり。Geminiと歩く超・活用術。AI時代の最強パートナー、完全マニュアル。",
    coverImage: "images/11.png",
    amazonUrl: "https://www.amazon.co.jp/dp/B0FPD7GHFL",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "b0hrsgxhmr",
    title: "人間証明書: 見抜く、確かめる、守る、示す。AI時代に本物と伝わる自衛手順",
    author: "AIアドバイザー 水月 雫",
    description: "その声は、本当に家族ですか？AIの偽物を見抜き、確かめ、守り、本物だと示す。専門用語なしでまとめた自衛の手順書。",
    coverImage: "images/b0hrsgxhmr.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0HRSGXHMR",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "b0hrshg9xb",
    title: "夜中にラーメンが食べたくなる脳: 飯テロもストレス食いも夜ふかしも、同じしくみで動いている 「人の欲」シリーズ",
    author: "暮らしの心理学ライター 水月 雫",
    description: "夜中の「食べたい」は意志の弱さではなく脳のしくみ。我慢に頼らず止まる方法を、漫画つきでやさしく解説。「人の欲」シリーズ第5巻。",
    coverImage: "images/b0hrshg9xb.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0HRSHG9XB",
    category: "ebook",
    badge: "Kindle Unlimited 対象",
    series: "hito-no-yoku",
    seriesVolume: 5
  },
  {
    id: "b0hqn8q7fj",
    title: "「あと1回」がやめられない脳: ガチャもクレーンゲームもスマホも、同じしくみで動いている 「人の欲」シリーズ",
    author: "暮らしの心理学ライター 水月 雫",
    description: "ガチャもクレーンゲームもスマホも、同じしくみで動いている。意志ではなく「しくみ」で止まる方法。「人の欲」シリーズ第4巻。",
    coverImage: "images/b0hqn8q7fj.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0HQN8Q7FJ",
    category: "ebook",
    badge: "Kindle Unlimited 対象",
    series: "hito-no-yoku",
    seriesVolume: 4
  },
  {
    id: "b0hlyr4h79",
    title: "「いいね」がやめられない脳: 認められたいのは弱さじゃない 「人の欲」シリーズ",
    author: "暮らしの心理学ライター 水月 雫",
    description: "いいねの数が気になって、何度もスマホを見てしまう。認められたいのは弱さじゃない。承認欲求と上手に付き合うための一冊。",
    coverImage: "images/b0hlyr4h79.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0HLYR4H79",
    category: "ebook",
    badge: "Kindle Unlimited 対象",
    series: "hito-no-yoku",
    seriesVolume: 3
  },
  {
    id: "b0hlwrmznq",
    title: "推しに貢ぎたくなる脳: 推しも恋も「欲しい」のしくみで動いている 「人の欲」シリーズ",
    author: "暮らしの心理学ライター 水月 雫",
    description: "推しのためなら…で今月もお金が残らない。推しも恋も「欲しい」のしくみで動いている。推し活と上手に付き合うための一冊。",
    coverImage: "images/b0hlwrmznq.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0HLWRMZNQ",
    category: "ebook",
    badge: "Kindle Unlimited 対象",
    series: "hito-no-yoku",
    seriesVolume: 2
  },
  {
    id: "b0hlt4tk8k",
    title: "買ったのに満たされない脳: お金が貯まらないのは脳のせい 「人の欲」シリーズ",
    author: "暮らしの心理学ライター 水月 雫",
    description: "欲しかったはずなのに、届いたら冷めていた。お金が貯まらないのは脳のせい。物欲のしくみを解き明かす「人の欲」シリーズ第1巻。",
    coverImage: "images/b0hlt4tk8k.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0HLT4TK8K",
    category: "ebook",
    badge: "Kindle Unlimited 対象",
    series: "hito-no-yoku",
    seriesVolume: 1
  },
  {
    id: "b0hjpk5jwc",
    title: "1日15分のAI×note副業: AIに丸投げしない忙しい人の時短収益化ロードマップ 登録45日目、初めての1円が生まれた日",
    author: "note収益化アドバイザー 水月 雫",
    description: "平日は仕事、休日は家事と育児で時間がない人へ。AIに丸投げせず、1日15分で始めるnote副業の時短収益化ロードマップ。",
    coverImage: "images/b0hjpk5jwc.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0HJPK5JWC",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "toroku45nichime",
    title: "登録45日目、初めての1円が生まれた日: PV3から42、そして初収益へ。数字で見るnote成長ロードマップ",
    author: "note収益化アドバイザー 水月 雫",
    description: "PV3から42へ、時短勤務ママが初めての1円を稼ぐまでのリアルな軌跡。数字で見るnote成長ロードマップ。",
    coverImage: "images/b0hjl811z9.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0HJL811Z9",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "kansatsuryoku-sainou",
    title: "観察力は、才能じゃない。 ―5つの技術で、相手の本音が見えてくる―",
    author: "arato",
    description: "5つの技術で、相手の本音が見えてくる。一生使える「人を理解する力」を、あなたの武器に。",
    coverImage: "images/15.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0H9SXQ4JC",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "threads-note-ogonsendo",
    title: "フォロワー0から稼ぐ Threads×note黄金導線 ―2026年最新版―",
    author: "arato",
    description: "フォロワー0から稼ぐ。AIで投稿を伸ばし、note販売につなげる実践テンプレート集。投稿から収益化までの最短ルートを完全サポート。",
    coverImage: "images/13.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0H7WQMY3H",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "kotoba-jinsei",
    title: "あなたの言葉が、人生を変える。 ―『言葉使い』になる4つの習慣―",
    author: "倉橋 芳幸",
    description: "『言葉使い』になる4つの習慣。あなたの言葉が、人生を変える。",
    coverImage: "images/14.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0H72MYJJ4",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "code-ai-kakasero",
    title: "コードは、AIに書かせろ。 ―Claude Code×Groqで開発速度を10倍にする実践ガイド―",
    author: "AIアドバイザー 水月 雫",
    description: "Claude Code×Groqで開発速度を10倍にする実践ガイド。AI×開発者必携の一冊。",
    coverImage: "images/12.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0H3W8XZTP",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "kakuteishinkoku-wana",
    title: "3月16日まで！まだ間に合う確定申告の「罠」 ―2026年最新版―",
    author: "しずく",
    description: "変わった「基礎控除」と「特定親族控除」を攻略して、還付金を取り戻す最短ルート。初心者でも安心のフルカラー漫画解説。",
    coverImage: "images/10.png",
    amazonUrl: "https://www.amazon.co.jp/dp/B0GQXY2MM7",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "wagaya-tenshi-03",
    title: "わが家の天使は、本業・破壊神でした 第3話 ―深夜2時のパーティータイム、ママは白目―",
    author: "水月 雫",
    description: "深夜2時のパーティータイム、ママは白目。全国のママが共感する育児あるある満載の第3話。",
    coverImage: "images/9.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0GNCKH9FD",
    category: "ebook",
    badge: "Kindle Unlimited 対象",
    series: "wagaya-tenshi",
    seriesVolume: 3
  },
  {
    id: "wagaya-tenshi-02",
    title: "わが家の天使は、本業・破壊神でした 第2話 ―30万円の壁紙がキャンバスになった午後―",
    author: "水月 雫",
    description: "30万円の壁紙がキャンバスになった午後。育児あるある満載のコミックエッセイ第2話。",
    coverImage: "images/8.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0GM1PQNNM",
    category: "ebook",
    badge: "Kindle Unlimited 対象",
    series: "wagaya-tenshi",
    seriesVolume: 2
  },
  {
    id: "wagaya-tenshi-01",
    title: "わが家の天使は、本業・破壊神でした。 ―離乳食は時速100kmで飛んでいく―",
    author: "水月 雫",
    description: "離乳食は時速100kmで飛んでいく。育児あるある満載のフルカラーコミックエッセイ、第1話。",
    coverImage: "images/7.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0GLM7932M",
    category: "ebook",
    badge: "Kindle Unlimited 対象",
    series: "wagaya-tenshi",
    seriesVolume: 1
  },
  {
    id: "iiko-yamete",
    title: "もう、「いい子」をやめてもいいですか？",
    author: "心理カウンセラー 雫",
    description: "我慢しすぎて、苦しいあなたへ。読むだけで心が軽くなる心理学。「いい子」をやめた瞬間、人生は動き出す7つのステップ。",
    coverImage: "images/6.png",
    amazonUrl: "https://www.amazon.co.jp/dp/B0GL4FBMGF",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "chatgpt-eigyojutsu",
    title: "成約率が「勝手に」上がるChatGPT営業術 ―実践プロンプト25―",
    author: "AIナビゲーター しずく",
    description: "準備10分で成約2倍。トップセールスの思考をコピーする実践プロンプト25で、成約率が「勝手に」上がる営業術。",
    coverImage: "images/5.png",
    amazonUrl: "https://www.amazon.co.jp/dp/B0GHMWQPC8",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "zubora-kakuteishinkoku",
    title: "完全マンガ版 ズボラな私が、AIとふたりで「確定申告」を攻略した話",
    author: "しずく",
    description: "家事按分の境界線から青色申告65万円控除まで、AIと一緒に確定申告を攻略するフリーランス・個人事業主必読の一冊。",
    coverImage: "images/4.jpg",
    amazonUrl: "https://www.amazon.co.jp/dp/B0GBZFP912",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "shodogai-bug",
    title: "衝動買いは脳のバグである ―最新脳科学が教える「損しない」お金の使い方―",
    author: "脳科学マネーアドバイザー 雫",
    description: "「また買っちゃった…」はあなたのせいじゃない。最新脳科学が教える、年間50万円を守る「損しない」お金の使い方。",
    coverImage: "images/3.png",
    amazonUrl: "https://www.amazon.co.jp/dp/B0G2T6JDR4",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  },
  {
    id: "nanobanana-nyumon",
    title: "3分でわかるAI画像のはじめ方 Nano Banana超入門 ―はじめてのAI画像生成―",
    author: "AIイラスト・クリエイティブナビゲーター しずく",
    description: "Googleの最新AI画像生成ツール「Nano Banana」の使い方が3分でわかる完全入門ガイド。基本操作から\"魅せる\"プロンプト設計まで解説。",
    coverImage: "images/1.png",
    amazonUrl: "https://www.amazon.co.jp/dp/B0FWQTTPFK",
    category: "ebook",
    badge: "Kindle Unlimited 対象"
  }
];
