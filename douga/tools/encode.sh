#!/bin/bash
# encode.sh framesdir wav out.mp4 crf preset
ffmpeg -hide_banner -v error -stats -y -framerate 30 -i "$1/f%05d.jpg" -i "$2" -map 0:v -map 1:a \
 -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" \
 -c:v libx264 -profile:v high -level 4.2 -preset "${5:-slow}" -crf "$4" -maxrate 12M -bufsize 24M -g 60 -bf 3 \
 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -ar 48000 \
 -metadata title="三十路会 佐賀・福岡 2027.3.20-22 予告" -metadata comment="Music: Movement Proposition / Kevin MacLeod (incompetech.com) CC BY 4.0" -movflags +faststart -shortest "$3"
ls -la "$3"
