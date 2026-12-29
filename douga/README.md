# 三十路会 予告動画の作り方

縦1080×1920・30コマ/秒・約83秒の予告動画を作るプログラムです。ブラウザ（Chromium）で1コマずつ描いて、ffmpegで動画にまとめます。

**写真・フォント・音源・動画ファイルはこのリポジトリに入れていません**（公開リポジトリのため）。下の場所に置いてから使います。

## 1. 用意するもの

| 置き場所 | 中身 |
|---|---|
| `work/src/` | 元の写真。ファイル名は `tools/crops.py` の一覧のとおり |
| `work/music/Movement_Proposition.mp3` | "Movement Proposition" Kevin MacLeod（incompetech.com・CC BY 4.0） |
| `app/fonts/` | npmの `@fontsource/zen-old-mincho`（6.0.1）、`@fontsource/zen-kaku-gothic-new`（6.0.1）、`@fontsource/oswald`（6.0.1）を `fontsource-名前-版` のフォルダー名で展開 |
| `work/up/models/` | Real-ESRGAN general x4 v3（ncnn形式）。なくても動く（写真を拡大するだけになる） |

写真の出所

| ファイル名 | 出所 |
|---|---|
| `h_men_NN` | https://www.mifuneyama.co.jp/rakan/men/NN.jpg |
| `h_cuisine_diner_NN` | https://www.mifuneyama.co.jp/cuisine/diner/NN.jpg |
| `h_sakura_NN` | https://www.mifuneyamarakuen.jp/season/sakura/NN.jpg |
| `c_tenjin` | カンデオホテルズ福岡天神の公式サイト（しおりの `img/c_tenjin.jpg` と同じ写真） |
| `w_…` | ウィキメディア・コモンズ。`tools/fetch_commons.sh` で取得できる（`w_motsunabe` はしおりの画像を使った） |

## 2. 作る順番

```
python3 tools/make_tex.py                       # 写真を縦長に切り抜いて app/tex/ に書き出す
python3 tools/audio.py                          # 曲の編集と効果音 → work/mix_raw.wav
node tools/still.js work/st 46,110,160          # 確認用の静止画（数字は拍）
for i in 0 1 2 3; do node tools/render.js work/frames $i 4 & done; wait   # 全2,486コマ（4並列で約4分）
tools/encode.sh work/frames work/mix_raw.wav work/yokoku.mp4 23 medium
```

必要なもの：Node.js、Playwright（Chromium）、Python 3（numpy・scipy・Pillow）、ffmpeg

## 3. 直すところ

- **時刻・店・文言** → `app/film.js` の `ev(…)`（旅程の場面）と `rem(…)`（お願い5つ）
- **写真の切り抜き** → `tools/crops.py`
- **場面の長さ** → `app/film.js` の `b:`（拍）。1拍＝60/126秒。長さを変えたら `tools/audio.py` の `seg(…)`（曲の並べ替え）と効果音の拍も合わせる

## 4. 守ること

- 最後の画面の「音楽：… Kevin MacLeod …」と写真の撮影者名は消さない（CC BY・CC BY-SAの条件）
- ホテルの公式サイトの写真を使っているので、**グループLINEの中だけで使う**。SNSや動画サイトには上げない
- 予約番号、友人のフルネーム、連絡先は入れない
