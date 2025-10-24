import { TripData } from '../types';

const escapeXml = (unsafe: string): string => {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
};

export const exportToGPX = (tripData: TripData, startName: string, destName: string): string => {
  const waypoints = tripData.stops.map(stop => `
    <wpt lat="${stop.location.lat}" lon="${stop.location.lng}">
      <name>${escapeXml(stop.name)}</name>
      <desc>${escapeXml(stop.description)}</desc>
    </wpt>`).join('');
  
  const trackpoints = tripData.route.map(p => `
    <trkpt lat="${p.lat}" lon="${p.lng}"></trkpt>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="AI Scenic Route Planner" xmlns="http://www.topografix.com/GPX/1/1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>AI Scenic Route from ${escapeXml(startName)} to ${escapeXml(destName)}</name>
  </metadata>
  ${waypoints}
  <trk>
    <name>Scenic Route</name>
    <trkseg>${trackpoints}
    </trkseg>
  </trk>
</gpx>`;
};

export const exportToKML = (tripData: TripData, startName: string, destName: string): string => {
  const placemarks = tripData.stops.map(stop => `
    <Placemark>
      <name>${escapeXml(stop.name)}</name>
      <description>${escapeXml(stop.description)}</description>
      <Point>
        <coordinates>${stop.location.lng},${stop.location.lat},0</coordinates>
      </Point>
    </Placemark>`).join('');

  const routeCoordinates = tripData.route.map(p => `${p.lng},${p.lat},0`).join(' ');

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>AI Scenic Route from ${escapeXml(startName)} to ${escapeXml(destName)}</name>
    ${placemarks}
    <Placemark>
      <name>Scenic Driving Route</name>
      <styleUrl>#line-style</styleUrl>
      <LineString>
        <tessellate>1</tessellate>
        <coordinates>${routeCoordinates}</coordinates>
      </LineString>
    </Placemark>
    <Style id="line-style">
      <LineStyle>
        <color>ffe5464f</color>
        <width>5</width>
      </LineStyle>
    </Style>
  </Document>
</kml>`;
};
