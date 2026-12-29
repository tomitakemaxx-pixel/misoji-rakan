#!/bin/bash
UA="Mozilla/5.0 (compatible; image-download-script)"
while IFS='|' read -r out title; do
  [ -s "$out" ] && file "$out" | grep -q JPEG && continue
  enc=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$title")
  for a in 1 2 3 4; do
    code=$(curl -sS -L -A "$UA" --max-time 60 -o "$out" -w '%{http_code}' "https://commons.wikimedia.org/wiki/Special:FilePath/$enc?width=1920")
    if [ "$code" = 200 ] && file "$out" | grep -q JPEG; then echo "$out ok $(ffprobe -v error -show_entries stream=width,height -of csv=p=0 "$out")"; break; fi
    echo "$out $code retry"; rm -f "$out"; sleep $((a*12))
  done
  sleep 4
done <<'L'
w_hakata.jpg|Hakata Station 20180306.jpg
w_kaisendon.jpg|大幸魚類 海鮮丼.jpg
w_kamome.jpg|Series787-BM6 Relay-Kamome-12.jpg
w_motsunabe.jpg|Motsunabe 002.jpg
w_nakasu.jpg|Nakasu (20141188736).jpg
w_market.jpg|Fukuoka City Central Fish Market.jpg
w_sushi.jpg|Conveyor belt sushi at Mashiro Sushi.jpg
w_mentaiko.jpg|Fukuya mentaiko Fukkoku.JPG
w_airport.jpg|Fukuoka Airport Domestic Terminal.jpg
w_dusk.jpg|Fukuoka night view 02.jpg
w_sashimi.jpg|Sashimi Moriawase (13822047473).jpg
w_grill.jpg|BEST YAKITORI in local Japan.jpg
w_torisashi.jpg|Torisashi (Chicken Sashimi).jpg
w_gate.jpg|Gate of Takeo Hot Spring.jpg
L
echo ALLDONE
