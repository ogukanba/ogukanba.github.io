from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "PORTFOLIO" / "KittenRun.gif"
OUTPUT_DIR = ROOT / "app" / "public" / "media" / "images"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

source = Image.open(SOURCE)
frames = []
durations = []
max_width = 0
max_height = 0

for index in range(source.n_frames):
    source.seek(index)
    frame = source.convert("RGBA")
    bbox = frame.getchannel("A").getbbox()
    if bbox is None:
        continue
    sprite = frame.crop(bbox)
    frames.append(sprite)
    durations.append(source.info.get("duration", 70))
    max_width = max(max_width, sprite.width)
    max_height = max(max_height, sprite.height)

centered_frames = []
for sprite in frames:
    canvas = Image.new("RGBA", (max_width, max_height), (0, 0, 0, 0))
    canvas.alpha_composite(
        sprite,
        ((max_width - sprite.width) // 2, max_height - sprite.height),
    )
    centered_frames.append(canvas)

centered_frames[0].save(
    OUTPUT_DIR / "kitten-run.gif",
    save_all=True,
    append_images=centered_frames[1:],
    duration=durations,
    loop=0,
    disposal=2,
    optimize=False,
)
centered_frames[0].save(OUTPUT_DIR / "kitten-still.png")

print(f"Prepared {len(centered_frames)} frames at {max_width}x{max_height}px")
