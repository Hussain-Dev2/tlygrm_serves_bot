

const { Telegraf } = require('telegraf');
const { mainMenu } = require('./utils/keyboard');
const Product = require('./models/Product');
const Order = require('./models/Order');
const User = require('./models/User');

const bot = new Telegraf(process.env.BOT_TOKEN);

// Simple flow states (in-memory; you can move to DB/Redis later)
const states = {};

// /start
bot.start(async (ctx) => {
  // save user
  await User.updateOne(
    { telegramId: ctx.from.id },
    { telegramId: ctx.from.id, firstName: ctx.from.first_name, username: ctx.from.username },
    { upsert: true }
  );
  return ctx.reply(`أهلاً ${ctx.from.first_name}!\nمرحباً بك في متجرنا.`, mainMenu);
});

// Open shop: list products with Buy button
bot.action('shop', async (ctx) => {
  await ctx.answerCbQuery();
  const products = await Product.find().limit(10);
  if (!products.length) return ctx.editMessageText("لا توجد منتجات حالياً.");
  for (let p of products) {
    await ctx.replyWithPhoto(p.image || '', {
      caption: `${p.title}\nالسعر: ${p.price} (الوحدة)\n${p.description || ''}`,
      reply_markup: {
        inline_keyboard: [[{ text: '🛒 اشتر الآن', callback_data: `buy_${p._id}` }]]
      }
    });
  }
});

// Buy flow
bot.action(/buy_(.+)/, async (ctx) => {
  const pid = ctx.match[1];
  const product = await Product.findById(pid);
  if (!product) return ctx.answerCbQuery("المنتج غير موجود");
  states[ctx.from.id] = { step: 'await_qty', productId: pid };
  await ctx.answerCbQuery();
  await ctx.reply(`أدخل الكمية للمنتج: ${product.title}`);
});

// handle text messages for flows
bot.on('text', async (ctx) => {
  const s = states[ctx.from.id];
  if (!s) return ctx.reply('اختر من القائمة:', mainMenu);

  // expecting quantity
  if (s.step === 'await_qty') {
    const qty = parseInt(ctx.message.text);
    if (!qty || qty <= 0) return ctx.reply('أدخل كمية صحيحة (رقم).');
    const product = await Product.findById(s.productId);
    if (!product) return ctx.reply('المنتج غير موجود.');
    const item = { productId: product._id, title: product.title, qty, price: product.price };
    // create order minimal and ask for address
    const order = new Order({
      userId: ctx.from.id,
      items: [item],
      total: product.price * qty,
      telegramChatId: ctx.chat.id,
      method: 'stripe',
      status: 'بانتظار الدفع'
    });
    await order.save();
    states[ctx.from.id] = { step: 'await_address', orderId: order._id };
    return ctx.reply(`تم تجهيز الطلب (رقم: ${order._id}). أرسل عنوان التوصيل الآن:`);
  }

  if (s.step === 'await_address') {
    const addr = ctx.message.text;
    const order = await Order.findById(s.orderId);
    if (!order) return ctx.reply('حدث خطأ، اعد العملية.');
    order.address = addr;
    await order.save();

    // Create Stripe PaymentIntent (server needs Stripe lib)
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const pi = await stripe.paymentIntents.create({
      amount: Math.round(order.total), // assume price already in smallest unit
      currency: 'usd',
      metadata: { orderId: order._id.toString() }
    });
    order.stripePaymentIntentId = pi.id;
    await order.save();

    await ctx.reply(`تم إنشاء الطلب. اضغط الرابط للدفع: (مثال رابط الدفع)\n\nملاحظة: ستحتاج لصفحة دفع على الويب أو Telegram Payments متكامل.`);
    delete states[ctx.from.id];
    return ctx.reply('شكرًا! تم إرسال تفاصيل الطلب إلى الإدارة.', mainMenu);
  }

  return ctx.reply('غير مفهوم — الرجاء اختيار من القائمة', mainMenu);
});

module.exports = bot;
