const express = require('express');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 10000;

// Bot Token
const BOT_TOKEN = process.env.BOT_TOKEN || "3263910569141341001:kjGtgFCljEbwEJlJUIKkKHNuIWZCpEgCmdzbOUvbVPjcICXgatLDPvJvENFUkWIk";

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Câu chào RANDOM khi tag bot hoặc gõ chào
const randomGreetings = [
  "Dạ chào {name}! Em là Bot BAO WEDJ, cần tìm nhạc gì gõ từ khóa nha!",
  "Heloo {name}! Chúc bạn một ngày nghe nhạc vui vẻ nha 🎵",
  "Dạ Bảo nghe đây {name} ơi! Cần tìm nhạc gì gõ tên nha 😉",
  "Chào {name} nha! Gõ từ khóa tên DJ để tìm nhạc nhanh nè 🎧",
  "Sẵn sàng phục vụ {name} rồi đây! Bạn cần tìm thông tin gì nè?",
  "Tới luôn {name} ơi! Muốn nghe nhạc gì cứ réo từ khóa nha 🔊"
];

// Random khi nhắc Bảo / Gia Bảo mà hỏi đẹp trai
const baoHandsomeReplies = [
  "Đẹp trai cực kỳ 😎",
  "Bảo mà đứng thứ 2 thì không ai dám nhận số 1 😎",
  "Hỏi thừa quá bạn ơi, Bảo đẹp trai nhất cái nhóm này rồi 😎",
  "Cực kỳ đẹp trai nha, khỏi cần bàn cãi luôn 😎",
  "Đẹp trai vô đối, không ai vượt qua nổi đâu 😎"
];

// Random khi nhắc Bảo / Gia Bảo (không hỏi đẹp trai)
const baoOtherReplies = [
  "Không",
  "Không nha",
  "Không có đâu nha",
  "Làm gì có chuyện đó",
  "Không bao giờ có chuyện đó nha"
];

// Random khi tag bot hỏi mấy thằng kia đẹp trai không (không nhắc Bảo / Gia Bảo)
const othersNotHandsomeReplies = [
  "Không",
  "Không đẹp tí nào luôn á",
  "Không đẹp đâu nha, nhìn lại đi 😅",
  "Chê nha, không đẹp tí nào hết",
  "Làm gì có đẹp trai, không có đâu nha"
];

// Random khi tag bot hỏi mấy thằng kia khùng không (không nhắc Bảo / Gia Bảo)
const othersCrazyReplies = [
  "Có",
  "Có nha, khùng thiệt á",
  "Chuẩn luôn, có nha",
  "Chắc chắn là có rồi 😂",
  "Có á, hỏi chi mà biết thừa vậy"
];

// Random cho từng từ khóa nhạc cố định
const customResponses = {
  "tn": [
    "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [tn] nha 🥰",
    "Muốn tìm [tn] thì bấm vào tên nhóm, gõ [tn] vào ô tìm kiếm là ra liền nha 🎵",
    "Vào tên nhóm -> bấm ô tìm kiếm -> gõ [tn] nha bạn ơi 🥰"
  ],
  "caothuc": [
    "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [caothuc] nha 🥰",
    "Cần tìm [caothuc] cứ ấn vào tên nhóm rồi nhập [caothuc] vào ô tìm kiếm nha 🎧",
    "Bấm vô tên nhóm, mở ô tìm kiếm và gõ [caothuc] nha bạn 🥰"
  ],
  "quoc dinh": [
    "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [quoc dinh] nha 🥰",
    "Tìm nhạc [quoc dinh] thì vào tên nhóm rồi gõ [quoc dinh] ở ô tìm kiếm nha 🎶",
    "Ấn tên nhóm -> ô tìm kiếm -> nhập [quoc dinh] nha bạn ơi 🥰"
  ],
  "bach chien": [
    "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [bach chien] nha 🥰",
    "Vào tên nhóm rồi nhập [bach chien] vào ô tìm kiếm để nghe nha 🔊",
    "Bấm tên nhóm, tìm kiếm [bach chien] là có liền nha bạn 🥰"
  ],
  "hl": [
    "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [hl] nha 🥰",
    "Cần tìm [hl] thì bấm tên nhóm rồi gõ [hl] vào ô tìm kiếm nha 🎵",
    "Vào tên nhóm -> ô tìm kiếm -> nhập [hl] nha bạn ơi 🥰"
  ],
  "van tri": [
    "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: nhập [van tri] nha 🥰",
    "Muốn nghe [van tri] thì vào tên nhóm rồi gõ [van tri] ở ô tìm kiếm nha 🎧",
    "Bấm tên nhóm, nhập [van tri] vào ô tìm kiếm nha bạn 🥰"
  ],
  "damcuoi": [
    "Bạn ấn vào tên nhóm, rồi vào ô tìm kiếm: [caothuc] vs [quocdinh] nha 🥰",
    "Tìm [damcuoi] thì vào tên nhóm rồi gõ [caothuc] vs [quocdinh] vào ô tìm kiếm nha 🎉",
    "Bấm tên nhóm -> ô tìm kiếm -> gõ [caothuc] vs [quocdinh] nha bạn ơi 🥰"
  ]
};

