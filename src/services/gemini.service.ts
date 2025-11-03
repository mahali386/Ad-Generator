import { Injectable, signal } from '@angular/core';
import { GoogleGenAI, Type } from '@google/genai';
import { AdCreative } from '../models';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // IMPORTANT: The API key is sourced from environment variables.
    // Do not hardcode or expose it in the client-side code.
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error('API_KEY environment variable not set.');
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateAdContent(productDescription: string, productUrl: string): Promise<AdCreative> {
    const prompt = `
      Based on the following product description and URL, generate compelling ad creative content.
      The output must be a JSON object.
      The creative content should include:
      1.  A short, catchy headline (max 10 words).
      2.  A descriptive body text (max 30 words).
      3.  A clear call to action (e.g., 'Shop Now', 'Learn More').
      4.  A simple, visually descriptive prompt for an image generation model, focusing on the product in an appealing setting without any text.

      Product Description: "${productDescription}"
      URL: "${productUrl}"
    `;

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            body: { type: Type.STRING },
            cta: { type: Type.STRING },
            imagePrompt: { type: Type.STRING },
          },
          required: ['headline', 'body', 'cta', 'imagePrompt'],
        },
      },
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as AdCreative;
  }

  async generateAdImage(prompt: string, aspectRatio: string): Promise<string> {
    const response = await this.ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: aspectRatio as "1:1" | "3:4" | "4:3" | "9:16" | "16:9",
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes = response.generatedImages[0].image.imageBytes;
      return `data:image/jpeg;base64,${base64ImageBytes}`;
    } else {
      throw new Error('Image generation failed or returned no images.');
    }
  }
}
