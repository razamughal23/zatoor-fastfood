#!/bin/bash
# Zatoor Fast Food - POS starter (Mac). Double-click to run.
cd "$(dirname "$0")" || exit 1
echo "============================================"
echo "  Zatoor Fast Food - POS"
echo "============================================"
echo
if [ ! -f ".next/BUILD_ID" ]; then
  echo "Pehli dafa app build ho raha hai, thora intezaar karein..."
  npm run build
  echo
fi
echo "App chalu ho raha hai. Ye window KHULI rakhein."
echo "Band karna ho to isi window mein Control + C dabayein."
echo "Browser khud khul jayega: http://localhost:3000"
echo
(sleep 4; open "http://localhost:3000") &
npm start
