
import { GoogleGenAI, Type } from "@google/genai";
import { AdData, AnalysisResponse } from "../types";

const MODEL_NAME = 'gemini-3-flash-preview';

export const analyzeAdImage = async (base64Image: string): Promise<AnalysisResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    تحلیل تصویر برای آگهی فروش:
    1. این تصویر را بررسی کن و اطلاعات لازم (category, condition, brand, model, price, city, description) را استخراج کن.
    2. اگر موردی را نمی‌توانی با اطمینان تشخیص دهی، مقدار آن را null بگذار.
    3. لیستی از سوالات مورد نیاز برای تکمیل موارد null تهیه کن. سوالات باید بسیار کوتاه و دوستانه باشند.
    4. اولویت با مهم‌ترین اطلاعات است.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          data: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING, nullable: true },
              condition: { type: Type.STRING, enum: ["new", "used", "refurbished"], nullable: true },
              brand: { type: Type.STRING, nullable: true },
              model: { type: Type.STRING, nullable: true },
              price: { type: Type.STRING, nullable: true },
              city: { type: Type.STRING, nullable: true },
              description: { type: Type.STRING, nullable: true },
            },
            required: ["category", "condition", "brand", "model", "price", "city", "description"]
          },
          missing_fields: { type: Type.ARRAY, items: { type: Type.STRING } },
          questions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["data", "missing_fields", "questions"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const refineAdData = async (currentData: AdData, lastQuestion: string, userAnswer: string): Promise<AnalysisResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    اطلاعات فعلی آگهی: ${JSON.stringify(currentData)}
    سوال پرسیده شده: "${lastQuestion}"
    پاسخ کاربر: "${userAnswer}"
    
    وظیفه:
    1. بر اساس پاسخ جدید کاربر، فیلدهای null در اطلاعات آگهی را پر یا اصلاح کن.
    2. اگر هنوز فیلد ناقصی وجود دارد، سوالات باقی‌مانده را تولید کن.
    3. اگر تمام اطلاعات تکمیل شده است، لیست questions را خالی برگردان.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: [{ text: prompt }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          data: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING, nullable: true },
              condition: { type: Type.STRING, enum: ["new", "used", "refurbished"], nullable: true },
              brand: { type: Type.STRING, nullable: true },
              model: { type: Type.STRING, nullable: true },
              price: { type: Type.STRING, nullable: true },
              city: { type: Type.STRING, nullable: true },
              description: { type: Type.STRING, nullable: true },
            },
            required: ["category", "condition", "brand", "model", "price", "city", "description"]
          },
          missing_fields: { type: Type.ARRAY, items: { type: Type.STRING } },
          questions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["data", "missing_fields", "questions"]
      }
    }
  });

  return JSON.parse(response.text);
};
