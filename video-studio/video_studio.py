#!/usr/bin/env python3
"""Real Pixabay + Piper + FFmpeg Shorts renderer. No mock media or fake success."""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import requests


PIXABAY_VIDEO_API = "https://pixabay.com/api/videos/"


class SetupError(RuntimeError):
    pass


def require_env(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        raise SetupError(f"{name} is not configured")
    return value


def find_clip(query: str, api_key: str) -> str:
    response = requests.get(
        PIXABAY_VIDEO_API,
        params={"key": api_key, "q": query, "safesearch": "true", "per_page": 10},
        timeout=30,
    )
    response.raise_for_status()
    payload = response.json()
    hits = payload.get("hits") or []
    if not hits:
        raise SetupError(f"No real Pixabay video results for query: {query}")

    for hit in hits:
        variants = hit.get("videos") or {}
        for variant_name in ("large", "medium", "small", "tiny"):
            variant = variants.get(variant_name) or {}
            url = variant.get("url")
            if url:
                return url
    raise SetupError("Pixabay returned results but no downloadable video URL")


def download_file(url: str, destination: Path) -> None:
    with requests.get(url, stream=True, timeout=(15, 120)) as response:
        response.raise_for_status()
        with destination.open("wb") as output:
            for chunk in response.iter_content(chunk_size=1024 * 1024):
                if chunk:
                    output.write(chunk)
    if not destination.exists() or destination.stat().st_size == 0:
        raise SetupError("Downloaded video is empty")


def make_voice(script: str, language: str, output_audio: Path) -> None:
    piper = os.getenv("PIPER_BIN", "piper")
    model_var = "PIPER_HI_MODEL" if language == "hi" else "PIPER_EN_MODEL"
    model = require_env(model_var)
    if not shutil.which(piper):
        raise SetupError(f"Piper executable not found: {piper}")
    if not Path(model).is_file():
        raise SetupError(f"Voice model file does not exist: {model}")

    command = [piper, "--model", model, "--output_file", str(output_audio)]
    result = subprocess.run(
        command,
        input=script,
        text=True,
        capture_output=True,
        check=False,
        timeout=300,
    )
    if result.returncode != 0:
        raise SetupError(f"Piper failed: {(result.stderr or result.stdout)[-2000:]}")
    if not output_audio.exists() or output_audio.stat().st_size == 0:
        raise SetupError("Piper did not create an audio file")


def render_short(video: Path, audio: Path, output: Path) -> None:
    ffmpeg = os.getenv("FFMPEG_BIN", "ffmpeg")
    if not shutil.which(ffmpeg):
        raise SetupError(f"FFmpeg executable not found: {ffmpeg}")

    # 9:16 vertical canvas; crop to fill while preserving the source clip's aspect ratio.
    command = [
        ffmpeg, "-y", "-i", str(video), "-i", str(audio),
        "-map", "0:v:0", "-map", "1:a:0",
        "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
        "-c:a", "aac", "-b:a", "160k", "-shortest",
        "-movflags", "+faststart", str(output),
    ]
    result = subprocess.run(command, capture_output=True, text=True, check=False, timeout=900)
    if result.returncode != 0:
        raise SetupError(f"FFmpeg render failed: {(result.stderr or result.stdout)[-3000:]}")
    if not output.exists() or output.stat().st_size == 0:
        raise SetupError("FFmpeg did not create the final MP4")


def main() -> int:
    parser = argparse.ArgumentParser(description="Render a real vertical Short from Pixabay footage and Piper speech.")
    parser.add_argument("--language", choices=("hi", "en"), required=True)
    parser.add_argument("--query", required=True, help="Pixabay footage search query")
    parser.add_argument("--script", required=True, help="Narration in the selected language")
    parser.add_argument("--output", required=True, help="Destination MP4 path")
    args = parser.parse_args()

    try:
        api_key = require_env("PIXABAY_API_KEY")
        output = Path(args.output).expanduser().resolve()
        output.parent.mkdir(parents=True, exist_ok=True)

        with tempfile.TemporaryDirectory(prefix="gojo-video-") as temp_dir:
            temp = Path(temp_dir)
            clip = temp / "source.mp4"
            audio = temp / "narration.wav"
            clip_url = find_clip(args.query, api_key)
            download_file(clip_url, clip)
            make_voice(args.script, args.language, audio)
            render_short(clip, audio, output)

        print(f"SUCCESS: rendered real MP4 at {output}")
        print("SOURCE: Pixabay stock footage + local Piper voice + FFmpeg")
        print("AI_TEXT_TO_VIDEO: NOT_CONFIGURED (no Wan GPU provider was called)")
        return 0
    except (SetupError, requests.RequestException, subprocess.TimeoutExpired) as exc:
        print(f"FAILED: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
