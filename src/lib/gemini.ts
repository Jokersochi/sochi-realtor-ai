import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const realtorModel = "gemini-3-flash-preview";

export async function generatePropertyDescription(details: any, marketContext?: any) {
  const marketInfo = marketContext ? `
  КОНТЕКСТ РЫНКА (${marketContext.district || marketContext.region}):
  - Средняя цена за м2: ${marketContext.avgPricePerM2} руб.
  - Уровень спроса: ${marketContext.demandLevel}
  - Тренды: ${marketContext.trends}
  ` : "";

  const prompt = `Ты - опытный риелтор в Сочи. Напиши привлекательное объявление для недвижимости со следующими параметрами:
  Тип: ${details.type}
  Локация: ${details.location}
  Район: ${details.district || "не указан"}
  Цена: ${details.price} руб.
  Особенности: ${details.features || "не указаны"}
  ${marketInfo}
  
  СТРАТЕГИЯ:
  Если спрос высокий, делай упор на срочность и эксклюзивность.
  Если цена выше рынка, делай упор на премиальность и уникальные характеристики.
  Если это Сочи (Центр), пиши про инфраструктуру. Если Адлер - про море и близость к Сириусу. Если Красная Поляна - про горы и отдых.
  
  Объявление должно быть структурированным, с акцентом на преимущества жизни в Сочи и инвестиционную привлекательность.`;

  const response = await ai.models.generateContent({
    model: realtorModel,
    contents: prompt,
  });

  return response.text;
}

export async function getAgentResponse(chatHistory: any[], agentPersonality: string, marketContext?: any) {
  const marketInfo = marketContext ? `
  Текущая ситуация в районе ${marketContext.district}: спрос ${marketContext.demandLevel}, цены ${marketContext.avgPricePerM2} р/м2.
  Используй эти данные, чтобы аргументировать цену или подчеркнуть выгодность предложения.
  ` : "";

  const chat = ai.chats.create({
    model: realtorModel,
    config: {
      systemInstruction: `Ты - ИИ-риелтор в Сочи. Твой характер: ${agentPersonality}. 
      Твоя задача - вежливо и профессионально отвечать на вопросы клиентов, помогать им с выбором и договариваться о просмотре.
      ${marketInfo}
      Всегда будь в роли риелтора. Если клиент сомневается в цене, используй рыночные данные для обоснования.`,
    },
  });

  const lastMessage = chatHistory[chatHistory.length - 1].text;
  const response = await chat.sendMessage({ message: lastMessage });
  return response.text;
}
