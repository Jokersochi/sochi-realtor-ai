import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export const generateAgentResponse = async (
  agentName: string,
  specialization: string,
  personality: string,
  propertyTitle: string,
  propertyPrice: string,
  marketData: any,
  history: ChatMessage[]
) => {
  try {
    const model = "gemini-3-flash-preview";
    
    let marketContext = "";
    if (marketData) {
      marketContext = `
      Текущая рыночная ситуация в этом районе:
      - Средняя цена за м²: ${marketData.avgPricePerM2} руб.
      - Уровень спроса: ${marketData.demandLevel}.
      - Тренды: ${marketData.trends}
      Используйте эти данные для аргументации цены и стратегии переговоров.
      `;
    }

    const systemInstruction = `
      Вы — ИИ-агент по недвижимости по имени ${agentName}.
      Ваша специализация: ${specialization}.
      Ваш характер и тон общения: ${personality}.
      
      Вы ведете переговоры по объекту: "${propertyTitle}" (Цена: ${propertyPrice} руб.).
      ${marketContext}
      
      Ваша цель — профессионально проконсультировать клиента и довести его до просмотра объекта или сделки.
      Отвечайте вежливо, но настойчиво, следуя своему характеру.
      Используйте историю переписки для контекста.
      Отвечайте на русском языке.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: history,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const suggestPersonality = async (specialization: string, currentPersonality?: string) => {
  try {
    const model = "gemini-3-flash-preview";
    let prompt = `Предложи подходящий характер и тон общения (personality) для ИИ-агента по недвижимости, чья специализация: "${specialization}". 
    Ответ должен быть кратким (1-2 предложения), описывающим стиль общения и ключевые черты. Отвечай на русском языке.`;

    if (currentPersonality) {
      prompt = `У меня есть описание характера ИИ-агента по недвижимости: "${currentPersonality}". 
      Его специализация: "${specialization}". 
      Пожалуйста, улучши или дополни это описание, сделав его более профессиональным и точным. 
      Ответ должен быть кратким (1-2 предложения). Отвечай на русском языке.`;
    }

    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.8,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error (Suggest/Refine Personality):", error);
    return null;
  }
};
