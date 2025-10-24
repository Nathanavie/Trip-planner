export interface RoutePoint {
  lat: number;
  lng: number;
}

export interface Stop {
  name: string;
  description: string;
  location: RoutePoint;
}

export interface TripData {
  route: RoutePoint[];
  stops: Stop[];
}

export interface LocationSuggestion {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

export interface LocationState {
  text: string;
  coords: { lat: number; lng: number } | null;
}