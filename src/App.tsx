// Location: src/App.tsx
// Replace everything in the file with this:

import { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { open } from "@tauri-apps/plugin-dialog";

import "./App.css";

function App() {
  const [url, setUrl] = useState("");
  const [outputPath, setOutputPath] = useState("");
  const [logs, setLogs] = useState<string[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the logs to the bottom whenever a new log arrives
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Listen for logs coming from the Rust backend
  useEffect(() => {
    const unlisten = listen<string>("download-event", (event) => {
      setLogs((prevLogs) => [...prevLogs, event.payload]);
      
      // If we see it finished, re-enable the download button
      if (event.payload.includes("Process finished")) {
        setIsDownloading(false);
      }
    });

    return () => {
      unlisten.then((f) => f());
    };
  }, []);

  const handleSelectFolder = async () => {
    try {
      setLogs((prev) => [...prev, "Opening folder browser..."]);
      
      // Open native file explorer to pick a folder
      const selectedPath = await open({
        directory: true,
        multiple: false,
        title: "Select Download Folder",
      });

      if (selectedPath) {
        setOutputPath(selectedPath as string);
        setLogs((prev) => [...prev, `Folder selected: ${selectedPath}`]);
      } else {
        setLogs((prev) => [...prev, "Folder selection cancelled."]);
      }
    } catch (err) {
      console.error("Failed to open dialog:", err);
      setLogs((prev) => [...prev, `Error opening folder browser: ${err}`]);
    }
  };

  const handleDownload = async () => {
    if (!url.includes("spotify.com")) {
      setLogs((prev) => [...prev, "Error: Please enter a valid Spotify URL."]);
      return;
    }
    if (!outputPath) {
      setLogs((prev) => [...prev, "Error: Please select an output folder first."]);
      return;
    }

    setIsDownloading(true);
    setLogs((prev) => [...prev, "Initializing download..."]);

    try {
      // Call the Rust command
      await invoke("download_playlist", {
        url: url,
        outputPath: outputPath,
      });
    } catch (error) {
      setLogs((prev) => [...prev, `Error from backend: ${error}`]);
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Spot<span className="text-emerald-500">DL</span> Desktop</h1>
          <p className="text-slate-400">Download your Spotify playlists directly to your hard drive.</p>
        </div>

        {/* Inputs */}
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg space-y-4">
          
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Spotify Playlist URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://open.spotify.com/playlist/..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Save Location</label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={outputPath}
                placeholder="Choose a folder..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-slate-300 outline-none cursor-not-allowed"
              />
              <button
                onClick={handleSelectFolder}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors border border-slate-700"
              >
                Browse
              </button>
            </div>
          </div>

          <button
            onClick={handleDownload}
            disabled={isDownloading || !url || !outputPath}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold rounded-lg transition-colors shadow-lg shadow-emerald-900/20"
          >
            {isDownloading ? "Downloading..." : "Start Download"}
          </button>
        </div>

        {/* Live Terminal Progress */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
          <div className="bg-slate-800/50 px-4 py-2 border-b border-slate-800 flex items-center">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Terminal Output</span>
          </div>
          <div className="h-64 overflow-y-auto p-4 bg-[#0d1117] font-mono text-sm">
            {logs.length === 0 ? (
              <p className="text-slate-600 italic">Waiting for download to start...</p>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="text-emerald-400/90 py-0.5">
                  <span className="text-slate-600 mr-2">{">"}</span>
                  {log}
                </div>
              ))
            )}
            <div ref={logsEndRef} />
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;