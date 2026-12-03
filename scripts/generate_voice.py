#!/usr/bin/env python3
"""
Free neural voiceover + word-level subtitle timestamp generator using Microsoft Edge TTS.
Generates:
  - voiceover.mp3
  - timestamps.json (grouped into Zelva-style 2-4 word rhythmic subtitle chunks)
"""
import argparse
import asyncio
import json
import edge_tts


async def generate(text: str, voice: str, rate: str, out_audio: str, out_json: str, max_words: int = 3):
    communicate = edge_tts.Communicate(text, voice=voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(out_audio, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 1e7
                dur = chunk["duration"] / 1e7
                words.append({
                    "word": chunk["text"],
                    "start": round(start, 3),
                    "end": round(start + dur, 3),
                })

    # Group words into crisp 2-4 word Zelva chunks, breaking on natural pauses (>0.22s)
    chunks = []
    buf = []
    for i, w in enumerate(words):
        buf.append(w)
        next_gap = (words[i + 1]["start"] - w["end"]) if i + 1 < len(words) else 99.0
        ends_sentence = w["word"][-1:] in ".!?,:;" or next_gap > 0.22
        if len(buf) >= max_words or ends_sentence:
            next_start = words[i + 1]["start"] if i + 1 < len(words) else w["end"] + 0.35
            chunk_end = min(round(buf[-1]["end"] + 0.16, 3), round(next_start - 0.03, 3))
            chunks.append({
                "start": buf[0]["start"],
                "end": max(buf[-1]["end"], chunk_end),
                "text": " ".join(x["word"] for x in buf),
            })
            buf = []
    if buf:
        chunks.append({
            "start": buf[0]["start"],
            "end": round(buf[-1]["end"] + 0.25, 3),
            "text": " ".join(x["word"] for x in buf),
        })

    payload = {
        "voice": voice,
        "text": text,
        "duration": chunks[-1]["end"] if chunks else 0.0,
        "words": words,
        "subtitles": chunks,
    }
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"Voiceover saved: {out_audio} ({payload['duration']:.2f}s, {len(chunks)} subtitle chunks)")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--text", required=True)
    p.add_argument("--voice", default="es-MX-JorgeNeural", help="e.g. es-MX-JorgeNeural, es-ES-AlvaroNeural, en-US-AndrewNeural")
    p.add_argument("--rate", default="+6%", help="Speech speed adjustment")
    p.add_argument("--out-audio", default="output/voiceover.mp3")
    p.add_argument("--out-json", default="output/timestamps.json")
    args = p.parse_args()
    asyncio.run(generate(args.text, args.voice, args.rate, args.out_audio, args.out_json))
