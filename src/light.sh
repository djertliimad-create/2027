#!/bin/bash
# light.sh ID... -> build/light/NN-slug.mp4 : 1280x720, 60 frames per second, 32 kbit/s sound, about 3 MB, for the web page and for phones
cd "$(dirname "$0")" && mkdir -p build/light
for i in "$@"; do f=$(ls ../videos/$(printf %02d "$i")-*.mp4) && o=build/light/$(basename "$f") || continue
[ -s "$o" ] && [ "$o" -nt "$f" ] && continue
nice -n 15 ffmpeg -y -loglevel error -i "$f" -vf scale=1280:-2:flags=lanczos -c:v libx264 -preset "${PRESET:-medium}" -tune animation -crf "${CRF:-30}" -g 300 -pix_fmt yuv420p -threads "${THREADS:-1}" -c:a aac -ac 1 -b:a "${AUDIO:-32k}" -map_metadata 0 -movflags +faststart "${o%.mp4}.tmp.mp4" && mv "${o%.mp4}.tmp.mp4" "$o" && echo "$i $(($(stat -c %s "$o") / 1024)) KB"
done
