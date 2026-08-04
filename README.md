# AI Scenic Route Planner

A trip planning app that uses Google Gemini to find interesting and scenic stops along a journey. Enter your start and end points, choose how many stops you want, and it generates a custom route with points of interest plotted on an interactive Leaflet map. Includes autocomplete for locations and a share option for the finished route.

Built with Google AI Studio.

## Stack

- React 19 with TypeScript, Vite
- Google Gemini via @google/genai for stop suggestions and routing
- Leaflet and react-leaflet for the map

## Running locally

Prerequisites: Node.js and a Gemini API key.

```bash
npm install
```

Set `GEMINI_API_KEY` in `.env.local`, then:

```bash
npm run dev
```
