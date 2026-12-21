import type { ImageMetadata } from "astro";
import ipadNowPlaying from "../assets/shots/ipad-now-playing.webp";
import ipadSections from "../assets/shots/ipad-sections.webp";
import iphoneAlbum from "../assets/shots/iphone-album.webp";
import iphoneAlbums from "../assets/shots/iphone-albums.webp";
import iphoneArtists from "../assets/shots/iphone-artists.webp";
import iphoneDevices from "../assets/shots/iphone-devices.webp";
import iphoneNowPlaying from "../assets/shots/iphone-now-playing.webp";
import iphonePlaylists from "../assets/shots/iphone-playlists.webp";
import iphonePodcasts from "../assets/shots/iphone-podcasts.webp";
import iphoneQueue from "../assets/shots/iphone-queue.webp";
import macAlbums from "../assets/shots/mac-albums.webp";
import macArtists from "../assets/shots/mac-artists.webp";
import macDragging from "../assets/shots/mac-dragging.webp";
import macNowPlaying from "../assets/shots/mac-now-playing.webp";
import macPlaylist from "../assets/shots/mac-playlist.webp";
import tvAlbums from "../assets/shots/tv-albums.webp";
import tvArtist from "../assets/shots/tv-artist.webp";
import tvNowPlaying from "../assets/shots/tv-now-playing.webp";
import watchNowPlaying from "../assets/shots/watch-now-playing.webp";

/**
 * The screenshots the site shows: the app's own uncaptioned captures (the App Store set's raw captures, in the app's
 * repository under store/out/raw), each with a description of what it shows.
 */
export interface ShotData {
  src: ImageMetadata;
  alt: string;
}

export const shots = {
  macAlbums: {
    src: macAlbums,
    alt: "Loom on the Mac, in its light room: the albums view, with the library’s artists listed down the left, a grid of album covers in the middle, and Ceremonials by Florence + the Machine selected, its songs listed on the right.",
  },
  macNowPlaying: {
    src: macNowPlaying,
    alt: "Now Playing on the Mac: a dimmed photo of Yvette Young fills the window, with her album’s cover and the song “A Map, A String, A Light” in large type at the lower left, and the queue on the right, the playing song in pink.",
  },
  macDragging: {
    src: macDragging,
    alt: "Three albums selected in the Mac’s albums grid and dragged onto a playlist at the foot of the window, which reads “Add 3 albums to High School”; the selected albums’ songs are listed on the right.",
  },
  macArtists: {
    src: macArtists,
    alt: "The artists view on the Mac: each artist a wide tile with their photo and a few album covers, three to a row, and Chris Thile selected, his releases and play options in the column beside the grid.",
  },
  macPlaylist: {
    src: macPlaylist,
    alt: "An albums playlist on the Mac, High School: its eight albums in a grid, beside a collage of their covers, the playlist’s name, and options to play, shuffle songs or shuffle albums.",
  },
  iphoneAlbums: {
    src: iphoneAlbums,
    alt: "Loom on iPhone, on black: the albums section, “albums” in large lowercase type with the next sections’ names running off the edge, and album covers two to a row.",
  },
  iphoneNowPlaying: {
    src: iphoneNowPlaying,
    alt: "Now Playing on iPhone: the album’s artwork over a dimmed photo of the artist, the song’s title, artist and album beneath it, and the playback controls.",
  },
  iphoneArtists: {
    src: iphoneArtists,
    alt: "The artists section on iPhone: each artist a wide tile with their photo, genre, number of releases and a few of their album covers.",
  },
  iphoneAlbum: {
    src: iphoneAlbum,
    alt: "An album’s page on iPhone: the cover of Ceremonials by Florence + the Machine, its title and details, play, shuffle, play next and play last, and its songs listed below, some liked.",
  },
  iphonePlaylists: {
    src: iphonePlaylists,
    alt: "The playlists section on iPhone: a tile for making a new playlist beside playlists of artists, albums and songs, each shown as a collage of their covers.",
  },
  iphoneQueue: {
    src: iphoneQueue,
    alt: "The queue on iPhone, beneath the playback controls: the playing EP’s songs, the current one in pink and a disliked one dimmed, then the next album’s songs, with likes marked beside them.",
  },
  iphonePodcasts: {
    src: iphonePodcasts,
    alt: "The podcasts section on iPhone: tiles for the latest and ongoing episodes, then each followed show’s artwork with how many episodes are unplayed.",
  },
  iphoneDevices: {
    src: iphoneDevices,
    alt: "Another iPhone’s card, open over the albums section: it’s playing “Garden Song” by Phoebe Bridgers, with a button to move it to this iPhone.",
  },
  ipadSections: {
    src: ipadSections,
    alt: "Loom on iPad, held sideways: the artists, albums, playlists and podcasts sections standing side by side, each a column of tiles, on black.",
  },
  ipadNowPlaying: {
    src: ipadNowPlaying,
    alt: "Now Playing on iPad: the album’s artwork and the song’s title at the lower left over a dimmed photo of the artist, and the queue on the right.",
  },
  watchNowPlaying: {
    src: watchNowPlaying,
    alt: "Loom on Apple Watch: the playing song’s title and artist, a pink progress line, and buttons to go back, pause and skip.",
  },
  tvAlbums: {
    src: tvAlbums,
    alt: "Loom on Apple TV, in the light room: the albums section with Our Endless Numbered Days by Iron & Wine focused, its songs listed in a pane beside the grid, and the playing song at the bottom.",
  },
  tvNowPlaying: {
    src: tvNowPlaying,
    alt: "Now Playing on Apple TV: a dimmed photo of the artist behind the album’s artwork, the song’s title in large type, a pink progress line, and the queue at the right.",
  },
  tvArtist: {
    src: tvArtist,
    alt: "An artist’s page on Apple TV: a photo of Chris Thile above the name, buttons to play, shuffle, play next, play last and like, and options for duplicate songs and collaborations, with the artist’s albums in a grid beside them.",
  },
} as const satisfies Record<string, ShotData>;
