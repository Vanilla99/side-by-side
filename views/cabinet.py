"""Export orthographic SVGs of a three-bin cabinet with CadQuery 2.8.0."""

from pathlib import Path

import cadquery as cq


def cabinet(cap=True):
    """Simplified solids in mm. X runs right, Y goes back and Z goes up."""
    block = cq.Solid.makeBox
    parts = [block(900, 300, 18)]
    if cap:
        parts.append(block(900, 300, 18, (0, 0, 270)))
    for x in (9, 311, 601, 891):
        parts.append(block(18, 300, 252, (x - 9, 0, 18)))
    for x, width in ((160, 280), (456, 268), (746, 268)):
        # A 3 mm shell with a 92 x 25 mm through slot in its front wall.
        outer = block(width, 264, 210, (x - width / 2, 10, 18))
        void = block(width - 6, 258, 210, (x - width / 2 + 3, 13, 21))
        slot = cq.Workplane("XZ", origin=(x, 14, 183)).slot2D(92, 25).extrude(5)
        parts.append(outer.cut(void, slot.val()))
    return cq.Compound.makeCompound(parts)


def screen_view(part, eye, up):
    """Express the part in screen coordinates, with local +Z facing the camera."""
    right = cq.Vector(up).cross(cq.Vector(eye))
    if not right.Length:
        raise ValueError("Use nonzero, nonparallel eye and up vectors")
    plane = cq.Plane((0, 0, 0), xDir=right, normal=eye)
    return plane.toLocalCoords(part)


def export_views(folder):
    full = cabinet()
    # Remove the cap for the top view so the bins remain visible.
    for name, part, eye, up in (
        ("front", full, (0, -1, 0), (0, 0, 1)),
        ("turned", full, (0, -1, 0), (1, 0, 0)),
        ("top", cabinet(cap=False), (0, 0, 1), (0, 1, 0)),
    ):
        view = screen_view(part, eye, up)
        cq.exporters.export(
            view,
            str(folder / f"{name}.svg"),
            opt={
                "projectionDir": (0, 0, 1),
                "showAxes": False,
                "showHidden": False,
                "width": round(view.BoundingBox().xlen) + 40,
                "height": None,
                "marginLeft": 20,
                "marginTop": 20,
                "strokeWidth": 1.3,
                "strokeColor": (18, 67, 62),
            },
        )


if __name__ == "__main__":
    export_views(Path.cwd())
