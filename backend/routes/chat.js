
import express from "express";
import { searchTourismData, getPlaceInfo } from "../services/tourismService.js";
import { askAI } from "../services/aiService.js";

const router = express.Router();

function getCannedReply(message){
  const normalized = message.trim().toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  const greetingWords = ["hi", "hii", "hello", "hey"];
  const thanksPhrases = ["thank you", "thanks", "thanku", "thx"];

  const words = normalized.split(/\s+/).filter(Boolean);
  const hasGreeting = words.some(word => greetingWords.includes(word));
  const hasThanks = thanksPhrases.some(phrase => normalized.includes(phrase));

  if(hasGreeting && !hasThanks){
    return "Hello! I’m TourGuide AI. Ask me about destinations like Auli, Nainital Lake, Mussoorie, or Rishikesh.";
  }
  if(hasThanks){
    return "You’re welcome! Ask me about any destination like Auli, Nainital Lake, Mussoorie, or Rishikesh.";
  }
  return null;
}

router.post("/", async (req,res)=>{
 try{
  const {message=""}=req.body;
  if(!message.trim()) return res.status(400).json({error:"Message required"});
  if(message.length>500) return res.status(400).json({error:"Max 500 characters"});

  const canned = getCannedReply(message);
  if(canned){
    return res.json({reply: canned, sources:0, keyword:"canned-response"});
  }

  const place = getPlaceInfo(message);
  if(place){
    return res.json({reply: place.reply, sources:1, keyword: place.keyword});
  }

  const results = searchTourismData(message);
  const reply = await askAI(message, JSON.stringify(results,null,2));

  res.json({reply,sources:Object.keys(results).length});
 }catch(err){
  console.error(err);
  res.status(500).json({error:"Failed to process request"});
 }
});

export default router;