// Random khi không trùng từ khóa nào
const fallbackReplies = [
  "Bạn gõ thử từ khóa như: tn, caothuc, quoc dinh, bach chien, hl, van tri, damcuoi nha 🥰",
  "Chưa trúng từ khóa rồi! Thử gõ tn, caothuc, quoc dinh, bach chien, hl, van tri hoặc damcuoi nha 🎵",
  "Cần tìm nhạc thì gõ từ khóa như tn, caothuc, quoc dinh, bach chien, hl, van tri, damcuoi nha bạn 🥰"
];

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

app.post('/webhook', async (req, res) => {
  res.status(200).send('OK');

  const data = req.body;
  const result = data.result || data;
  const eventName = data.event_name || result.event_name;

  const senderId = result.from?.id || result.message?.from?.id;
  const senderName = result.from?.display_name || result.message?.from?.display_name || 'bạn';
  const chatId = result.chat?.id || result.message?.chat?.id || senderId;

  if (!chatId) return;

  // XỬ LÝ TỰ ĐỘNG CHÀO THÀNH VIÊN MỚI VÀO NHÓM
  if (eventName === "group_user_joined" || eventName === "user_join_group" || data.user_joined) {
    const newMemberName = data.user_joined?.display_name || senderName;
    const welcomeList = [
      `🎉 Chào mừng ${newMemberName} đã tham gia nhóm! Bạn cần tìm nhạc cứ gõ tên DJ hoặc từ khóa như: tn, caothuc, quoc dinh... nha 🥰`,
      `🥳 Chào ${newMemberName} ghé nhóm nha! Muốn tìm nhạc gì cứ gõ tn, caothuc, quoc dinh, bach chien, hl, van tri, damcuoi nha 🎵`
    ];
    await sendBotMessage(chatId, pickRandom(welcomeList));
    return;
  }

  // XỬ LÝ TIN NHẮN VĂN BẢN
  let rawText = result.message?.text || result.text || '';
  const hasMentions = Array.isArray(result.message?.mentions) && result.message.mentions.length > 0;
  const wasTagged = /@bot/i.test(rawText) || hasMentions;

  // Gỡ tên bot để tránh nhầm chữ "bảo" trong "@Bot BAO WEDJ"
  let cleanText = rawText.replace(/@bot bao wedj/gi, '').replace(/@bot\b/gi, '').trim();
  let text = cleanText.toLowerCase();

  if (rawText) {
    console.log(`[Tin nhắn từ ${senderName} (${senderId}) | tagged=${wasTagged}]: ${cleanText}`);

    const mentionsBao = /\b(gia\s*bảo|gia\s*bao|bảo|bao)\b/i.test(text);
    const asksHandsome = /(đẹp\s*trai\s*không|dep\s*trai\s*khong|có\s*đẹp\s*trai|co\s*dep\s*trai|đẹp\s*trai|dep\s*trai)/i.test(text);
    const asksCrazy = /(khùng\s*không|khung\s*khong|có\s*khùng|co\s*khung)/i.test(text);

    // 1. Nhắc tới "bảo" hoặc "gia bảo"
    if (mentionsBao) {
      if (asksHandsome) {
        await sendBotMessage(chatId, pickRandom(baoHandsomeReplies));
        return;
      }
      await sendBotMessage(chatId, pickRandom(baoOtherReplies));
      return;
    }

    // 2. Chỉ tag bot hoặc gõ câu chào -> Chào RANDOM
    if (text === "" || text === "hi" || text === "hello" || text === "chao" || text === "chào") {
      const greetingText = pickRandom(randomGreetings).replace("{name}", senderName);
      await sendBotMessage(chatId, greetingText);
      return;
    }

    // 3. Lệnh xem ID (random câu dẫn)
    if (text === "id" || text === "myid") {
      const idReplies = [
        `🆔 Chào ${senderName}, ID Zalo của bạn là: ${senderId}`,
        `📌 Đây nha ${senderName}, ID Zalo của bạn là: ${senderId}`
      ];
      await sendBotMessage(chatId, pickRandom(idReplies));
      return;
    }

    // 4. Tag bot hỏi mấy thằng kia có đẹp trai không (không nhắc bảo/gia bảo) -> random phủ nhận
    if (wasTagged && asksHandsome) {
      await sendBotMessage(chatId, pickRandom(othersNotHandsomeReplies));
      return;
    }

    // 5. Tag bot hỏi mấy thằng kia có khùng không (không nhắc bảo/gia bảo) -> random xác nhận
    if (wasTagged && asksCrazy) {
      await sendBotMessage(chatId, pickRandom(othersCrazyReplies));
      return;
    }

    // 6. Kiểm tra từ khóa nhạc cố định (random câu trả lời)
    for (const key in customResponses) {
      if (text.includes(key)) {
        await sendBotMessage(chatId, pickRandom(customResponses[key]));
        return;
      }
    }

    // 7. Trả lời mặc định cố định khi không trùng từ khóa (random)
    await sendBotMessage(chatId, pickRandom(fallbackReplies));
  }
});

app.listen(PORT, () => {
  console.log(`Server đang chạy trên port ${PORT}`);
});
