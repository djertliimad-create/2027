#!/bin/bash
# sound.sh IN OUT RATE EL_RATE ID... : puts src/build/voice/<ID>.wav in the video IN/NN-slug.mp4 -> OUT/NN-slug.mp4; the pictures are copied, not made again
# RATE for the free voice, EL_RATE for the lessons recorded with ElevenLabs (src/takes), for example: sound.sh ../videos build/new 128k 160k 1 2 3
cd "$(dirname "$0")"; IN=$1 OUT=$2 A=$3 E=$4; shift 4; mkdir -p "$OUT"
for i in "$@"; do f=$(ls "$IN"/$(printf %02d "$i")-*.mp4) && o=$OUT/$(basename "$f") || continue
r=$A; [ -s takes/$i.mp3 ] && r=$E
ffmpeg -y -loglevel error -i "$f" -i build/voice/$i.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -ac 1 -b:a "$r" -map_metadata 0 -movflags +faststart "${o%.mp4}.tmp.mp4" && mv "${o%.mp4}.tmp.mp4" "$o" || echo "failed $i"
done
