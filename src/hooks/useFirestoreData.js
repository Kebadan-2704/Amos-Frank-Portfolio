import {
  youtubeVideos as staticVideos,
  spotifyTracks as staticSpotify,
  featuredVideoId as staticFeaturedId,
  artistInfo as staticArtistInfo,
} from '../data/tracks';

/**
 * Provides portfolio data from src/data/tracks.js as the single source of truth
 * so local updates (new tracks, ordering, featured video) are never overwritten
 * by stale remote Firestore records after hydration.
 */
export const useFirestoreData = () => ({
  youtubeVideos: staticVideos,
  spotifyTracks: staticSpotify,
  featuredVideoId: staticFeaturedId,
  artistInfo: staticArtistInfo,
  testimonials: null,
  latestNews: null,
  settings: null,
  loading: false,
});
