export interface City {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface GeoCandidate {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}
