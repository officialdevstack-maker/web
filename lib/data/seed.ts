import type { Album, Artist, Genre, Track } from "../types";

export const genres: Genre[] = [
  { id: "g1", name: "Afrobeats", slug: "afrobeats" },
  { id: "g2", name: "Highlife", slug: "highlife" },
  { id: "g3", name: "R&B", slug: "rnb" },
  { id: "g4", name: "Gospel", slug: "gospel" },
  { id: "g5", name: "Pop", slug: "pop" },
];

export const artists: Artist[] = [
  {
    id: "a1",
    name: "Ayo Benson",
    bio: "Lagos-born Afrobeats singer and producer.",
    imageUrl: null,
    verified: true,
  },
  {
    id: "a2",
    name: "Kemi Adeyemi",
    bio: "R&B vocalist with a late-night sound.",
    imageUrl: null,
    verified: true,
  },
  {
    id: "a3",
    name: "Chidi Okafor",
    bio: "Highlife guitarist keeping the classic sound alive.",
    imageUrl: null,
    verified: false,
  },
  {
    id: "a4",
    name: "Zainab Musa",
    bio: "Gospel singer and choir director from Kaduna.",
    imageUrl: null,
    verified: true,
  },
  {
    id: "a5",
    name: "Tobi Lawal",
    bio: "Pop songwriter blending Afrobeats and synths.",
    imageUrl: null,
    verified: false,
  },
  {
    id: "a6",
    name: "Efe Daramola",
    bio: "Afrobeats newcomer from Warri.",
    imageUrl: null,
    verified: false,
  },
];

export const albums: Album[] = [
  {
    id: "al1",
    title: "Lagos Lights",
    artistId: "a1",
    year: 2026,
    coverUrl: null,
  },
  {
    id: "al2",
    title: "Slow Hours",
    artistId: "a2",
    year: 2026,
    coverUrl: null,
  },
];

// id, title, artistId, genreId, durationSec, plays, albumId
type Row = [string, string, string, string, number, number, string?];

const rows: Row[] = [
  // Afrobeats
  ["t1", "Lagos Lights", "a1", "g1", 201, 1204, "al1"],
  ["t2", "Third Mainland", "a1", "g1", 178, 980, "al1"],
  ["t3", "Danfo Dreams", "a6", "g1", 195, 870],
  ["t4", "Island Time", "a6", "g1", 188, 640],
  // Highlife
  ["t5", "Palm Wine Sunday", "a3", "g2", 232, 720],
  ["t6", "Egwu Ndi Mma", "a3", "g2", 214, 510],
  ["t7", "Old Road Home", "a3", "g2", 247, 430],
  ["t8", "Guitar Man", "a3", "g2", 205, 390],
  // R&B
  ["t9", "Slow Hours", "a2", "g3", 218, 1090, "al2"],
  ["t10", "Midnight Text", "a2", "g3", 192, 930, "al2"],
  ["t11", "Stay Till Morning", "a2", "g3", 226, 760, "al2"],
  ["t12", "Soft Landing", "a2", "g3", 201, 580, "al2"],
  // Gospel
  ["t13", "Grace Abounds", "a4", "g4", 264, 850],
  ["t14", "Morning Praise", "a4", "g4", 241, 700],
  ["t15", "Hold On", "a4", "g4", 228, 610],
  ["t16", "Great Is He", "a4", "g4", 255, 480],
  // Pop
  ["t17", "Neon Harmattan", "a5", "g5", 183, 890],
  ["t18", "Say It Louder", "a5", "g5", 176, 770],
  ["t19", "Paper Planes", "a5", "g5", 199, 540],
  ["t20", "Last Bus", "a5", "g5", 190, 460],
];

export const tracks: Track[] = rows.map(
  ([id, title, artistId, genreId, durationSec, plays, albumId], i) => ({
    id,
    title,
    artistId,
    albumId: albumId ?? null,
    genreId,
    audioUrl: `/audio/sample-${(i % 3) + 1}.mp3`,
    coverUrl: null,
    durationSec,
    releaseDate: "2026-11-15",
    rightsNotes: "",
    status: id === "t20" ? "draft" : "published",
    plays,
  }),
);
