
"use client";

import { Music } from "@/config/data";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  Music2,
  Play,
  ListMusic,
  Trash2,
} from "lucide-react";

type MusicItem = (typeof Music)[number];

const STORAGE_KEY = "musivo-favorites";

export default function FavoritesPage() {
  const dispatch = useDispatch();

  const [favorites, setFavorites] = useState<MusicItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load favorites
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setFavorites(parsed as MusicItem[]);
        }
      }
    } catch (error) {
      console.error("Could not load MUSIVO favorites:", error);
    } finally {
      setLoaded(true);
    }
  }, []);

  // Save favorites
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(favorites)
      );
    } catch (error) {
      console.error("Could not save MUSIVO favorites:", error);
    }
  }, [favorites, loaded]);

  // Play single track
  const playTrack = (track: MusicItem) => {
    dispatch({
      type: "listadd",
      value: favorites,
    });

    dispatch({
      type: "add",
      value: track,
    });
  };

  // Play all tracks
  const playAll = () => {
    if (!favorites.length) return;

    dispatch({
      type: "listadd",
      value: favorites,
    });

    dispatch({
      type: "add",
      value: favorites[0],
    });
  };

  // Remove favorite
  const removeFavorite = (id: MusicItem["_id"]) => {
    setFavorites((current) =>
      current.filter((track) => track._id !== id)
    );
  };

  // Clear favorites
  const clearFavorites = () => {
    setFavorites([]);
  };

  return (
    <main className="min-h-screen bg-[#101010] text-white px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">

        {/* Back */}
        <Link
          href="/library"
          className="mb-8 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to MUSIVO
        </Link>

        {/* Header */}
        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <div className="mb-3 flex items-center gap-2 text-[#E60A54]">
              <Heart size={19} fill="currentColor" />

              <span className="text-xs font-semibold uppercase tracking-[0.25em]">
                Your library
              </span>
            </div>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Liked Songs
            </h1>

            <p className="mt-2 text-sm text-white/45">
              {loaded
                ? `${favorites.length} saved songs`
                : "Loading your songs..."}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3">

            <button
              onClick={clearFavorites}
              disabled={!favorites.length || !loaded}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-3 text-sm text-white/65 transition hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Trash2 size={16} />
              Clear all
            </button>

            <button
              onClick={playAll}
              disabled={!favorites.length || !loaded}
              className="inline-flex items-center gap-2 rounded-full bg-[#E60A54] px-6 py-3 text-sm font-semibold transition hover:bg-[#c90849] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Play size={17} fill="currentColor" />
              Play all
            </button>

          </div>
        </header>

        {/* Content */}
        {!loaded ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center text-white/45">
            Loading favorites...
          </div>
        ) : favorites.length === 0 ? (

          /* Empty State */
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-white/[0.025] px-6 text-center">

            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#E60A54]/10 text-[#E60A54]">
              <Heart size={34} />
            </div>

            <h2 className="text-xl font-semibold">
              Your liked songs will appear here
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-white/45">
              Open the full-screen player and tap "Add to Favorites" to save a song to this collection.
            </p>

            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E60A54] px-5 py-3 text-sm font-semibold transition hover:bg-[#c90849]"
            >
              <Music2 size={17} />
              Explore music
            </Link>

          </div>

        ) : (

          /* Favorites List */
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">

            {/* Table Header */}
            <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-4 border-b border-white/10 px-5 py-3 text-xs uppercase tracking-wider text-white/35 sm:grid">
              <span>Track</span>
              <span>Album</span>
              <span className="pr-2">Action</span>
            </div>

            <div className="divide-y divide-white/[0.07]">

              {favorites.map((track, index) => (

                <div
                  key={track._id}
                  className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 transition hover:bg-white/[0.045] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:gap-4 sm:px-5"
                >

                  {/* Track Info */}
                  <div className="flex min-w-0 items-center gap-3 sm:col-start-1">

                    <span className="hidden w-5 text-center text-xs text-white/30 sm:inline-block">
                      {index + 1}
                    </span>

                    <button
                      onClick={() => playTrack(track)}
                      className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white/10"
                      aria-label={`Play ${track.name}`}
                    >
                      <img
                        src={track.image}
                        alt={track.name}
                        className="h-full w-full object-cover"
                      />

                      <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
                        <Play size={19} fill="currentColor" />
                      </span>
                    </button>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {track.name}
                      </p>

                      <p className="mt-1 truncate text-xs text-white/45">
                        {track.singer}
                      </p>
                    </div>

                  </div>

                  {/* Album */}
                  <p className="hidden truncate text-sm text-white/45 sm:block">
                    {track.album || "—"}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-1 sm:gap-2">

                    <button
                      onClick={() => playTrack(track)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-white/55 transition hover:bg-white/10 hover:text-white"
                      aria-label={`Play ${track.name}`}
                    >
                      <Play size={17} fill="currentColor" />
                    </button>

                    <button
                      onClick={() => removeFavorite(track._id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-[#E60A54] transition hover:bg-[#E60A54]/10"
                      aria-label={`Remove ${track.name} from favorites`}
                    >
                      <Heart size={18} fill="currentColor" />
                    </button>

                  </div>

                </div>

              ))}

            </div>

          </section>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center gap-2 text-xs text-white/30">
          <ListMusic size={15} />
          <span>Your favorites are saved in this browser.</span>
        </div>

      </div>
    </main>
  );
}
