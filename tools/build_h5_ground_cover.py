"""用国土地理院 seamlessphoto z16 的 RGB 正射瓦片校正 H5 校园地表（约 2 m/像素）。
瓦片文件名为 16-X-Y.jpg，范围与 terrain-grid.js 一致。校界外 80 m 以外沿用底图。
用法：python tools/build_h5_ground_cover.py 瓦片目录 --woodland h5-mvp/woodland-data.js
额外指定原地形.webp、输出.webp 时也会重建地表。
"""
import argparse
import base64
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi


H5 = Path(__file__).resolve().parents[1] / "h5-mvp"


def load_features(name):
    return json.loads((H5 / "data" / name).read_text(encoding="utf-8"))["features"]


def mosaic(tile_dir, zoom, left, top, width, height):
    source = Image.new("RGB", (width, height))
    for x in range(left // 256, (left + width - 1) // 256 + 1):
        for y in range(top // 256, (top + height - 1) // 256 + 1):
            with Image.open(tile_dir / f"{zoom}-{x}-{y}.jpg") as tile:
                if tile.size != (256, 256):
                    raise ValueError(f"瓦片尺寸错误 {x}, {y}")
                source.paste(tile, (x * 256 - left, y * 256 - top))
    return source


def write_woodland(path, canopy, crown_texture):
    # 每个有航片纹理证据的林斑独立取种，包括教学楼旁较窄的树带。
    clearance = ndi.distance_transform_edt(canopy)
    interior = clearance >= 2.0
    seeds = crown_texture & (clearance >= 2.8)
    stand = ndi.binary_propagation(seeds, mask=interior)
    candidates = np.argwhere(stand)
    rng = np.random.default_rng(20261202)
    occupied = np.zeros(stand.shape, dtype=bool)
    crowns = []
    for i in rng.permutation(len(candidates)):
        y, x = map(int, candidates[i])
        if occupied[y, x]:
            continue
        # 半径以米计，z16 在伊都约 2 m/像元；树冠也要留在判读范围内。
        radius = min(float(rng.uniform(3.1, 5.4)), (clearance[y, x] - .5) * 1.95)
        h = round(rng.uniform(1.65, 2.45) * radius)
        crowns.append([x, y, round(radius * 10), h, int(rng.integers(6))])
        # 林内树冠相互搭接，林缘较疏。位置固定，旋转与缩放不重新撒点。
        spacing = radius / 1.95 + (0.6 if clearance[y, x] > 4 else 1.4)
        reach = math.ceil(spacing)
        y0, y1 = max(0, y-reach), min(stand.shape[0], y+reach+1)
        x0, x1 = max(0, x-reach), min(stand.shape[1], x+reach+1)
        yy, xx = np.ogrid[y0:y1, x0:x1]
        occupied[y0:y1, x0:x1] |= (yy-y)**2 + (xx-x)**2 <= spacing**2
    crowns.sort(key=lambda tree: (tree[1], tree[0]))
    path.write_text("// 航片树冠内的示意点：z16 像元偏移 x、y，冠半径 dm，高 m，树形。\n"
                    + "const ItoWoodland=[\n"
                    + ",\n".join(",".join(json.dumps(t, separators=(",", ":")) for t in crowns[i:i+12])
                                for i in range(0, len(crowns), 12)) + "\n];\n", encoding="utf-8")
    print(f"{len(crowns)} 个示意树冠")


def build(tile_dir, original, output, woodland=None):
    dem = json.loads((H5 / "terrain-grid.js").read_text(encoding="utf-8").split("const ItoDEM=")[1].strip().rstrip(";"))
    left, top, width, height = (int(dem[k] * 4) for k in ("x", "y", "w", "h"))
    size = (width, height)
    source = mosaic(tile_dir, 16, left, top, width, height)

    def point(lon, lat):
        return ((lon + 180) * 2**24 / 360 - left,
                (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) * 2**23 - top)

    def polygon(draw, rings):
        for i, ring in enumerate(rings):
            draw.polygon([point(*p) for p in ring], fill=int(i == 0))

    campus = Image.new("L", size)
    for f in load_features("campus-boundary.json"):
        for rings in f["geometry"]["coordinates"]:
            polygon(ImageDraw.Draw(campus), rings)
    extent = ndi.distance_transform_edt(np.asarray(campus) == 0) <= 40
    masks = {key: Image.new("L", size) for key in ("wood", "sport", "farm", "excluded", "athletics")}
    drawers = {key: ImageDraw.Draw(mask) for key, mask in masks.items()}
    for f in load_features("basemap.json"):
        props = f["properties"]
        pts = [point(p["lon"], p["lat"]) for p in f["geometry"]]
        if props["natural"] == "water":
            drawers["excluded"].polygon(pts, fill=1)
        elif props["leisure"] in ("pitch", "playground"):
            drawers["sport"].polygon(pts, fill=1)
            if props["name"] == "陸上競技場":
                drawers["athletics"].polygon(pts, fill=1)
        elif props["landuse"] in ("farmland", "orchard"):
            drawers["farm"].polygon(pts, fill=1)
        elif props["natural"] == "wood" or props["landuse"] == "forest":
            drawers["wood"].polygon(pts, fill=1)
        elif props["_layer"] == "roads":
            drawers["excluded"].line(pts, fill=1, width=1 if props["highway"] in ("path", "steps", "footway") else 2)
    # 只在各栋自身的遮罩上挖中庭，以免清除相邻轮廓或水面。
    buildings = Image.new("L", size)
    for f in load_features("osm-buildings.geojson"):
        rings = f["geometry"]["coordinates"]
        pts = [point(*p) for p in rings[0]]
        if len(rings) == 1:
            ImageDraw.Draw(buildings).polygon(pts, fill=1)
        else:
            part = Image.new("L", size)
            polygon(ImageDraw.Draw(part), rings)
            buildings.paste(1, mask=part.point(lambda v: 255 if v else 0))
    excluded = (np.asarray(masks["excluded"]) > 0) | (np.asarray(buildings) > 0)
    sport, farm, wood = (np.asarray(masks[k]) > 0 for k in ("sport", "farm", "wood"))

    # 当地航片以橄榄色为主。绿蓝差有助于保留暗部树冠，红绿差排除浅褐裸土。
    r, g, b = (ndi.gaussian_filter(np.asarray(ch, dtype="float32"), .65) for ch in source.split())
    evidence = (g - b > .105 * (g + b) + 1) & (g - r > -.032 * (g + r)) & (g > 33)
    green = ndi.uniform_filter(evidence.astype("float32"), 3) >= .5
    # 背阴树冠仍常呈橄榄色。仅在已辨认的连续斑块内补入弱信号像元。
    stand = ndi.uniform_filter(green.astype("float32"), 11) > .55
    green |= stand & (g - b > .063 * (g + b)) & (g - r > -.043 * (g + r)) & (g < 139)
    # 田径场草带呈暗橄榄色，与内场亮土及灰褐跑道分开处理。
    athletics = np.asarray(masks["athletics"]) > 0
    green |= athletics & (g < 124) & (g - b > 15) & (r - g < 8)
    green &= ~excluded
    # 利用局部明暗起伏判别连续树冠。已标注林地也须有航片颜色支持。
    avg = ndi.uniform_filter(g, 9)
    variance = np.maximum(0, ndi.uniform_filter(g * g, 9) - avg * avg)
    dense = ndi.uniform_filter(green.astype("float32"), 11) > .48
    crowns = ndi.uniform_filter((variance > 62).astype("float32"), 13) > .48
    canopy = green & (wood | (dense & crowns & (avg < 108))) & ~sport & ~farm
    cover = np.zeros((height, width), dtype=np.uint8)
    bare_surface = (r > 110) & (r - g > 4) & (r - b > 15)
    cover[sport & bare_surface & ~excluded] = 1
    cover[green] = 2
    cover[canopy] = 3
    cover[green & farm] = 4
    cover[green & sport] = 5
    # 以 z16 全球像元沿航片中的内外缘描绘跑道，保留内场和外围的实际植被。
    track = Image.new("L", size)
    draw = ImageDraw.Draw(track)
    for bounds, radius, fill in [((14456743,6724330,14456792,6724418),24,1),
                                 ((14456750,6724336,14456787,6724413),18,0)]:
        x0, y0, x1, y1 = bounds
        draw.rounded_rectangle((x0-left,y0-top,x1-left,y1-top), radius=radius, fill=fill)
    cover[(np.asarray(track) > 0) & athletics & ~excluded] = 6
    if woodland:
        lots = Image.new("L", size)
        for lot in json.loads((H5 / "data/parking-areas.json").read_text(encoding="utf-8")):
            polygon(ImageDraw.Draw(lots), lot["rings"])
        water = Image.new("L", size)
        for f in load_features("basemap.json"):
            if f["properties"].get("waterway"):
                pts = [point(p["lon"], p["lat"]) for p in f["geometry"]]
                if len(pts) > 1:
                    ImageDraw.Draw(water).line(pts, fill=1, width=3)
        plantable = (cover == 3) & (np.asarray(campus) > 0) & (np.asarray(lots) == 0) & (np.asarray(water) == 0)
        write_woodland(woodland, plantable, crowns)
    if not output:
        return

    raw = np.frombuffer(base64.b64decode(dem["data"]), dtype="<i2").reshape(dem["h"], dem["w"])
    # DEM 节点位于 x+i、y+j，目标栅格使用同一地理原点下的像元中心。
    ys, xs = np.ogrid[:height, :width]
    elevation = ndi.map_coordinates(raw.astype("float32") * .1,
                                    np.broadcast_arrays((ys + .5) / 4, (xs + .5) / 4),
                                    order=1, mode="nearest")
    dy, dx = np.gradient(elevation)
    shade = np.clip(-dx * 5 - dy * 3, -10, 9)
    slope = np.hypot(dx, dy)
    contour = np.abs((elevation + 5) % 10 - 5)
    shade -= np.where(slope > .09, 6 * np.clip(1 - contour / np.maximum(.13, slope), 0, 1), 0)
    shade += np.where(cover == 3, np.clip((g - avg) * .19, -5, 6), 0)
    palette = np.array([[240,234,216],[227,213,187],[188,202,157],[148,174,132],
                        [201,203,162],[181,199,160],[195,180,156]], dtype="float32")
    mapped = np.clip(palette[cover] + shade[:, :, None], 0, 255).astype("uint8")
    with Image.open(original) as im:
        if im.size != size:
            raise ValueError("底图与 DEM 尺寸不匹配")
        result = im.convert("RGB")
    result.paste(Image.fromarray(mapped), mask=Image.fromarray(extent.astype("uint8") * 255))
    result.save(output, lossless=True, method=5)


def build_terrace(tile_dir, output):
    # 与 H5 屋顶投影使用相同的 z18 全局像元原点。保留铺装的颜色和边界。
    source = mosaic(tile_dir, 18, 57830349, 26897772, 231, 386)
    r, g, b = (ndi.median_filter(np.asarray(ch, dtype="float32"), size=3) for ch in source.split())
    light = (r + 2*g + b) / 4
    cover = np.zeros(light.shape, dtype="uint8")
    cover[light > 177] = 1
    cover[(r - g > 15) & (r - b > 24)] = 2
    cover[(g - r > 4) & (g - b > 2)] = 3
    cover[(g - r > -3) & (g - b > 19)] = 4
    palette = np.array([[201,190,166],[225,221,207],[184,149,125],
                        [151,168,157],[177,181,149]])
    tone = np.clip((light - 145) * .19, -14, 11)
    mapped = np.clip(palette[cover] + tone[:, :, None], 0, 255).astype("uint8")
    Image.fromarray(mapped).save(output, lossless=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tile_dir", type=Path)
    for arg in ("original", "output"):
        parser.add_argument(arg, type=Path, nargs="?")
    parser.add_argument("--terrace", type=Path, help="用同目录 z18 瓦片生成图书馆平台贴图")
    parser.add_argument("--woodland", type=Path, help="按校界内的航片林冠生成三维树冠位置")
    args = parser.parse_args()
    if bool(args.original) != bool(args.output) or not (args.output or args.woodland or args.terrace):
        parser.error("请指定树冠输出或成对指定地形输入与输出")
    build(args.tile_dir, args.original, args.output, args.woodland)
    if args.terrace:
        build_terrace(args.tile_dir, args.terrace)
