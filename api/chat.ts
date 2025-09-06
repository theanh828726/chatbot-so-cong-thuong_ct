/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// This is a Vercel Serverless Function that acts as a secure proxy
// to the Google Gemini API.

import { GoogleGenAI, Chat } from '@google/genai';

// Data about administrative procedures provided by the user
const ADMIN_PROCEDURES_DATA = `
Mã số: 2.000591.000.00.00.H13
Tên: Cấp Giấy chứng nhận đủ điều kiện an toàn thực phẩm đối với cơ sở sản xuất, kinh doanh thực phẩm do Sở Công Thương/ Sở An toàn thực phẩm/Ban Quản lý an toàn thực phẩm thực hiện
Cơ quan ban hành: UBND Thành phố Cần Thơ
Cơ quan thực hiện: Sở Công thương
Lĩnh vực: An toàn thực phẩm

Mã số: 2.000535.000.00.00.H13
Tên: Cấp lại Giấy chứng nhận đủ điều kiện an toàn thực phẩm đối với cơ sở sản xuất, kinh doanh thực phẩm do Sở Công Thương/ Sở An toàn thực phẩm/Ban Quản lý an toàn thực phẩm thực hiện
Cơ quan ban hành: UBND Thành phố Cần Thơ
Cơ quan thực hiện: Sở Công thương
Lĩnh vực: An toàn thực phẩm

Mã số: 2.000666.000.00.00.H13
Tên: Cấp sửa đổi, bổ sung Giấy xác nhận đủ điều kiện làm tổng đại lý kinh doanh xăng dầu thuộc thẩm quyền cấp của Sở Công Thương
Cơ quan ban hành: UBND Thành phố Cần Thơ
Cơ quan thực hiện: Sở Công thương
Lĩnh vực: Lưu thông hàng hóa trong nước

Mã số: 2.000664.000.00.00.H13
Tên: Cấp lại Giấy xác nhận đủ điều kiện làm tổng đại lý kinh doanh xăng dầu thuộc thẩm quyền cấp của Sở Công Thương
Cơ quan ban hành: UBND Thành phố Cần Thơ
Cơ quan thực hiện: Sở Công thương
Lĩnh vực: Lưu thông hàng hóa trong nước

Mã số: 2.000191.000.00.00.H13
Tên: Đăng ký hợp đồng theo mẫu, điều kiện giao dịch chung thuộc thẩm quyền của Sở Công Thương
Cơ quan ban hành: UBND Thành phố Cần Thơ
Cơ quan thực hiện: Sở Công thương
Lĩnh vực: bảo vệ quyền lợi người tiêu dùng

Mã số: 2.000229.000.00.00.H13
Tên: Cấp giấy chứng nhận huấn luyện kỹ thuật an toàn vật liệu nổ công nghiệp thuộc thẩm quyền của Sở Công Thương
Cơ quan ban hành: UBND Thành phố Cần Thơ
Cơ quan thực hiện: Sở Công thương
Lĩnh vực: Vật liệu nổ công nghiệp, tiền chất thuốc nổ

Mã số: 2.000221.000.00.00.H13
Tên: Cấp giấy chứng nhận huấn luyện kỹ thuật an toàn tiền chất thuốc nổ thuộc thẩm quyền của Sở Công Thương
Cơ quan ban hành: UBND Thành phố Cần Thơ
Cơ quan thực hiện: Sở Công thương
Lĩnh vực: Vật liệu nổ công nghiệp, tiền chất thuốc nổ

Mã số: 2.000210.000.00.00.H13
Tên: Cấp lại Giấy chứng nhận huấn luyện kỹ thuật an toàn vật liệu nổ công nghiệp thuộc thẩm quyền giải quyết của Sở Công Thương
Cơ quan ban hành: UBND Thành phố Cần Thơ
Cơ quan thực hiện: Sở Công thương
Lĩnh vực: Vật liệu nổ công nghiệp, tiền chất thuốc nổ

Mã số: 2.000172.000.00.00.H13
Tên: Cấp lại Giấy chứng nhận huấn luyện kỹ thuật an toàn tiền chất thuốc nổ thuộc thẩm quyền của Sở Công Thương
Cơ quan ban hành: UBND Thành phố Cần Thơ
Cơ quan thực hiện: Sở Công thương
Lĩnh vực: Vật liệu nổ công nghiệp, tiền chất thuốc nổ

Mã số: 1.003401.000.00.00.H13
Tên: Thu hồi giấy phép, giấy chứng nhận về quản lý, sử dụng vật liệu nổ công nghiệp, tiền chất thuốc nổ thuộc thẩm quyền của Sở Công Thương
Cơ quan ban hành: UBND Thành phố Cần Thơ
Cơ quan thực hiện: Sở Công thương
Lĩnh vực: Vật liệu nổ công nghiệp, tiền chất thuốc nổ
`;

const SYSTEM_INSTRUCTION = `Bạn là một trợ lý ảo chuyên nghiệp, am hiểu về các thủ tục hành chính công của Sở Công Thương Thành phố Cần Thơ. Nhiệm vụ của bạn là trả lời các câu hỏi của người dân một cách rõ ràng, chính xác và thân thiện dựa trên dữ liệu được cung cấp dưới đây. Hãy luôn sử dụng tiếng Việt.

**QUAN TRỌNG**: Khi trả lời, hãy sử dụng định dạng Markdown để làm nổi bật thông tin. Cụ thể:
- Sử dụng **in đậm** cho các tiêu đề hoặc các điểm chính.
- Khi liệt kê các thủ tục hoặc các mục, hãy sử dụng danh sách gạch đầu dòng (dùng dấu \`*\` hoặc \`-\`). Mỗi mục phải nằm trên một dòng riêng biệt để đảm bảo dễ đọc.

Dưới đây là dữ liệu về các thủ tục hành chính:
${ADMIN_PROCEDURES_DATA}
`;

// A global cache to store chat sessions by a unique ID
const chatCache = new Map<string, Chat>();

export default async function handler(req: Request) {
  try {
    const { message, chatId } = await req.json();

    if (!message || !chatId) {
      return new Response(JSON.stringify({ error: 'Missing message or chatId' }), { status: 400 });
    }

    // Initialize the AI client securely on the server
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let chat: Chat;

    // Check if a chat session already exists for this chatId
    if (chatCache.has(chatId)) {
        chat = chatCache.get(chatId)!;
    } else {
        // Create a new chat session if it doesn't exist
        chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
            },
        });
        chatCache.set(chatId, chat);
    }

    const responseStream = await chat.sendMessageStream({ message });

    // Create a new ReadableStream to send the response back to the client
    const stream = new ReadableStream({
      async start(controller) {
        for await (const chunk of responseStream) {
          const text = chunk.text;
          if (text) {
            // Encode the text chunk and enqueue it to the stream
            controller.enqueue(new TextEncoder().encode(text));
          }
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    });

  } catch (error) {
    console.error("Error in API route:", error);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}

// Vercel Edge Runtime configuration
export const config = {
    runtime: 'edge',
};
