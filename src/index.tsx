/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, Chat } from '@google/genai';
import { useEffect, useState, useRef, FormEvent } from 'react';
import ReactDOM from 'react-dom/client';
import ReactMarkdown from 'react-markdown';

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

interface Message {
  role: 'user' | 'bot';
  text: string;
}

function App() {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: 'Xin chào! Tôi có thể giúp gì cho bạn về các thủ tục hành chính của Sở Công Thương Cần Thơ?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const suggestedPrompts = [
    "Thủ tục cấp phép kinh doanh xăng dầu?",
    "Làm thế nào để đăng ký an toàn thực phẩm?",
    "Giấy phép về vật liệu nổ công nghiệp cần những gì?",
  ];

  useEffect(() => {
    // Initialize the Gemini AI model and chat
    try {
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });
      const chatSession = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });
      setChat(chatSession);
    } catch (error) {
      console.error("Lỗi khởi tạo Gemini:", error);
      setMessages(prev => [...prev, { role: 'bot', text: 'Rất tiếc, đã có lỗi xảy ra khi kết nối với trợ lý ảo. Vui lòng kiểm tra lại API Key.' }]);
    }
  }, []);

  useEffect(() => {
    // Scroll to the bottom of the messages list when new messages are added
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim() || isLoading || !chat) return;

    const userMessage: Message = { role: 'user', text: messageText };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const responseStream = await chat.sendMessageStream({ message: messageText });
      
      let botResponse = '';
      setMessages(prev => [...prev, { role: 'bot', text: '' }]);

      for await (const chunk of responseStream) {
        botResponse += chunk.text;
        setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].text = botResponse;
            return newMessages;
        });
      }

    } catch (error) {
      console.error("Lỗi gửi tin nhắn:", error);
      setMessages(prev => [...prev, { role: 'bot', text: 'Xin lỗi, tôi đang gặp sự cố và không thể trả lời lúc này.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
    setInputValue('');
  };

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  return (
    <div className="chat-container">
      <header>
        <h1>Trợ Lý Tư Vấn 24/7</h1>
        <p>Sở Công Thương Thành phố Cần Thơ</p>
      </header>
      <div className="messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            {msg.role === 'bot' ? <ReactMarkdown>{msg.text}</ReactMarkdown> : msg.text}
          </div>
        ))}
        {messages.length === 1 && !isLoading && (
          <div className="suggestions-container">
            {suggestedPrompts.map((prompt, index) => (
              <button key={index} className="suggestion-btn" onClick={() => handleSuggestionClick(prompt)}>
                {prompt}
              </button>
            ))}
          </div>
        )}
        {isLoading && <div className="loading">Bot đang soạn tin...</div>}
        <div ref={messagesEndRef} />
      </div>
      <form className="input-form" onSubmit={handleFormSubmit}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Nhập câu hỏi của bạn..."
          aria-label="Nhập câu hỏi của bạn"
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || !inputValue.trim()}>
          Gửi
        </button>
      </form>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<App />);