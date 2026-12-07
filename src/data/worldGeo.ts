// Simplified schematic world landmasses GeoJSON for crisp, offline-resilient Leaflet geospatial rendering.
export const WORLD_CONTINENTS_GEOJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'North America' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-168, 66], [-152, 70], [-134, 69], [-110, 68], [-94, 62], [-80, 62],
          [-64, 58], [-55, 52], [-60, 46], [-70, 42], [-76, 35], [-81, 25],
          [-84, 30], [-97, 26], [-96, 19], [-87, 21], [-83, 10], [-78, 8],
          [-85, 11], [-94, 15], [-105, 20], [-111, 24], [-117, 32], [-124, 41],
          [-126, 49], [-136, 58], [-150, 60], [-164, 59], [-168, 66],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Greenland' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-52, 60], [-42, 61], [-30, 69], [-19, 77], [-34, 82], [-56, 80], [-60, 72], [-52, 60],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'South America' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-78, 9], [-71, 11], [-61, 10], [-51, 2], [-35, -6], [-39, -15],
          [-43, -23], [-52, -33], [-63, -41], [-67, -54], [-74, -52], [-73, -38],
          [-71, -18], [-81, -5], [-79, 2], [-78, 9],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Europe' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58],
          [5, 61], [15, 69], [29, 71], [41, 66], [56, 67], [58, 52], [44, 46],
          [34, 45], [28, 41], [23, 37], [16, 38], [13, 45], [7, 43], [3, 42],
          [-5, 36], [-9, 37],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'United Kingdom' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-6, 50], [1, 51], [1, 55], [-2, 58], [-6, 57], [-5, 53], [-6, 50],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Africa' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-17, 15], [-13, 28], [-6, 35], [10, 37], [12, 33], [25, 32], [33, 31],
          [43, 12], [51, 11], [41, -2], [40, -15], [33, -26], [28, -33], [18, -34],
          [14, -22], [12, -6], [9, 4], [-4, 5], [-14, 10], [-17, 15],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Madagascar' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [44, -25], [47, -25], [50, -13], [47, -15], [44, -20], [44, -25],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Asia' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [28, 41], [36, 42], [44, 46], [58, 52], [62, 68], [88, 72], [118, 73],
          [148, 71], [174, 66], [162, 55], [142, 54], [135, 44], [129, 35],
          [122, 37], [121, 31], [116, 23], [108, 16], [104, 10], [101, 2],
          [98, 16], [89, 22], [80, 10], [72, 20], [66, 25], [56, 26], [59, 22],
          [44, 13], [35, 29], [36, 36], [27, 37], [28, 41],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Japan' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [130, 31], [136, 34], [141, 36], [144, 43], [140, 42], [136, 37], [131, 34], [130, 31],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Indonesia' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [96, 5], [105, -6], [118, -8], [128, -4], [126, 1], [115, 2], [104, 0], [96, 5],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Australia' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [114, -22], [122, -17], [131, -12], [142, -11], [149, -20], [153, -28],
          [148, -38], [138, -35], [129, -32], [115, -34], [113, -26], [114, -22],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'New Zealand' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [167, -46], [174, -41], [178, -37], [174, -35], [172, -41], [167, -46],
        ]],
      },
    },
  ],
};
