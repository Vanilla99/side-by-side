"""Check page sizes and asymmetric landmarks in fresh exports."""

from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree

from cabinet import export_views


def check(folder):
    cases = {
        # M/L coordinates in the SVG group, before its screen-Y flip.
        # Follow the wider bin, a slot endpoint and the first divider.
        "front": ((940, 328), {(20, 228), (300, 228), (126.5, 195.5), (302, 270)}),
        "turned": ((328, 940), {(-228, 20), (-228, 300), (-195.5, 126.5), (-270, 302)}),
        "top": ((940, 340), {(20, 10), (300, 10), (23, 271), (302, 300)}),
    }
    for name, (size, landmarks) in cases.items():
        root = ElementTree.parse(folder / f"{name}.svg").getroot()
        dims = tuple(round(float(root.get(k)), 4) for k in ("width", "height"))
        points = {
            tuple(round(float(n), 4) for n in token[1:].split(","))
            for path in root.iter("{http://www.w3.org/2000/svg}path")
            for token in path.get("d").split()
            if token.startswith(("M", "L"))
        }
        assert dims == size, (name, dims)
        assert landmarks <= points, (name, landmarks - points)
        print(f"{name}: {dims[0]:g} x {dims[1]:g}, {len(landmarks)} landmarks OK")


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        export_views(Path(folder))
        check(Path(folder))
