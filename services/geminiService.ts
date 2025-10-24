import { GoogleGenAI } from "@google/genai";
import { TripData, Stop, RoutePoint } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const stopSchemaDescription = `
[
  {
    "name": "string",
    "description": "string",
    "location": { "lat": number, "lng": number }
  }
]
`;

const routeSchemaDescription = `
{
  "route": [
    { "lat": number, "lng": number }
  ]
}
`;

const parseJsonResponse = (responseText: string): any => {
    let jsonText = responseText.trim();
    const jsonMatch = jsonText.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch && jsonMatch[1]) {
      jsonText = jsonMatch[1];
    } else {
      // Fallback for cases where the model might not use a code block
      const firstChar = jsonText.startsWith('[') ? '[' : '{';
      const lastChar = jsonText.startsWith('[') ? ']' : '}';

      const startIndex = jsonText.indexOf(firstChar);
      const endIndex = jsonText.lastIndexOf(lastChar);
      
      if (startIndex !== -1 && endIndex !== -1) {
        jsonText = jsonText.substring(startIndex, endIndex + 1);
      } else {
        throw new Error("Could not find a valid JSON object or array in the AI's response.");
      }
    }
    return JSON.parse(jsonText);
};


export const generateTrip = async (
  start: string, 
  destination: string, 
  numStops: number,
  onProgress: (message: string) => void
): Promise<TripData> => {

  // --- Step 1: Generate Stops ---
  onProgress("Finding interesting stops for your route...");
  const stopsPrompt = `
    Act as an expert trip planner using Google Maps data to ensure accuracy. Your task is to identify interesting points of interest for a scenic driving route.
    
    Start Location: "${start}"
    Destination: "${destination}"
    Number of Stops to Find: ${numStops}

    Instructions:
    1.  Use your Google Maps tool to find up-to-date and accurate information about locations.
    2.  Identify exactly ${numStops} highly-rated, interesting, and genuinely accessible points of interest (like landmarks, viewpoints, unique cafes, small museums, natural wonders, etc.) that would make for a great scenic drive between the start and destination.
    3.  The stops should be in a logical geographic order for a trip from start to destination.
    4.  Return your response as a single JSON array inside a markdown code block. The JSON array must strictly adhere to the following structure and contain exactly ${numStops} items:
    ${stopSchemaDescription}
  `;

  const latLngRegex = /^(-?\d{1,2}(\.\d+)?),\s*(-?\d{1,3}(\.\d+)?)$/;
  const match = start.match(latLngRegex);
  let toolConfig: any = undefined;

  if (match) {
    toolConfig = {
      retrievalConfig: { latLng: { latitude: parseFloat(match[1]), longitude: parseFloat(match[3]) } },
    };
  }
  
  let stops: Stop[];
  try {
    const stopsResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: stopsPrompt,
      config: { tools: [{ googleMaps: {} }], ...(toolConfig && { toolConfig }) },
    });
    
    stops = parseJsonResponse(stopsResponse.text);

    if (!Array.isArray(stops)) {
       throw new Error("Stops data is not a valid array.");
    }
    if (stops.length !== numStops) {
        console.warn(`AI returned ${stops.length} stops, but ${numStops} were requested.`);
    }

  } catch (error) {
    console.error("Error generating stops:", error);
    if (error instanceof SyntaxError) {
       throw new Error("Failed to parse the stops data from the AI. The response was not valid JSON.");
    }
    throw new Error("Failed to generate stops for the trip. The AI may be having trouble finding points of interest for the given locations.");
  }

  // --- Step 2: Generate Route Polyline ---
  onProgress("Creating your scenic route...");
  const waypoints = [
    `Start: ${start}`,
    ...stops.map((stop, i) => `Stop ${i + 1}: ${stop.name} at coordinates (${stop.location.lat}, ${stop.location.lng})`),
    `Destination: ${destination}`
  ].join('\n');
  
  const routePrompt = `
    Act as a mapping expert. Your task is to generate a detailed driving route polyline that connects a given sequence of waypoints.

    Waypoints in order:
    ${waypoints}

    Instructions:
    1.  Generate a detailed and logical driving route (polyline) that connects all the waypoints in the specified order.
    2.  The route should be suitable for a standard car.
    3.  Return your response as a single JSON object. The JSON object must strictly adhere to the following structure:
    ${routeSchemaDescription}
  `;

  let route: RoutePoint[];
  try {
    const routeResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: routePrompt,
      config: { responseMimeType: "application/json" },
    });

    const routeData = JSON.parse(routeResponse.text);
    route = routeData.route;

    if (!Array.isArray(route) || route.length < 2) {
      throw new Error("AI returned an invalid route with less than 2 points.");
    }

  } catch (error) {
    console.error("Error generating route polyline:", error);
     if (error instanceof SyntaxError) {
       throw new Error("Failed to parse the route data from the AI. The response was not valid JSON.");
    }
    throw new Error("Failed to generate the route polyline for the selected stops.");
  }

  // --- Step 3: Combine and Return ---
  return { stops, route };
};