const express = require('express');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 10000;

const BOT_TOKEN = process.env.BOT_TOKEN || "3263910569141341001:kjGtgFCljEbwEJlJUIKkKHNuIWZCpEgCmdzbOUvbVPjcICXgatLDPvJvENFUkWIk";
const ZALO_DEAL_CHAT_ID = process.env.ZALO_DEAL_CHAT_ID;
const FORWARD_SECRET = process.env.FORWARD_SECRET || "baowedj123";
const sentVouchers = new Set();

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Bot Zalo Shopee Deal đang chạy!');
});

app.get('/webhook', (req, res) => {
  res.status(200).send(req.query.challenge || 'OK');
});

async function sendBotMessage(chatId, text) {
  try {
    const url = `https://bot-api.zaloplatforms.com/bot${BOT_TOKEN}/sendMessage`;
    const response = await axios.post(url, {
      chat_id: String(chatId),
      text: text
    }, {
      headers: { 'Content-Type': 'application/json' }
    });
    console.log("--> Đã gửi deal thành công:", response.data);
  } catch (err) {
    console.error('Lỗi gửi deal:', err.response ? err.response.data : err.message);
  }
}

app.post('/forward-deal', async (req, res) => {
  const { text, secret } = req.body || {};
  if (secret !== FORWARD_SECRET) return res.status(403).send('Forbidden');
  if (!text || !ZALO_DEAL_CHAT_ID) return res.status(200).send('Skipped');

  // Bỏ qua tin không có mã hoặc báo hết lượt
  if (text.includes('Hiện chưa có voucher') || !/VOUCHER:/i.test(text)) {
    return res.status(200).send('Ignored');
  }

  // Lọc trùng theo mã voucher
  const match = text.match(/VOUCHER:\s*([A-Z0-9]+)/i);
  const code = match ? match[1].toUpperCase() : text.trim();
  if (sentVouchers.has(code)) {
    return res.status(200).send('Duplicate');
  }
  sentVouchers.add(code);
  if (sentVouchers.size > 200) {
    sentVouchers.delete(sentVouchers.values().next().value);
  }

  await sendBotMessage(ZALO_DEAL_CHAT_ID, text.trim());
  res.status(200).send('Forwarded');
});

app.listen(PORT, () => {
  console.log(`Server Shopee Deal đang chạy trên port ${PORT}`);
});
app.post('/webhook', async (req, res) => {
  res.status(200).send('OK');
  const data = req.body;
  const result = data.result || data;
  const chatId = result.chat?.id || result.message?.chat?.id;
  console.log("==> ID NHÓM ZALO:", chatId);

  if (chatId) {
    await sendBotMessage(chatId, `ID nhóm này là: ${chatId}`);
  }
});
