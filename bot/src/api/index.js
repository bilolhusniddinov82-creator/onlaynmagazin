import dns from "node:dns";
dns.setDefaultResultOrder("ipv4first");

import "dotenv/config";
import { Telegraf, Markup } from "telegraf";
import axios from "axios";

// =====================================
// 1. SOZLAMALAR
// =====================================

const BOT_TOKEN = process.env.BOT_TOKEN;
const API_URL = process.env.API_URL || "http://127.0.0.1:9000";

if (!BOT_TOKEN) {
  console.error("XATO: .env faylida BOT_TOKEN mavjud emas!");
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// Foydalanuvchi holatlari
const userModes = new Map();

// Savatchalar
const carts = new Map();

// API
const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// =====================================
// 2. ASOSIY MENYU
// =====================================

const mainMenu = Markup.keyboard([
  ["📦 Mahsulotlar", "🔎 Qidirish"],
  ["🛒 Savatcha", "ℹ️ Yordam"],
]).resize();

bot.start(async (ctx) => {
  userModes.delete(ctx.from.id);

  await ctx.reply(
    `Assalomu alaykum, ${ctx.from.first_name}!

🛍 Onlayn do‘konimizga xush kelibsiz!

Quyidagi menyudan kerakli bo‘limni tanlang.`,
    mainMenu
  );
});

// =====================================
// 3. API MA'LUMOTLARINI OLISH
// =====================================

async function getProducts() {
  const response = await api.get("/api/v1/product");

  const products =
    response.data.allProduct ||
    response.data.allProducts ||
    response.data.products ||
    response.data.data ||
    [];

  if (!Array.isArray(products)) {
    throw new Error("Mahsulotlar API javobi noto‘g‘ri!");
  }

  return products;
}

// =====================================
// 4. YORDAMCHI FUNKSIYALAR
// =====================================

function getPrice(product) {
  return (
    product.price ??
    product.productPrice ??
    product.narx ??
    null
  );
}

function formatProduct(product) {
  const title = product.title || "Nomsiz mahsulot";

  const description =
    product.description ||
    product.desc ||
    "Tavsif mavjud emas";

  const price = getPrice(product);

  return `📦 ${title}

📝 ${description}

💰 ${
    price !== null ? price + " so‘m" : "Narx ko‘rsatilmagan"
  }

🆔 ${product._id}`;
}

function getCart(userId) {
  if (!carts.has(userId)) {
    carts.set(userId, new Map());
  }

  return carts.get(userId);
}

// =====================================
// 5. MAHSULOTLAR RO‘YXATI
// =====================================

async function showProducts(ctx, products, page = 0) {
  if (!products.length) {
    return ctx.reply("Hozircha mahsulotlar mavjud emas.");
  }

  const pageSize = 5;
  const totalPages = Math.ceil(products.length / pageSize);

  if (page < 0 || page >= totalPages) {
    return ctx.reply("Bunday sahifa mavjud emas.");
  }

  const currentProducts = products.slice(
    page * pageSize,
    (page + 1) * pageSize
  );

  await ctx.reply(
    `📦 MAHSULOTLAR RO‘YXATI

Jami: ${products.length} ta mahsulot
Sahifa: ${page + 1}/${totalPages}`
  );

  for (const product of currentProducts) {
    const buttons = [
      [
        Markup.button.callback(
          "👁 Batafsil",
          `product_${product._id}`
        ),
        Markup.button.callback(
          "➕ Savatga",
          `add_${product._id}`
        ),
      ],
    ];

    await ctx.reply(
      formatProduct(product),
      Markup.inlineKeyboard(buttons)
    );
  }

  const navigation = [];

  if (page > 0) {
    navigation.push(
      Markup.button.callback(
        "⬅️ Oldingi",
        `page_${page - 1}`
      )
    );
  }

  if (page < totalPages - 1) {
    navigation.push(
      Markup.button.callback(
        "Keyingi ➡️",
        `page_${page + 1}`
      )
    );
  }

  if (navigation.length) {
    await ctx.reply(
      "Sahifani tanlang:",
      Markup.inlineKeyboard([navigation])
    );
  }
}

bot.hears("📦 Mahsulotlar", async (ctx) => {
  userModes.delete(ctx.from.id);

  try {
    const products = await getProducts();
    await showProducts(ctx, products);
  } catch (error) {
    console.error("Mahsulot xatosi:", error.message);
    await ctx.reply(
      "❌ Mahsulotlarni olishda xatolik!\nBackend server ishlayotganini tekshiring."
    );
  }
});

// =====================================
// 6. SAHIFALASH
// =====================================

bot.action(/^page_(\d+)$/, async (ctx) => {
  try {
    await ctx.answerCbQuery();

    const products = await getProducts();

    await showProducts(
      ctx,
      products,
      Number(ctx.match[1])
    );
  } catch (error) {
    console.error(error.message);
    await ctx.reply("Sahifani ochishda xatolik!");
  }
});

// =====================================
// 7. MAHSULOT BATAFSIL
// =====================================

bot.action(/^product_(.+)$/, async (ctx) => {
  try {
    await ctx.answerCbQuery();

    const id = ctx.match[1];
    const products = await getProducts();

    const product = products.find(
      (item) => String(item._id) === id
    );

    if (!product) {
      return ctx.reply("Mahsulot topilmadi!");
    }

    await ctx.reply(
      formatProduct(product),
      Markup.inlineKeyboard([
        [
          Markup.button.callback(
            "➕ Savatga qo‘shish",
            `add_${id}`
          ),
        ],
      ])
    );

    const image = product.img_url || product.image;
    if (image) {
      try {
        await ctx.replyWithPhoto(image);
      } catch (error) {
        console.log("Mahsulot rasmini yuborib bo‘lmadi.");
      }
    }
  } catch (error) {
    console.error(error.message);
    await ctx.reply("Mahsulotni ochishda xatolik!");
  }
});

// =====================================
// 8. SAVATCHAGA MAHSULOT QO‘SHISH
// =====================================

bot.action(/^add_(.+)$/, async (ctx) => {
  try {
    await ctx.answerCbQuery();

    const id = ctx.match[1];
    const products = await getProducts();

    const product = products.find(
      (item) => String(item._id) === id
    );

    if (!product) {
      return ctx.reply("Mahsulot topilmadi!");
    }

    const cart = getCart(ctx.from.id);

    if (cart.has(id)) {
      cart.get(id).quantity += 1;
    } else {
      cart.set(id, {
        product,
        quantity: 1,
      });
    }

    await ctx.reply(
      `✅ ${product.title} savatchaga qo‘shildi!`
    );
  } catch (error) {
    console.error(error.message);
    await ctx.reply("Savatchaga qo‘shishda xatolik!");
  }
});

// =====================================
// 9. QIDIRISH
// =====================================

bot.hears("🔎 Qidirish", async (ctx) => {
  userModes.set(ctx.from.id, "search");

  await ctx.reply(
    `🔎 Qidirish bo‘limi

Mahsulot nomini yozing:`
  );
});

// =====================================
// 10. SAVATCHANI KO‘RISH
// =====================================

bot.hears("🛒 Savatcha", async (ctx) => {
  userModes.delete(ctx.from.id);
  await showCart(ctx);
});

async function showCart(ctx) {
  const cart = getCart(ctx.from.id);

  if (cart.size === 0) {
    return ctx.reply("🛒 Savatchangiz hozircha bo‘sh.");
  }

  let total = 0;
  let message = "🛒 SAVATCHANGIZ\n\n";

  const buttons = [];

  for (const [id, item] of cart) {
    const price = getPrice(item.product);

    message += `📦 ${item.product.title}
🔢 Soni: ${item.quantity}
💰 Narxi: ${
      price !== null ? price + " so‘m" : "Ko‘rsatilmagan"
    }\n\n`;

    if (price !== null && !isNaN(Number(price))) {
      total += Number(price) * item.quantity;
    }

    buttons.push([
      Markup.button.callback("➖", `minus_${id}`),
      Markup.button.callback(
        `${item.quantity} dona`,
        "cart_info"
      ),
      Markup.button.callback("➕", `plus_${id}`),
      Markup.button.callback("❌", `remove_${id}`),
    ]);
  }

  message += `💵 Jami: ${total.toLocaleString("uz-UZ")} so‘m`;

  buttons.push([
    Markup.button.callback(
      "🗑 Savatchani tozalash",
      "clear_cart"
    ),
  ]);

  await ctx.reply(
    message,
    Markup.inlineKeyboard(buttons)
  );
}

// =====================================
// 11. SAVATCHA SONINI BOSHQARISH
// =====================================

bot.action("cart_info", async (ctx) => {
  await ctx.answerCbQuery();
});

bot.action(/^plus_(.+)$/, async (ctx) => {
  await ctx.answerCbQuery();

  const cart = getCart(ctx.from.id);
  const item = cart.get(ctx.match[1]);

  if (item) {
    item.quantity += 1;
  }

  await showCart(ctx);
});

bot.action(/^minus_(.+)$/, async (ctx) => {
  await ctx.answerCbQuery();

  const cart = getCart(ctx.from.id);
  const id = ctx.match[1];
  const item = cart.get(id);

  if (item) {
    item.quantity -= 1;

    if (item.quantity <= 0) {
      cart.delete(id);
    }
  }

  await showCart(ctx);
});

// =====================================
// 12. MAHSULOTNI O‘CHIRISH
// =====================================

bot.action(/^remove_(.+)$/, async (ctx) => {
  await ctx.answerCbQuery("Mahsulot o‘chirildi!");

  const cart = getCart(ctx.from.id);

  cart.delete(ctx.match[1]);

  await showCart(ctx);
});

// =====================================
// 13. SAVATCHANI TOZALASH
// =====================================

bot.action("clear_cart", async (ctx) => {
  await ctx.answerCbQuery("Savatcha tozalandi!");

  getCart(ctx.from.id).clear();

  await ctx.reply("🗑 Savatchangiz tozalandi!");
});

// =====================================
// 14. YORDAM
// =====================================

bot.hears("ℹ️ Yordam", async (ctx) => {
  userModes.delete(ctx.from.id);

  await ctx.reply(
    `ℹ️ YORDAM

📦 Mahsulotlar — barcha mahsulotlar.
🔎 Qidirish — mahsulotlarni qidirish.
🛒 Savatcha — tanlangan mahsulotlarni boshqarish.

Savollaringiz bo‘lsa, administratorga murojaat qiling.`,
    mainMenu
  );
});

// =====================================
// 15. FOYDALANUVCHI MATNLARI
// =====================================

bot.on("text", async (ctx) => {
  const text = ctx.message.text;
  const userId = ctx.from.id;

  if (text.startsWith("/")) return;

  const menuItems = [
    "📦 Mahsulotlar",
    "🔎 Qidirish",
    "🛒 Savatcha",
    "ℹ️ Yordam",
  ];

  if (menuItems.includes(text)) {
    return;
  }

  if (userModes.get(userId) === "search") {
    const query = text.toLowerCase().trim();

    if (!query) {
      return ctx.reply("Mahsulot nomini yozing!");
    }

    try {
      const products = await getProducts();

      const results = products.filter((product) => {
        const title = (product.title || "").toLowerCase();

        const description = (
          product.description ||
          product.desc ||
          ""
        ).toLowerCase();

        return (
          title.includes(query) ||
          description.includes(query)
        );
      });

      userModes.delete(userId);

      if (!results.length) {
        return ctx.reply(
          "❌ Hech qanday mahsulot topilmadi.",
          mainMenu
        );
      }

      await ctx.reply(
        `🔎 ${results.length} ta mahsulot topildi!`
      );

      await showProducts(ctx, results);
    } catch (error) {
      console.error("Qidirish xatosi:", error.message);

      userModes.delete(userId);

      await ctx.reply(
        "Qidirishda xatolik yuz berdi!"
      );
    }

    return;
  }

  await ctx.reply(
    "Kerakli bo‘limni menyudan tanlang.",
    mainMenu
  );
});

// =====================================
// 16. XATOLARNI USHLASH
// =====================================

bot.catch((error, ctx) => {
  console.error(
    `Bot xatosi (${ctx.updateType}):`,
    error
  );
});

// =====================================
// 17. BOTNI ISHGA TUSHIRISH
// =====================================

async function startBot() {
  try {
    await bot.launch(() => {
      console.log("================================");
      console.log("BOT MUVAFFAQIYATLI ISHGA TUSHDI!");
      console.log("API:", API_URL);
      console.log("================================");
    });
  } catch (error) {
    console.error("BOTNI ISHGA TUSHIRISHDA XATO:");

    if (error.response?.error_code === 401) {
      console.error(
        "Telegram token noto‘g‘ri! BotFather orqali tekshiring."
      );
    } else if (error.code === "ENOTFOUND") {
      console.error(
        "Internet yoki DNS muammosi. Telegram serveriga ulanib bo‘lmadi."
      );
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }
}

startBot();

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
