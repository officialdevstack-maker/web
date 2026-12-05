export type Genre = {
  id: string;
  name: string;
  slug: string;
};

export type Artist = {
  id: string;
  name: string;
  bio: string;
  imageUrl: string | null;
  verified: boolean;
};

export type Album = {
  id: string;
  title: string;
  artistId: string;
  year: number;
  coverUrl: string | null;
};

export type TrackStatus = "draft" | "published";

export type Track = {
  id: string;
  title: string;
  artistId: string;
  albumId: string | null;
  genreId: string;
  audioUrl: string;
  coverUrl: string | null;
  durationSec: number;
  releaseDate: string;
  rightsNotes: string;
  status: TrackStatus;
  plays: number;
};

/** A track with its relations attached, so cards and rows need no joins. */
export type TrackView = Track & {
  artist: Artist;
  genre: Genre;
  album: Album | null;
};
