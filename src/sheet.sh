#!/bin/sh
# contact sheet of the preview stills: sheet.sh out.jpg 01 02 ...
cd "$(dirname "$0")/build/shots"; o=$1; shift; l=""; for i in "$@"; do l="$l $(ls $i-*.jpg)"; done
montage $l -resize 640x -tile 5x -geometry +5+5 -background '#333' -quality 88 "$o"
