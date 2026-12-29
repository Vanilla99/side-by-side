# Side by Side · Cabinet clearance you can see

[Move the sliding door](https://vanilla99.github.io/side-by-side/clearance/?lang=en) · [移门抽屉试算](https://vanilla99.github.io/side-by-side/clearance/?lang=zh) · [Fit three bins](https://vanilla99.github.io/side-by-side/?lang=en) · [三格柜装配](https://vanilla99.github.io/side-by-side/?lang=zh&mode=assembly)

A 54 cm drawer can catch in a 55 cm opening. The front runs from 2 to 56 cm, so the door still covers the last centimetre. Slide the door to 56 for contact, or to 58 to leave 2 cm on both sides.

[![Sliding the door from 55 to 58 cm, then moving the drawer 1.5 cm left in the original opening](clearance/slide.gif)](https://vanilla99.github.io/side-by-side/clearance/?lang=en)

## Check four edges in JavaScript

[Try a 3 cm trim strip](https://vanilla99.github.io/side-by-side/clearance/?lang=en&b=58&c=2#readings). Set the opening’s left edge to `3` and keep the other readings at `58`, `2`, `56`. The result changes from `clear 2 2` to `blocked -1 2`. Copy the code to run your own case. The link keeps the slider example.

In the demo, choose **Download clearance.js**. Save the copied code as `check.cjs` in the same empty folder and run `node check.cjs`. No packages, build or network calls. In the browser, load [clearance.js](clearance/clearance.js) as a classic script and use `DrawerClearance.checkDrawer`.

```js
const {checkDrawer} = require('./clearance.js')
const fit = checkDrawer({opening: [0, 55], drawer: [2, 56], unit: 'cm'})
console.log(fit.state, fit.left, fit.right) // blocked 2 -1
console.log(fit.center) // -1.5 moves the drawer left, leaving 0.5 cm per side
```

Measure both pairs from the same inner wall, increasing to the right. Use one unit (`mm`, `cm` or `in`), non-negative coordinates up to one million and up to six decimal places. For either pair the second edge must be greater than the first. The helper throws on invalid inputs.

For text readings, omit thousands separators. Decimal commas like `0,75` work, but `1,000` is ambiguous and throws. Write `1000` for one thousand or `1.000` for one.

| State | Edge gaps | What it means |
| --- | --- | --- |
| `blocked` | Either negative | The drawer extends beyond the opening. |
| `touch` | Neither negative, at least one zero | Contact. No free space on that side. |
| `clear` | Both positive | Horizontal clearance on both sides. |

For a fixed opening, a shift strictly between `min` and `max` clears both edges. Negative shifts move left. When no such shift exists, `center` is `null`. Check tracks, handles, depth and installation tolerances on the actual cabinet.

**[Run the tests](clearance/clearance.test.cjs)** with `node --test clearance/clearance.test.cjs` from the repository root. Cases include two-sided obstruction, exact contact, mixed decimal precision, unit conversion and a sweep of integer layouts.

## 移门推到底，抽屉为什么还会撞？

[左边有 3 厘米挡条](https://vanilla99.github.io/side-by-side/clearance/?lang=zh&b=58&c=2#readings)。把净开口左边从 0 改成 3，另三个数保持 58、2、56。左边挡 1 厘米，右边仍余 2 厘米。网址保留滑块示例，手填值可随代码复制。把复制的代码存为 `check.cjs`，和下载的 `clearance.js` 放在同一个空目录，运行 `node check.cjs`。

松开手，让门停稳。从同一侧内壁量净开口和抽面的左右边。开口从 0 到 55 厘米，抽面从 2 到 56 厘米，右边还被挡住 1 厘米。点 [56 厘米](https://vanilla99.github.io/side-by-side/clearance/?lang=zh&b=56&c=2) 看相碰，再点 58 看两边各余 2 厘米。回到 55，试试只挪抽屉。网页能复制当前读数的代码。只核横向位置，实装请另核拉手、滑轨和施工余量。

## Three bins · 差四毫米

[试放三只盒子](https://vanilla99.github.io/side-by-side/?lang=zh)　·　[看装配](https://vanilla99.github.io/side-by-side/?lang=zh&mode=assembly)　·　[English](https://vanilla99.github.io/side-by-side/?lang=en)　·　[Explore the model](https://vanilla99.github.io/side-by-side/?lang=en&mode=assembly)

[![Three bins in a birch storage case](cover.jpg)](https://vanilla99.github.io/side-by-side/?lang=en)

Three storage bins should fit in a 900 mm cabinet. Split the inside into thirds and the widest bin gets stuck. Move one divider 8 mm to the right and the next 4 mm, and each bin has 2 mm of space on both sides.

- Compare equal and adjusted openings. Enter a cabinet width, a panel thickness, a side gap and three bin widths in whole millimetres.
- Read the two divider positions, export measurements as CSV or print both layouts. The numbers stay in the browser.
- Explore a 25-part assembly. Orbit, zoom and scrub through the steps, or watch the [silent 9-second animation](assembly.mp4). No account required.

In the assembly view the dimensions are fixed. The calculator checks width only. Hardware, structure, stability, tolerances, depth and access still need checking on the real design.

## 三格柜为什么放不下

外宽 900 毫米，四块竖板各厚 18 毫米。净宽还有 828 毫米，刚好够三只盒子和预留空隙。可一等分，每格只有 276 毫米，宽 280 毫米的左盒就卡住了。点一下「按盒子分」，看两块隔板该挪多少。

装配示例由 6 块板、16 根销和 3 个盒子组成。网页可改试算尺寸，可打印、导出，也可以切换到固定的装配样例。仅供观察横向空间和装配顺序，未做实物测试。

## Rotate a drawing without changing the viewpoint

[Compare three SVGs](https://vanilla99.github.io/side-by-side/views/?lang=en) · [三个视角对照](https://vanilla99.github.io/side-by-side/views/?lang=zh) · [Python example](views/cabinet.py) · [Twelve geometry checks](views/check_views.py)

Where did the wide bin go? Turn the **page** a quarter turn while looking at the same front face and the bin moves from the left to the bottom. Look down from above instead and you see the inside of the bins once the top panel is off.

[![Three bins, front view from CadQuery](views/front.svg)](https://vanilla99.github.io/side-by-side/views/?lang=en)

The [standalone example](views/README.md) works with CadQuery 2.8.0. It puts the model in screen coordinates before exporting. It uses the original six panel positions and three bin envelopes, omitting dowels and edge rounds. The script checks SVG dimensions and projected landmarks.

## About

An original study by Vanilla99 using CadQuery, Blender and AI assistance. This repository contains the published web demo. See Credits on the page for Three.js and Lucide notices. [Feedback](https://github.com/Vanilla99/side-by-side/issues) is public. Please omit private measurements, client files and contact details.
