#!/bin/sh
# Construye las dos versiones de Murdoku desde dev/:
#   dev/murdoku.html  -> versión para el artefacto de claude.ai
#   index.html (raíz) -> versión de GitHub Pages (ranking en Google Sheets, PWA)
set -e
cd "$(dirname "$0")"
python3 build.py
python3 build_gh.py
cp gh/index.html ../index.html
rm -f c[0-9].js gh/c[0-9].js gh/index.html
echo "Listo: dev/murdoku.html y index.html"
