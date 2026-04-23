# Compression Algorithms Used in This Project

This document explains **how image and audio compression actually works** in this app, which tools are used, and what happens step-by-step.

---

## 1) Image Compression (Sharp)

### Library used
- `sharp` (Node.js image processing library)
- Under the hood, Sharp uses high-performance native image codecs (through `libvips` and format encoders).

### What this app does for images
When you upload an image, the backend does:
1. Reads the uploaded image file.
2. Auto-rotates using metadata (`.rotate()`), so orientation is correct.
3. Optionally resizes image width (if user provided width).
4. Re-encodes image to JPEG (`.jpeg({ quality, mozjpeg: true })`).
5. Saves compressed output.

### Algorithm/Technique involved
The app compresses by **lossy JPEG encoding** (for output images):

- **DCT (Discrete Cosine Transform):**
  - Image is split into small 8x8 blocks.
  - Each block is converted from pixel space to frequency space.
  - High-frequency details (tiny texture/noise) are less noticeable to humans.

- **Quantization (main compression step):**
  - Frequency values are divided by quantization tables and rounded.
  - More rounding = smaller file = more quality loss.
  - `quality` setting controls how aggressive this is.

- **Entropy coding (Huffman coding):**
  - Repeated patterns are encoded efficiently.
  - Reduces final file size further.

### What quality levels mean in this app
- `low` -> quality `40` (higher compression, smaller size, more visible loss)
- `medium` -> quality `65` (balanced)
- `high` -> quality `85` (less compression, better visual quality)

### Why resizing helps
If width is reduced, the total pixel count drops. Fewer pixels means:
- less data to encode
- faster processing
- much smaller final file

---

## 2) Audio Compression (FFmpeg / fluent-ffmpeg)

### Libraries used
- `fluent-ffmpeg` (Node wrapper)
- `ffmpeg-static` (bundled FFmpeg binary)

### What this app does for audio
When you upload an audio file, backend does:
1. Loads source audio file.
2. Applies selected target bitrate (`64k`, `128k`, or `320k`).
3. Converts to selected format (`mp3` or `wav`).
4. Encodes and saves compressed output.

### Algorithm/Technique involved

#### If output format is MP3 (most common in this app):
Compression is mainly **lossy perceptual audio coding**.

- **Psychoacoustic model:**
  - Encoder estimates what sounds are less audible to human ears.
  - Removes or reduces those components.

- **Frequency-domain processing:**
  - Audio is transformed into frequency bands.
  - Bit allocation is optimized by perceptual importance.

- **Quantization + entropy coding:**
  - Important data keeps more precision.
  - Less important data uses fewer bits.

Result: much smaller file with acceptable sound quality.

#### If output format is WAV:
- WAV is usually uncompressed PCM.
- Converting MP3/WAV to WAV may increase size.
- In this app, WAV conversion is provided for format compatibility, not strongest compression.

### Bitrate effect in this app
- `64kbps` -> smallest size, noticeable quality loss
- `128kbps` -> common balance
- `320kbps` -> best quality, larger file

---

## 3) Compression Ratio (How stats are calculated)

Backend computes:

- `originalSizeBytes` = uploaded file size
- `compressedSizeBytes` = output file size
- `compressionRatio` = `((original - compressed) / original) * 100`

Interpretation:
- Positive ratio (e.g. 45%) = file became smaller by 45%
- Negative ratio = output became larger (can happen in some conversions)

---

## 4) End-to-End Flow in This App

1. Frontend sends file + settings to `POST /upload`.
2. Backend detects type:
   - image -> Sharp pipeline
   - audio -> FFmpeg pipeline
3. Backend compresses and stores temporary output.
4. Backend returns:
   - file type
   - output filename
   - preview URL
   - download URL
   - size stats + compression ratio
5. Frontend shows before/after and provides download button.
6. On download (`GET /download/:filename`), file is served and then cleaned up.

---

## 5) Practical Notes

- Image pipeline always outputs JPEG currently, so compression is predictable.
- Audio pipeline is lossy when output is MP3.
- Compression is a trade-off:
  - lower quality/bitrate -> smaller file
  - higher quality/bitrate -> better quality
- Unsupported file types are blocked with a proper API error.

---

## 6) In Simple Words

- **Image compression here:** "remove less visible image detail + optionally reduce dimensions."
- **Audio compression here:** "remove less audible sound detail + limit bitrate."
- Both methods reduce size by storing only the most important perceptual information.
