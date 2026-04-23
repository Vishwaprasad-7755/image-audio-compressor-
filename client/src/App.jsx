import { useMemo, useState } from "react";
import axios from "axios";
import { useDropzone } from "react-dropzone";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://image-audio-compressor.onrender.com";

function App() {
  const [files, setFiles] = useState([]);
  const [results, setResults] = useState([]);
  const [imageQuality, setImageQuality] = useState("medium");
  const [audioBitrate, setAudioBitrate] = useState("128kbps");
  const [outputFormat, setOutputFormat] = useState("mp3");
  const [resizeWidth, setResizeWidth] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");

  const onDrop = (acceptedFiles) => {
    const mappedFiles = acceptedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setFiles(mappedFiles);
    setResults([]);
    setError("");
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    accept: {
      "image/*": [],
      "audio/*": [],
    },
  });

  const canUpload = useMemo(() => files.length > 0 && !isUploading, [files.length, isUploading]);

  const handleUpload = async () => {
    setIsUploading(true);
    setUploadProgress(0);
    setResults([]);
    setError("");

    try {
      const uploadedResults = [];

      for (let i = 0; i < files.length; i += 1) {
        const current = files[i];
        const formData = new FormData();
        formData.append("file", current.file);
        formData.append("imageQuality", imageQuality);
        formData.append("audioBitrate", audioBitrate);
        formData.append("outputFormat", outputFormat);
        formData.append("resizeWidth", resizeWidth);

        const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (progressEvent) => {
            if (!progressEvent.total) return;
            const fileProgress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            const globalProgress = Math.round(((i + fileProgress / 100) / files.length) * 100);
            setUploadProgress(globalProgress);
          },
        });

        uploadedResults.push({
          ...response.data,
          sourcePreview: current.preview,
        });
        setResults([...uploadedResults]);
      }
    } catch (uploadError) {
      setError(uploadError?.response?.data?.error || "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-lg md:p-8">
        <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">Image & Audio Compression App</h1>
        <p className="mt-2 text-sm text-slate-600">
          Upload one or more image/audio files, compress them, and download optimized versions.
        </p>

        <div
          {...getRootProps()}
          className={`mt-6 cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${
            isDragActive ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-slate-50"
          }`}
        >
          <input {...getInputProps()} />
          <p className="text-slate-700">
            {isDragActive
              ? "Drop the files here..."
              : "Drag and drop files here, or click to choose files (image/audio)."}
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Image quality
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 p-2"
              value={imageQuality}
              onChange={(e) => setImageQuality(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700">
            Audio bitrate
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 p-2"
              value={audioBitrate}
              onChange={(e) => setAudioBitrate(e.target.value)}
            >
              <option value="64kbps">64 kbps</option>
              <option value="128kbps">128 kbps</option>
              <option value="320kbps">320 kbps</option>
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700">
            Audio output format
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 p-2"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
            >
              <option value="mp3">MP3</option>
              <option value="wav">WAV</option>
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700">
            Resize width (optional for images)
            <input
              type="number"
              min="1"
              placeholder="e.g. 1280"
              className="mt-1 w-full rounded-lg border border-slate-300 p-2"
              value={resizeWidth}
              onChange={(e) => setResizeWidth(e.target.value)}
            />
          </label>
        </div>

        <button
          type="button"
          className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
          disabled={!canUpload}
          onClick={handleUpload}
        >
          {isUploading ? "Compressing..." : `Compress ${files.length || ""} file(s)`}
        </button>

        {isUploading && (
          <div className="mt-4">
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
              <div className="h-full bg-indigo-500 transition-all" style={{ width: `${uploadProgress}%` }} />
            </div>
            <p className="mt-2 text-sm text-slate-600">{uploadProgress}% uploaded</p>
            <div className="mt-2 h-5 w-5 animate-spin rounded-full border-2 border-slate-400 border-t-indigo-600" />
          </div>
        )}

        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {results.length > 0 && (
          <section className="mt-8 space-y-4">
            {results.map((item) => (
              <article key={item.outputFilename} className="rounded-xl border border-slate-200 p-4">
                <h2 className="font-semibold text-slate-900">{item.originalName}</h2>
                <p className="mt-1 text-sm text-slate-600">Type: {item.type}</p>

                <div className="mt-3 grid gap-2 text-sm text-slate-700 md:grid-cols-3">
                  <p>Original: {item.stats.originalSizeMB} MB</p>
                  <p>Compressed: {item.stats.compressedSizeMB} MB</p>
                  <p>Saved: {item.stats.compressionRatio}</p>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="mb-2 text-sm font-medium text-slate-700">Original preview</p>
                    {item.type === "image" ? (
                      <img src={item.sourcePreview} alt="Original preview" className="max-h-44 rounded-lg" />
                    ) : (
                      <audio controls src={item.sourcePreview} className="w-full" />
                    )}
                  </div>
                  <div>
                    <p className="mb-2 text-sm font-medium text-slate-700">Compressed preview</p>
                    {item.type === "image" ? (
                      <img
                        src={`${API_BASE_URL}${item.previewUrl}`}
                        alt="Compressed preview"
                        className="max-h-44 rounded-lg"
                      />
                    ) : (
                      <audio controls src={`${API_BASE_URL}${item.previewUrl}`} className="w-full" />
                    )}
                  </div>
                </div>

                <a
                  className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  href={`${API_BASE_URL}${item.downloadUrl}`}
                >
                  Download compressed file
                </a>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

export default App;
