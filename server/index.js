import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import profiles from "./data/profiles.json" with { type: "json" };

const app = express();
const PORT = process.env.PORT || 4000;
const dir = path.dirname(fileURLToPath(import.meta.url));
const dataFile = process.env.DATA_FILE || path.join(dir, "data", "state.json");
const userId = "demo-user";

app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || true }));
app.use(express.json());

const incomingLikes = profiles.filter((profile) => profile.likedYou).map((profile) => profile.id);
function loadState() {
  try {
    const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    return { swipes: Array.isArray(data.swipes) ? data.swipes : [] };
  } catch { return { swipes: [] }; }
}
let state = loadState();
function saveState() {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  const temp = dataFile + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(state, null, 2));
  fs.renameSync(temp, dataFile);
}
function safeProfile(profile) {
  const { likedYou, ...visible } = profile;
  return visible;
}

app.get("/health", (_req, res) => res.json({ ok: true }));
app.get("/feed", (_req, res) => {
  const swiped = new Set(state.swipes.filter((item) => item.userId === userId).map((item) => item.profileId));
  res.json(profiles.filter((profile) => !swiped.has(profile.id)).map(safeProfile));
});
app.post("/swipe", (req, res) => {
  const { profileId, direction } = req.body || {};
  if (typeof profileId !== "string" || !["like", "pass"].includes(direction)) {
    return res.status(400).json({ error: "profileId and direction (like|pass) are required" });
  }
  const profile = profiles.find((item) => item.id === profileId);
  if (!profile) return res.status(404).json({ error: "Profile not found" });
  if (state.swipes.some((item) => item.userId === userId && item.profileId === profileId)) {
    return res.status(409).json({ error: "Profile has already been swiped on" });
  }
  state.swipes.push({ userId, profileId, direction, createdAt: new Date().toISOString() });
  const matched = direction === "like" && incomingLikes.includes(profileId);
  saveState();
  res.json({ success: true, matched, match: matched ? safeProfile(profile) : null });
});
app.get("/matches", (_req, res) => {
  const liked = new Set(state.swipes.filter((item) => item.userId === userId && item.direction === "like").map((item) => item.profileId));
  res.json(profiles.filter((profile) => liked.has(profile.id) && incomingLikes.includes(profile.id)).map(safeProfile));
});
app.listen(PORT, () => console.log(`Coy Discover API listening on ${PORT}`));
