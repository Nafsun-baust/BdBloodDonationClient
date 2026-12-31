import rawLocations from "./bdLocations.json";

const EXTRA_METRO_AREAS: Record<string, string[]> = {
  Dhaka: ["Dhanmondi", "Gulshan", "Mirpur", "Mohammadpur", "Motijheel", "Shahbagh", "Uttara"],
  Chattogram: ["Agrabad", "Kotwali", "Panchlaish", "Pahartali"],
  Rajshahi: ["Boalia", "Motihar", "Rajpara"],
  Khulna: ["Daulatpur", "Khulna Sadar", "Sonadanga"],
};

const locationMap: Record<string, string[]> = {};

for (const [district, upazilas] of Object.entries(rawLocations as Record<string, string[]>)) {
  const merged = new Set<string>(upazilas);
  const extras = EXTRA_METRO_AREAS[district] || [];
  for (const area of extras) {
    merged.add(area);
  }
  locationMap[district] = Array.from(merged).sort((a, b) => a.localeCompare(b));
}

export const BD_DISTRICTS: string[] = Object.keys(locationMap).sort((a, b) =>
  a.localeCompare(b)
);

export function getUpazilasByDistrict(district: string): string[] {
  if (!district) return [];
  return locationMap[district] || [];
}

export default locationMap;
