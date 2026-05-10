import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, MarketInsight } from "../types/pokemon";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    cardInfo: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        set: { type: Type.STRING },
        number: { type: Type.STRING },
        rarity: { type: Type.STRING },
        description: { type: Type.STRING },
      },
      required: ["name", "set", "number", "rarity", "description"],
    },
    grading: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER },
        centering: { type: Type.NUMBER },
        edges: { type: Type.NUMBER },
        corners: { type: Type.NUMBER },
        surface: { type: Type.NUMBER },
        explanation: { type: Type.STRING },
        potentialGrades: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              grade: { type: Type.NUMBER },
              probability: { type: Type.NUMBER },
            },
          },
        },
      },
      required: ["score", "centering", "edges", "corners", "surface", "explanation", "potentialGrades"],
    },
    valuation: {
      type: Type.OBJECT,
      properties: {
        rawPrice: { type: Type.NUMBER },
        psa10Price: { type: Type.NUMBER },
        psa9Price: { type: Type.NUMBER },
        psa8Price: { type: Type.NUMBER },
        lastSoldEbay: { type: Type.NUMBER },
        lastSoldTCGPlayer: { type: Type.NUMBER },
        trend: { type: Type.STRING },
        prediction: {
          type: Type.OBJECT,
          properties: {
            week: { type: Type.NUMBER },
            month: { type: Type.NUMBER },
            year: { type: Type.NUMBER },
          },
        },
        ebayListings: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              price: { type: Type.NUMBER },
              date: { type: Type.STRING },
              url: { type: Type.STRING },
            },
            required: ["title", "price", "date", "url"],
          },
        },
      },
      required: ["rawPrice", "psa10Price", "psa9Price", "psa8Price", "lastSoldEbay", "lastSoldTCGPlayer", "trend", "prediction", "ebayListings"],
    },
    authenticity: {
      type: Type.OBJECT,
      properties: {
        isFake: { type: Type.BOOLEAN },
        confidence: { type: Type.NUMBER },
        reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["isFake", "confidence", "reasons"],
    },
    roiAnalysis: {
      type: Type.OBJECT,
      properties: {
        shouldGrade: { type: Type.BOOLEAN },
        gradingFee: { type: Type.NUMBER },
        estimatedProfit: { type: Type.NUMBER },
        roiPercentage: { type: Type.NUMBER },
      },
      required: ["shouldGrade", "gradingFee", "estimatedProfit", "roiPercentage"],
    },
  },
  required: ["cardInfo", "grading", "valuation", "authenticity", "roiAnalysis"],
};

