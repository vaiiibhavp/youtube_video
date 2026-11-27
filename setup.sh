#!/bin/sh
# One-time (per machine) install of the reel toolchain into ~/.local/share/reel-tools.
# Idempotent: re-running skips what's already there. Works on macOS (arm64) and Linux (x86_64/arm64).
set -e
T="${REEL_TOOLS:-$HOME/.local/share/reel-tools}"
mkdir -p "$T/models" && cd "$T"
command -v uv >/dev/null 2>&1 || python3 -m pip install --user --quiet uv || pip install --quiet uv
UV="$(command -v uv || echo "$(python3 -c 'import site;print(site.USER_BASE)')/bin/uv")"
[ -x .venv/bin/python ] || "$UV" venv --python 3.12 --quiet .venv
"$UV" pip install --python .venv/bin/python --quiet kokoro-onnx soundfile faster-whisper imageio-ffmpeg numpy
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s "models/$f" ] || curl -sfL -o "models/$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
done
[ -f package.json ] || npm init -y >/dev/null
[ -d node_modules/playwright-core ] || npm i --silent playwright-core@1.49.1
# Chromium for headless rendering (skipped on a Mac that has Google Chrome)
if [ ! -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  npx --yes playwright@1.49.1 install --with-deps chromium 2>/dev/null || npx --yes playwright@1.49.1 install chromium
fi
# warm the Whisper model cache
.venv/bin/python -c "from faster_whisper import WhisperModel; WhisperModel('small.en', device='cpu', compute_type='int8')" >/dev/null 2>&1 || true
echo "reel-tools ready in $T"
