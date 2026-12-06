# GOJO AI Video Studio (Free-first)

This folder is an initial, real-processing scaffold for vertical Shorts/Reels.

## Current scope
- Real Pixabay stock-video search/download (requires a Pixabay API key).
- Real local voice generation through Piper CLI (requires separate Hindi and English voice model files).
- Real MP4 rendering through FFmpeg in 9:16 format.
- No fake clips, placeholder audio, simulated progress, or automatic publishing.
- AI text-to-video through Wan 2.2 is **not configured** in this scaffold. It requires a compatible GPU runner; do not mark it connected until a real generation request succeeds.

## Requirements
- Python 3.11+
- FFmpeg installed and available on PATH
- Piper CLI installed and available on PATH
- A Hindi Piper model and an English Piper model, with their matching .onnx.json files
- Pixabay API key

## Environment
Set these variables in the backend environment (never commit secrets):
- PIXABAY_API_KEY
- PIPER_BIN (default: piper)
- PIPER_HI_MODEL (path to Hindi .onnx model)
- PIPER_EN_MODEL (path to English .onnx model)
- OUTPUT_DIR (default: ./generated)

Review each voice model's own license before using or publishing its audio.

## Run
```bash
python -m pip install -r requirements.txt
python video_studio.py --language hi --query "Indian street food" --script "आज हम भारतीय स्ट्रीट फूड के बारे में जानेंगे।" --output ./generated/short.mp4
```

For English use `--language en`. The script must match the selected language; this scaffold does not silently translate text.

## Important limitations
- Pixabay's API requires a key, has request limits and caching requirements, and asks applications to credit Pixabay when displaying search results. Follow its current Content License and API rules.
- This first version uses one real stock clip per render. It does not claim to create AI-generated footage.
- Wan 2.2 is a separate GPU-backed provider and remains `NOT_CONFIGURED` until a compatible endpoint is implemented, configured, and tested.
- Uploading/publishing to YouTube or Instagram is deliberately outside this renderer. The existing human approval gate must remain in front of publishing.