export async function analyzeCard(frontImageBase64: string, backImageBase64: string): Promise<AnalysisResult> {
  const prompt = `
    Analyze these two images of a Pokémon card (front and back). 
    Perform the following tasks:
    1. Identify the card (name, set, number, rarity).
    2. Perform virtual grading (centering, edges, corners, surface) on a 10-point scale.
    3. Detect if the card is fake (check holographic patterns, font accuracy, card stock texture visual indicators).
    4. Provide market valuation based on EBAY LAST SOLD listings, TCGPlayer market data, and Vinted prices for raw and PSA 10/9/8 grades. 
       EXPLICITLY research actual historical price data to provide accurate predictions.
       EXPLICITLY include a list of the 5 most recent actual 'Sold' eBay listings with their titles, exact prices in USD, dates, and direct links.
       BE AS ACCURATE AS POSSIBLE. Use recent real-world data found via search. This is for hobbyist informational purposes.
    5. Predict price trends for 1 week, 1 month, and 1 year based on calculated CAGR (Compound Annual Growth Rate) and historical volatility.
    6. Calculate ROI for grading: current raw value vs. potential graded value (avg of probabilities) minus $25 grading fee.
    
    Return the result in strict JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      { text: prompt },
      { inlineData: { data: frontImageBase64.split(",")[1], mimeType: "image/jpeg" } },
      { inlineData: { data: backImageBase64.split(",")[1], mimeType: "image/jpeg" } },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_SCHEMA as any,
      tools: [{ googleSearch: {} }],
      toolConfig: { includeServerSideToolInvocations: true },
    },
  });

  if (!response.text) throw new Error("Failed to analyze card");
  return JSON.parse(response.text);
}

export async function searchCard(query: string): Promise<AnalysisResult> {
  const prompt = `
    Find information and market data for the Pokémon card described as: "${query}".
    Perform the following tasks:
    1. Identify the exact card (name, set, number, rarity).
    2. Provide ESTIMATED virtual grading for a "Near Mint" or "Mint" copy.
    3. Provide market valuation based on EBAY LAST SOLD listings, TCGPlayer market data, and Vinted prices for raw and PSA 10/9/8 grades. 
       EXPLICITLY research actual historical price data to provide accurate predictions.
       EXPLICITLY include a list of the 5 most recent actual 'Sold' eBay listings with their titles, exact prices in USD, dates, and direct links.
       BE AS ACCURATE AS POSSIBLE. Use recent real-world data found via search. This is for hobbyist informational purposes.
    4. Predict price trends for 1 week, 1 month, and 1 year based on calculated CAGR (Compound Annual Growth Rate) and historical volatility.
    5. Calculate ROI for grading assuming a high-grade copy.
    
    Return the result in strict JSON format using the AnalysisResult schema.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_SCHEMA as any,
      tools: [{ googleSearch: {} }],
      toolConfig: { includeServerSideToolInvocations: true },
    },
  });

  if (!response.text) throw new Error("Failed to find card info");
  return JSON.parse(response.text);
}

export async function getWeeklyInsights(): Promise<MarketInsight[]> {
  const prompt = `
    Generate 12 trending Pokémon card or sealed product investment insights for this week.
    Use real-time market data from eBay, TCGPlayer, and PriceCharting.
    Include current value, predicted value (1 year), and growth rate.
    Provide a valid, high-quality 'imageUrl' for each item. 
    STRONGLY PREFER direct image links from 'images.pokemontcg.io' for cards or high-resolution eBay/Amazon image links for sealed products. 
    Ensure the links are direct image files (ending in .png, .jpg, .jpeg).
    Focus on items that are currently increasing in value.
    Return as an array of objects.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            type: { type: Type.STRING },
            description: { type: Type.STRING },
            currentValue: { type: Type.NUMBER },
            predictedValue: { type: Type.NUMBER },
            growthRate: { type: Type.NUMBER },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            imageUrl: { type: Type.STRING },
          },
          required: ["id", "title", "type", "description", "currentValue", "predictedValue", "growthRate", "tags", "imageUrl"],
        },
      } as any,
      tools: [{ googleSearch: {} }],
      toolConfig: { includeServerSideToolInvocations: true },
    },
  });

  if (!response.text) throw new Error("Failed to get insights");
  return JSON.parse(response.text);
}

export interface ReleaseInfo {
  setName: string;
  releaseDate: string;
  description: string;
  notableCards: string[];
  imageUrl?: string;
}

export async function getFutureSets(): Promise<ReleaseInfo[]> {
  const prompt = `
    Provide a list of the next 5 upcoming Pokémon TCG set releases.
    Include the set name, confirmed or estimated release date, a brief description, and 3 notable cards or themes expected in the set.
    Include a valid 'imageUrl' which should be a direct link to the set's booster box or logo (e.g. from a public TCG news site or official source).
    Use real-world information found via search.
    Return as an array of objects.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            setName: { type: Type.STRING },
            releaseDate: { type: Type.STRING },
            notableCards: { type: Type.ARRAY, items: { type: Type.STRING } },
            description: { type: Type.STRING },
            imageUrl: { type: Type.STRING },
          },
          required: ["setName", "releaseDate", "description", "notableCards", "imageUrl"],
        },
      } as any,
      tools: [{ googleSearch: {} }],
      toolConfig: { includeServerSideToolInvocations: true },
    },
  });

  if (!response.text) throw new Error("Failed to get future sets");
  return JSON.parse(response.text);
}
