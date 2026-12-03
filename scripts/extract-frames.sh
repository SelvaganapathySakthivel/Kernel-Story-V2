#!/usr/bin/env bash
set -euo pipefail

# Extracts per-scene JPEG frame sequences from public/videos/*.mp4
# Desktop: 1600px wide -> public/frames/s1..s7/f_0001.jpg
# Mobile:   800px wide -> public/frames-sm/s1..s7/f_0001.jpg

V01="public/videos/kernel-v01-cob-to-helix.mp4"
V02="public/videos/kernel-v02-helix-to-seed.mp4"
V03="public/videos/kernel-v03-sprout-to-roots.mp4"
V04="public/videos/kernel-v04-roots-to-field.mp4"
V05="public/videos/kernel-v05-field-to-grid.mp4"
V06="public/videos/kernel-v06-grid-to-kernel.mp4"

for s in s1 s2 s3 s4 s5 s6 s7; do
  mkdir -p "public/frames/$s" "public/frames-sm/$s"
done

get_half_duration() {
  local file="$1"
  local dur
  dur=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$file")
  awk -v d="$dur" 'BEGIN { printf "%.3f", d / 2 }'
}

HALF_V01=$(get_half_duration "$V01")
HALF_V02=$(get_half_duration "$V02")

echo "Extracting S1 (first half of $V01, 0 -> ${HALF_V01}s)..."
ffmpeg -y -i "$V01" -t "$HALF_V01" -vf "fps=24,scale=1600:-1" -q:v 4 "public/frames/s1/f_%04d.jpg"
ffmpeg -y -i "$V01" -t "$HALF_V01" -vf "fps=24,scale=800:-1"  -q:v 5 "public/frames-sm/s1/f_%04d.jpg"

echo "Extracting S2 (second half of $V01 + first half of $V02)..."
ffmpeg -y -ss "$HALF_V01" -i "$V01" -t "$HALF_V02" -i "$V02" \
  -filter_complex "[0:v][1:v]concat=n=2:v=1:a=0,fps=24,scale=1600:-1" -q:v 4 "public/frames/s2/f_%04d.jpg"
ffmpeg -y -ss "$HALF_V01" -i "$V01" -t "$HALF_V02" -i "$V02" \
  -filter_complex "[0:v][1:v]concat=n=2:v=1:a=0,fps=24,scale=800:-1"  -q:v 5 "public/frames-sm/s2/f_%04d.jpg"

echo "Extracting S3 (second half of $V02, ${HALF_V02}s -> end)..."
ffmpeg -y -ss "$HALF_V02" -i "$V02" -vf "fps=24,scale=1600:-1" -q:v 4 "public/frames/s3/f_%04d.jpg"
ffmpeg -y -ss "$HALF_V02" -i "$V02" -vf "fps=24,scale=800:-1"  -q:v 5 "public/frames-sm/s3/f_%04d.jpg"

extract_full() {
  local src="$1"
  local id="$2"
  echo "Extracting $id ($src)..."
  ffmpeg -y -i "$src" -vf "fps=24,scale=1600:-1" -q:v 4 "public/frames/$id/f_%04d.jpg"
  ffmpeg -y -i "$src" -vf "fps=24,scale=800:-1"  -q:v 5 "public/frames-sm/$id/f_%04d.jpg"
}

extract_full "$V03" "s4"
extract_full "$V04" "s5"
extract_full "$V05" "s6"

echo "Extracting s7 ($V06 reversed)..."
ffmpeg -y -i "$V06" -vf "fps=24,scale=1600:-1,reverse" -q:v 4 "public/frames/s7/f_%04d.jpg"
ffmpeg -y -i "$V06" -vf "fps=24,scale=800:-1,reverse"  -q:v 5 "public/frames-sm/s7/f_%04d.jpg"

echo "Done! Frame counts:"
for s in s1 s2 s3 s4 s5 s6 s7; do
  count=$(find "public/frames/$s" -maxdepth 1 -name "f_*.jpg" | wc -l)
  echo "  $s: $count frames"
done
