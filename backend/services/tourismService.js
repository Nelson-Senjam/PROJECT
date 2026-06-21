
import fs from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "backend", "data");

function load(file){
 try{
   return JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
 }catch{
   return null;
 }
}

function formatPlaceInfo(place){
  if(!place || !place.name) return null;

  const title = place.name;
  const description = place.description ? place.description.trim() : "";
  const lines = [`${title}: ${description}`];

  if(place.location) lines.push(`Location: ${place.location}`);
  if(place.altitude) lines.push(`Altitude: ${place.altitude}`);
  if(Array.isArray(place.distances) && place.distances.length){
    lines.push("\nDistances:");
    place.distances.forEach(item=>lines.push(`- ${item}`));
  }
  if(place.best_time) lines.push(`\nBest Time to Visit: ${place.best_time}`);
  if(Array.isArray(place.activities) && place.activities.length){
    lines.push("\nActivities:");
    place.activities.forEach(item=>lines.push(`- ${item}`));
  }
  if(place.budget) lines.push(`\nBudget: ${place.budget}`);
  if(place.hotel_range) lines.push(`Hotel Range: ${place.hotel_range}`);

  return lines.join("\n");
}

function loadPlaceFiles(){
  const files = fs.readdirSync(dataDir).filter(file => file.endsWith('.json'));
  return files
    .map(file => load(file))
    .filter(item => item && Array.isArray(item.keywords) && item.keywords.length && item.name);
}

export function getPlaceInfo(query){
  const normalized = query.toLowerCase();
  const placeFiles = loadPlaceFiles();

  for(const place of placeFiles){
    for(const keyword of place.keywords){
      const escaped = keyword.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');
      if(regex.test(normalized)){
        return {
          reply: formatPlaceInfo(place),
          keyword: place.name.toLowerCase()
        };
      }
    }
  }

  return null;
}

export function searchTourismData(query){
 const q=query.toLowerCase();
 const search=a=>a.filter(x=>JSON.stringify(x).toLowerCase().includes(q));

 return {
   attractions: search(load("attractions.json") || []),
   hotels: search(load("hotels.json") || []),
   restaurants: search(load("restaurants.json") || []),
   faq: search(load("faq.json") || [])
 };
}
