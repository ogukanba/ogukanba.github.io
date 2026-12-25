from pathlib import Path
from shutil import copyfile

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "PORTFOLIO" / "fonts"
OUTPUT = ROOT / "app" / "public" / "fonts"
OUTPUT.mkdir(parents=True, exist_ok=True)

copyfile(SOURCE / "ithaca" / "Ithaca.ttf", OUTPUT / "ithaca.ttf")
copyfile(SOURCE / "ithaca" / "License.txt", OUTPUT / "ithaca-license.txt")
copyfile(SOURCE / "KiyosunaSans" / "OFL.txt", OUTPUT / "kiyosuna-sans-license.txt")

# Keep the writing systems used by the RU/EN site while preserving the originals.
unicodes = subset.parse_unicodes("U+0000-024F,U+0370-03FF,U+0400-052F,U+2000-206F,U+20AC,U+2122")
for weight in ("L", "B"):
    font = TTFont(SOURCE / "KiyosunaSans" / f"KiyosunaSans-{weight}.otf")
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=unicodes)
    subsetter.subset(font)
    font.save(OUTPUT / f"kiyosuna-sans-{weight.lower()}.otf")
    print(f"Prepared Kiyosuna Sans {weight}")
