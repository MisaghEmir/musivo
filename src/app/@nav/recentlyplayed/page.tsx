"use client";

import MusicRow from "@/components/music/MusicRow";
import { Music } from "@/config/data";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";

type MusicItem = (typeof Music)[number];

export default function RecentlyPlayedPage() {
  const dispatch = useDispatch();
  const [history, setHistory] = useState<MusicItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Load history
  useEffect(() => {
    try {
      const saved = localStorage.getItem("musivo-recently-played");

      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (error) {
      console.error("History loading error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Play music
  const playMusic = (item: MusicItem) => {
    dispatch({
      type: "listadd",
      value: history,
    });

    dispatch({
      type: "add",
      value: item,
    });
  };

  // Clear history
  const clearHistory = () => {
    localStorage.removeItem("musivo-recently-played");
    setHistory([]);
  };

  if (loading) {
    return <div className="mt-10">Loading...</div>;
  }

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="relative mt-10 overflow-hidden rounded-2xl">
        <div className="absolute inset-0 bg-linear-to-r from-[#E60A54]/30 via-neutral-800 to-black blur-2xl" />

        <div className="relative flex flex-col sm:flex-row items-center sm:items-end gap-6 p-6 sm:p-10">
          <div className="w-44 h-44 shrink-0 rounded-xl bg-[#252525] flex items-center justify-center shadow-2xl">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="90"
              height="90"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#E60A54]"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>

          <div className="text-center sm:text-left">
            <small className="text-white/60">MUSIVO COLLECTION</small>

            <h1 className="text-3xl sm:text-5xl font-bold mt-3">
              Recently Played
            </h1>

            <p className="text-white/50 mt-3">
              {history.length} recently played songs
            </p>
          </div>
        </div>
      </div>

      {/* History */}
      <div className="mt-10">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold">Listening History</h2>

          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-sm text-white/50 hover:text-[#E60A54] transition cursor-pointer"
            >
              Clear history
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="py-20 text-center text-white/40">
            <p className="text-lg">No recently played songs</p>
            <p className="text-sm mt-2">
              Your listening history will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="grid grid-cols-12 items-center text-white/40 text-sm border-b border-white/10 pb-3 mb-5">
              <div className="col-span-2 sm:col-span-1">#</div>

              <div className="col-span-6 sm:col-span-6">
                Song
              </div>

              

              <div className="col-span-2 sm:col-span-9 text-right md:pr-16">
                Artist
              </div>
              <div className="col-span-2 hidden md:block sm:col-span-3 text-right pr-4">
                Artist
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {history.map((item, index) => (
                <div
                  key={item._id}
                  onClick={() => playMusic(item)}
                  className="cursor-pointer group"
                >
                  <div className="grid grid-cols-12 items-center">
                    <div className="col-span-2 sm:col-span-1 text-white/40 group-hover:text-[#E60A54]">
                      {index + 1}
                    </div>

                    <div className="col-span-6 sm:col-span-8 min-w-0">
                      <MusicRow music={item} />
                    </div>

                 

                    <div className="col-span-4 sm:col-span-3 text-right pr-4 truncate text-sm text-white/50">
                      {item.singer}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}