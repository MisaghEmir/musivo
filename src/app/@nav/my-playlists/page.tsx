
"use client";

import { Music } from "@/config/data";
import { useEffect, useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  ListMusic,
  Music2,
  Play,
  Plus,
  Trash2,
  X,
} from "lucide-react";

type MusicItem = (typeof Music)[number];

type UserPlaylist = {
  id: string;
  name: string;
  image: string;
  musics: MusicItem[];
};

const STORAGE_KEY = "musivo-playlists";

export default function MyPlaylistsPage() {
  const dispatch = useDispatch();

  const [playlists, setPlaylists] = useState<UserPlaylist[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [selectedPlaylistId, setSelectedPlaylistId] = useState<
    string | null
  >(null);

  const [newPlaylistName, setNewPlaylistName] = useState("");

  // Load playlists
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setPlaylists(parsed as UserPlaylist[]);
        }
      }
    } catch (error) {
      console.error("Could not load MUSIVO playlists:", error);
    } finally {
      setLoaded(true);
    }
  }, []);

  // Save playlists
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(playlists)
      );
    } catch (error) {
      console.error("Could not save MUSIVO playlists:", error);
    }
  }, [playlists, loaded]);

  // Selected playlist
  const selectedPlaylist = playlists.find(
    (playlist) => playlist.id === selectedPlaylistId
  );

  // Play playlist
  const playPlaylist = (
    playlist: UserPlaylist,
    firstTrack?: MusicItem
  ) => {
    const tracks = playlist.musics || [];

    const trackToPlay = firstTrack || tracks[0];

    if (!trackToPlay || !tracks.length) return;

    dispatch({
      type: "listadd",
      value: tracks,
    });

    dispatch({
      type: "add",
      value: trackToPlay,
    });
  };

  // Create playlist
  const createPlaylist = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = newPlaylistName.trim();

    if (!name) return;

    const playlist: UserPlaylist = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      image: "",
      musics: [],
    };

    setPlaylists((current) => [
      playlist,
      ...current,
    ]);

    setNewPlaylistName("");
    setSelectedPlaylistId(playlist.id);
  };

  // Delete playlist
  const deletePlaylist = (playlistId: string) => {
    setPlaylists((current) =>
      current.filter((item) => item.id !== playlistId)
    );

    if (selectedPlaylistId === playlistId) {
      setSelectedPlaylistId(null);
    }
  };

  // Remove track from playlist
  const removeTrack = (
    playlistId: string,
    trackId: MusicItem["_id"]
  ) => {
    setPlaylists((current) =>
      current.map((playlist) => {
        if (playlist.id !== playlistId) {
          return playlist;
        }

        const nextMusics = playlist.musics.filter(
          (track) => track._id !== trackId
        );

        return {
          ...playlist,
          musics: nextMusics,
          image: nextMusics[0]?.image || "",
        };
      })
    );
  };

  // Back to all playlists
  const goBackToPlaylists = () => {
    setSelectedPlaylistId(null);
  };

  return (
    <main className="min-h-screen  px-4 py-8 text-white sm:px-8 lg:px-12">

      <div className="mx-auto max-w-6xl">

        {selectedPlaylist ? (

          /* ==================================
             SINGLE PLAYLIST PAGE
          ================================== */

          <>

            <button
              onClick={goBackToPlaylists}
              className="mb-8 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"
            >
              <ArrowLeft size={17} />
              All playlists
            </button>

            {/* Playlist Header */}
            <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

              <div className="flex min-w-0 items-center gap-4">

                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-white/10 sm:h-28 sm:w-28">

                  {selectedPlaylist.image ||
                  selectedPlaylist.musics[0]?.image ? (

                    <img
                      src={
                        selectedPlaylist.image ||
                        selectedPlaylist.musics[0]?.image
                      }
                      alt={selectedPlaylist.name}
                      className="h-full w-full object-cover"
                    />

                  ) : (

                    <div className="flex h-full w-full items-center justify-center text-white/35">
                      <ListMusic size={36} />
                    </div>

                  )}

                </div>

                <div className="min-w-0">

                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#E60A54]">
                    Your playlist
                  </p>

                  <h1 className="truncate text-2xl font-bold sm:text-4xl">
                    {selectedPlaylist.name}
                  </h1>

                  <p className="mt-2 text-sm text-white/45">
                    {selectedPlaylist.musics.length} songs
                  </p>

                </div>

              </div>

              <button
                onClick={() => playPlaylist(selectedPlaylist)}
                disabled={!selectedPlaylist.musics.length}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E60A54] px-6 py-3 text-sm font-semibold transition hover:bg-[#c90849] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Play size={17} fill="currentColor" />
                Play playlist
              </button>

            </header>

            {/* Empty playlist */}
            {selectedPlaylist.musics.length === 0 ? (

              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-white/[0.025] px-6 text-center">

                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#E60A54]/10 text-[#E60A54]">
                  <Music2 size={34} />
                </div>

                <h2 className="text-xl font-semibold">
                  This playlist is empty
                </h2>

                <p className="mt-2 max-w-md text-sm leading-6 text-white/45">
                  Play a song, open the full-screen player, choose
                  "Add to Playlist", and select this playlist.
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

              /* Playlist Tracks */
              <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">

                <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-4 border-b border-white/10 px-5 py-3 text-xs uppercase tracking-wider text-white/35 sm:grid">
                  <span>Track</span>
                  <span>Album</span>
                  <span className="pr-2">Action</span>
                </div>

                <div className="divide-y divide-white/[0.07]">

                  {selectedPlaylist.musics.map((track, index) => (

                    <div
                      key={track._id}
                      className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 transition hover:bg-white/[0.045] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:gap-4 sm:px-5"
                    >

                      {/* Track Info */}
                      <div className="flex min-w-0 items-center gap-3">

                        <span className="hidden w-5 text-center text-xs text-white/30 sm:inline-block">
                          {index + 1}
                        </span>

                        <button
                          onClick={() =>
                            playPlaylist(selectedPlaylist, track)
                          }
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
                          onClick={() =>
                            playPlaylist(selectedPlaylist, track)
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full text-white/55 transition hover:bg-white/10 hover:text-white"
                          aria-label={`Play ${track.name}`}
                        >
                          <Play size={17} fill="currentColor" />
                        </button>

                        <button
                          onClick={() =>
                            removeTrack(
                              selectedPlaylist.id,
                              track._id
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full text-white/40 transition hover:bg-red-500/10 hover:text-red-400"
                          aria-label={`Remove ${track.name} from playlist`}
                        >
                          <X size={18} />
                        </button>

                      </div>

                    </div>

                  ))}

                </div>

              </section>

            )}

          </>

        ) : (

          /* ==================================
             ALL PLAYLISTS PAGE
          ================================== */

          <>

            <Link
              href="/library"
              className="mb-8 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"
            >
              <ArrowLeft size={17} />
              Back to MUSIVO
            </Link>

            {/* Header */}
            <header className="mb-8">

              <div className="mb-3 flex items-center gap-2 text-[#E60A54]">

                <ListMusic size={19} />

                <span className="text-xs font-semibold uppercase tracking-[0.25em]">
                  Your library
                </span>

              </div>

              <h1 className="text-3xl font-bold sm:text-4xl">
                My Playlists
              </h1>

              <p className="mt-2 text-sm text-white/45">
                Create collections and keep your favorite music together.
              </p>

            </header>

            {/* Create Playlist */}
            <form
              onSubmit={createPlaylist}
              className="mb-8 flex max-w-xl gap-2 rounded-2xl border border-white/10 bg-white/[0.035] p-2"
            >

              <input
                value={newPlaylistName}
                onChange={(event) =>
                  setNewPlaylistName(event.target.value)
                }
                placeholder="Give your new playlist a name..."
                maxLength={50}
                className="min-w-0 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-white/30"
              />

              <button
                type="submit"
                disabled={!newPlaylistName.trim() || !loaded}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E60A54] px-4 py-3 text-sm font-semibold transition hover:bg-[#c90849] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={17} />
                Create
              </button>

            </form>

            {/* Loading */}
            {!loaded ? (

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center text-white/45">
                Loading playlists...
              </div>

            ) : playlists.length === 0 ? (

              /* Empty State */
              <div className="flex min-h-[330px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-white/[0.025] px-6 text-center">

                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#E60A54]/10 text-[#E60A54]">
                  <ListMusic size={34} />
                </div>

                <h2 className="text-xl font-semibold">
                  No playlists yet
                </h2>

                <p className="mt-2 max-w-md text-sm leading-6 text-white/45">
                  Create your first playlist here, or add a song to a new playlist from the full-screen player.
                </p>

              </div>

            ) : (

              /* Playlist Cards */
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {playlists.map((playlist) => {

                  const cover =
                    playlist.image ||
                    playlist.musics?.[0]?.image;

                  return (

                    <article
                      key={playlist.id}
                      className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-3 transition hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.055]"
                    >

                      {/* Cover */}
                      <button
                        onClick={() =>
                          setSelectedPlaylistId(playlist.id)
                        }
                        className="block w-full text-left"
                      >

                        <div className="relative mb-4 aspect-square overflow-hidden rounded-xl bg-white/10">

                          {cover ? (

                            <img
                              src={cover}
                              alt={playlist.name}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />

                          ) : (

                            <div className="flex h-full w-full items-center justify-center text-white/30">
                              <ListMusic size={54} />
                            </div>

                          )}

                          <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#E60A54] text-white opacity-0 shadow-xl transition group-hover:opacity-100">
                            <ArrowRight size={20} />
                          </span>

                        </div>

                        <h2 className="truncate font-semibold">
                          {playlist.name}
                        </h2>

                        <p className="mt-1 text-xs text-white/40">
                          {playlist.musics?.length || 0} songs
                        </p>

                      </button>

                      {/* Card Actions */}
                      <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">

                        <button
                          onClick={() =>
                            setSelectedPlaylistId(playlist.id)
                          }
                          className="text-xs text-white/50 transition hover:text-white"
                        >
                          View playlist
                        </button>

                        <div className="flex items-center gap-1">

                          <button
                            onClick={() => playPlaylist(playlist)}
                            disabled={!playlist.musics?.length}
                            className="flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
                            aria-label={`Play ${playlist.name}`}
                          >
                            <Play size={17} fill="currentColor" />
                          </button>

                          <button
                            onClick={() =>
                              deletePlaylist(playlist.id)
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-full text-white/35 transition hover:bg-red-500/10 hover:text-red-400"
                            aria-label={`Delete ${playlist.name}`}
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>

                      </div>

                    </article>

                  );
                })}

              </section>

            )}

          </>

        )}

        {/* Footer */}
        <div className="mt-8 flex items-center gap-2 text-xs text-white/30">
          <Check size={15} />
          <span>Your playlists are saved in this browser.</span>
        </div>

      </div>
    </main>
  );
}
