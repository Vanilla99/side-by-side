# One cabinet, three orthographic SVGs

Open `index.html` locally for the [three views](index.html). The orange overlay follows the 280 mm bin. The SVG files contain just the lines from CadQuery.

[![The wide bin is on the left in the front view](front.svg)](front.svg)

Keep the camera on the negative Y axis. Point +Z up the page and the wide bin sits on the left. Point +X up the page instead and it moves to the bottom. The slots stay visible because you are looking at the same face.

| Drawing | Model to viewer | Page up | Width × height, mm |
| --- | --- | --- | --- |
| [Front](front.svg) | −Y | +Z | 900 × 288 |
| [Same front, turned](turned.svg) | −Y | +X | 288 × 900 |
| [Top, cap removed](top.svg) | +Z | +Y | 900 × 300 |

## Reproduce it

Run these commands in this folder with Python 3.12 and a fresh virtual environment.

```sh
python -m pip install cadquery==2.8.0
python check_views.py
python cabinet.py
```

The check uses a temporary folder. It tests page dimensions and four landmarks per file, including the left bin, so a mirror image cannot pass on size alone. The last command replaces the three SVGs in the current directory.

## Apply it to your own shape

In CadQuery 2.8.0, setting `up` on the SVG exporter has no effect. [cabinet.py](cabinet.py) expresses a copy in a local frame first. The right axis is `up × eye`. Local +Z points towards the viewer.

```python
import cadquery as cq
from cabinet import screen_view

box = cq.Workplane().box(10, 20, 10).val()
for name, up in [("wide", (0, 0, 1)), ("tall", (0, 1, 0))]:
    view = screen_view(box, eye=(1, 0, 0), up=up)
    cq.exporters.export(view, f"{name}.svg", opt={"projectionDir": (0, 0, 1)})
```

The same YZ face spans 20 × 10 mm, then 10 × 20 mm. Use nonzero, nonparallel vectors. For builds containing [CadQuery #2002](https://github.com/CadQuery/cadquery/pull/2002), you can pass `projectionDir` and `up` directly to the exporter on the untransformed shape.

## 三格柜的投影

从正面看，左盒宽 280 毫米，另两只各宽 268 毫米。观察方向保持不变，把朝上的轴从 +Z 改成 +X，左盒便落到下方，手孔还在。俯视图单独移去顶板，露出盒口。打开 `index.html`，可以切换语言、开关标记和查看原图。

示例保留 6 块板和 3 只盒子的外形尺寸及位置。省略木销、销孔和倒圆，不能据此加工。运行上面的命令可检查三个视角和 12 个定位点。最后一条命令会覆盖当前目录的三张同名 SVG。
