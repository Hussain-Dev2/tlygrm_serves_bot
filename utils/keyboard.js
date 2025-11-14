const { Markup } = require('telegraf');

module.exports.mainMenu = Markup.inlineKeyboard([
  [Markup.button.callback("🛒 المتجر", "shop")],
  [Markup.button.callback("📦 طلبياتي", "my_orders"), Markup.button.callback("🧾 حجز/خدمة", "create_service")],
  [Markup.button.callback("💬 تواصل/دعم", "contact")],
]);
