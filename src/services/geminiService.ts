import { GoogleGenAI } from "@google/genai";

export interface RestorationResult {
  imageUrl: string;
  text?: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  prompt: string;
  beforeImage: string;
  afterImage: string;
  category: 'restoration' | 'colorization' | 'enhancement';
}

export interface HistoryItem {
  id: string;
  originalUrl: string;
  restoredUrl: string;
  promptName: string;
  timestamp: number;
  format: string;
}

export interface ApiConfig {
  id: string;
  provider: string;
  name: string;
  apiKey: string;
  isActive: boolean;
}

export async function restorePhoto(base64Image: string, prompt: string = "Restore this old photo, fix scratches, improve clarity and color while maintaining authenticity.", customApiKey?: string): Promise<RestorationResult> {
  // Use custom API key if provided, otherwise fallback to platform injected API_KEY or GEMINI_API_KEY
  const apiKey = customApiKey || process.env.API_KEY || process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error("No API key found. Please select an API key using the 'Select API Key' button.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      // Using 2.5-flash-image as it's more likely to be available/free
      // Users can still configure Pro in settings if they have access
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: "image/png",
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      },
    });

    let imageUrl = "";
    let text = "";

    if (!response.candidates?.[0]?.content?.parts) {
      throw new Error("The model did not return a valid response. Try a different image or prompt.");
    }

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      } else if (part.text) {
        text = part.text;
      }
    }

    if (!imageUrl) {
      throw new Error("No image was generated. The model might have filtered the content or failed to process the request.");
    }

    return { imageUrl, text };
  } catch (error: any) {
    if (error.message?.includes('403') || error.message?.includes('PERMISSION_DENIED')) {
      throw new Error("Permission Denied (403). Please ensure your API Key is from a Google Cloud project with billing enabled and the Gemini API is active.");
    }
    throw error;
  }
}
