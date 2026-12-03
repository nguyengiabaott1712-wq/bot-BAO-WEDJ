const express = require('express');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 10000;

// Bot Token & Gemini API Key
const BOT_TOKEN = process.env.BOT_TOKEN || "3263910569141341001:kjGtgFCljEbwEJlJUIKkKHNuIWZCpEgCmdzbOUvbVPjcICXgatLDPvJvENFUkWIk";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Danh sách câu chào RANDOM khi tag bot
const randomGreetings = [
  "Dạ chào {name}! Em là Bot BAO WEDJ, cần tìm nhạc gì gõ từ khóa nha!",
  "Heloo {name}! Chúc bạn một ngày nghe nhạc vui vẻ nha 🎵",
  "Dạ Bảo nghe đây {name} ơi! Cần tìm nhạc gì gõ tên nha 😉",
  "Chào {name} nha! Gõ từ khóa tên DJ để tìm nhạc nhanh nè 🎧",
  "Sẵn sàng phục vụ {name} rồi đây! Bạn cần tìm thông tin gì nè?"
];

// Danh sách từ khóa trả lời tự động cố định
const customResponses = {
  "tn": "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [tn] nha🥰",
  "caothuc": "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [caothuc] nha🥰",
  "quoc dinh": "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [quoc dinh] nha🥰",
  "bach chien": "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [bach chien] nha🥰",
  "hl": "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [hl] nha🥰",
  "van tri": "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [van tri] nha🥰",
  "damcuoi": "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: [caothuc] vs [quocdinh] nha🥰"
};

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Bot Zalo BAO WEDJ đang chạy ngon lành!');
});

app.get('/webhook', (req, res) => {
  res.status(200).send(req.query.challenge || 'OK');
});

// Hàm gửi tin nhắn về Zalo
async function sendBotMessage(chatId, text) {
  try {
    const url = `https://bot-api.zaloplatforms.com/bot${BOT_TOKEN}/sendMessage`;
    const response = await axios.post(url, {
      chat_id: String(chatId),
      text: text
    }, {
      headers: { 'Content-Type': 'application/json' }
    });
    console.log("--> Đã gửi tin thành công:", response.data);
  } catch (err) {
    console.error('Lỗi gửi tin:', err.response ? err.response.data : err.message);
  }
}

// Hàm gọi AI Gemini để trả lời tự động (có tự động thử lại khi bị 503/429)
async function askGeminiAI(userMessage, senderName) {
  if (!GEMINI_API_KEY) {
    return `⚠️ Chưa cấu hình GEMINI_API_KEY trên Render!\nBạn gõ thử các từ khóa như: tn, caothuc, quoc dinh, bach chien, hl, van tri, damcuoi nha 🥰`;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite:generateContent?key=${GEMINI_API_KEY}`;

  const systemInstruction = `Bạn là Bot BAO WEDJ, trợ lý kiểm duyệt viên thân thiện và vui tính của nhóm nhạc DJ BAO WEDJ.
- Người đang nhắn tin tên là: ${senderName}.
- Xưng hô: "em" và gọi người dùng là "bạn" hoặc tên của họ, giọng điệu gần gũi, nhiệt tình, có dùng emoji phù hợp.
- Nếu khách hỏi cách tìm nhạc của các DJ có sẵn trong nhóm gồm: tn, caothuc, quoc dinh, bach chien, hl, van tri, damcuoi -> Hãy hướng dẫn họ: "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm nhập [tên từ khóa] nha 🥰".
- Với các câu hỏi trò chuyện bình thường hoặc hỏi về nhạc DJ, vinahouse, remix... hãy trả lời tự nhiên, ngắn gọn dưới 400 ký tự để dễ đọc trên Zalo.`;

  const payload = {
    system_instruction: {
      parts: [{ text: systemInstruction }]
    },
    contents: [
      {
        role: "user",
        parts: [{ text: userMessage }]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 300
    }
  };

  const maxRetries = 3;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.post(url, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000
      });

      const aiReply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return aiReply && aiReply.trim()
        ? aiReply.trim()
        : "Dạ em chưa nghe rõ ý bạn lắm, bạn nói lại giúp em nha 😅";
    } catch (err) {
      const statusCode = err.response?.status || err.response?.data?.error?.code;
      const isRetryable = statusCode === 503 || statusCode === 429 || err.code === 'ECONNABORTED';

      console.error(`Lỗi gọi Gemini API (lần ${attempt}/${maxRetries}):`, err.response ? err.response.data : err.message);

      if (isRetryable && attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
        continue;
      }

      return `⚠️ Hệ thống AI đang bận xíu! Bạn gõ thử các từ khóa nhạc như: tn, caothuc, quoc dinh, bach chien, hl, van tri, damcuoi nha 🥰`;
    }
  }
}

app.post('/webhook', async (req, res) => {
  res.status(200).send('OK');

  const data = req.body;
  const result = data.result || data;
  const eventName = data.event_name || result.event_name;

  const senderId = result.from?.id || result.message?.from?.id;
  const senderName = result.from?.display_name || result.message?.from?.display_name || 'bạn';
  const chatId = result.chat?.id || result.message?.chat?.id || senderId;

  if (!chatId) return;

  // 💥 XỬ LÝ TỰ ĐỘNG CHÀO THÀNH VIÊN MỚI VÀO NHÓM
  if (eventName === "group_user_joined" || eventName === "user_join_group" || data.user_joined) {
    const newMemberName = data.user_joined?.display_name || senderName;
    await sendBotMessage(chatId, `🎉 Chào mừng ${newMemberName} đã tham gia nhóm! Bạn cần tìm nhạc cứ gõ tên DJ hoặc từ khóa như: tn, caothuc, quoc dinh... nha 🥰`);
    return;
  }

  // XỬ LÝ TIN NHẮN VĂN BẢN
  let rawText = result.message?.text || result.text || '';
  let cleanText = rawText.replace(/@bot bao wedj/gi, '').trim();
  let text = cleanText.toLowerCase();

  if (rawText) {
    console.log(`[Tin nhắn từ ${senderName} (${senderId})]: ${cleanText}`);

    // 1. Chỉ tag bot hoặc gõ câu chào -> Chào RANDOM
    if (text === "" || text === "hi" || text === "hello" || text === "chao" || text === "chào") {
      const randomIndex = Math.floor(Math.random() * randomGreetings.length);
      let greetingText = randomGreetings[randomIndex].replace("{name}", senderName);
      await sendBotMessage(chatId, greetingText);
      return;
    }

    // 2. Lệnh xem ID
    if (text === "id" || text === "myid") {
      await sendBotMessage(chatId, `🆔 Chào ${senderName}, ID Zalo của bạn là: ${senderId}`);
      return;
    }

    // 3. Kiểm tra từ khóa hợp lệ có sẵn (Ưu tiên trả lời ngay không tốn lượt AI)
    for (const key in customResponses) {
      if (text.includes(key)) {
        await sendBotMessage(chatId, customResponses[key]);
        return;
      }
    }

    // 4. Không trùng từ khóa cố định -> Chuyển cho AI trả lời tự nhiên
    const aiAnswer = await askGeminiAI(cleanText, senderName);
    await sendBotMessage(chatId, aiAnswer);
  }
});

app.listen(PORT, () => {
  console.log(`Server đang chạy trên port ${PORT}`);
});
