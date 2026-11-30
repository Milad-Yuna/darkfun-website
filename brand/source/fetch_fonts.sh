#!/usr/bin/env bash
# Fonts the identity is built from, all SIL Open Font License, via Google Fonts:
# Amiri (Khaled Hosny) for the Persian wordmark, Archivo (Omnibus-Type) for the Latin caption.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p fonts
get() { url=$(curl -sS "https://fonts.googleapis.com/css2?family=$1" | grep -o 'https://[^)]*\.ttf' | head -1); curl -sSfo "fonts/$2" "$url"; echo "saved fonts/$2"; }
get "Amiri:wght@700" Amiri-Bold.ttf
get "Archivo:wdth,wght@100,600" Archivo-600.ttf
