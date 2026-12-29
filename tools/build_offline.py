"""将当前地图模板实际读取的本地数据嵌在脚本执行之前。仅需 Python 标准库。"""
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "h5-mvp"
OUTPUT = ROOT / "dist" / "kyudaimap-offline.html"


def build(source=SOURCE):
    html = (source / "app.html").read_text(encoding="utf-8")
    marker = "<script>"
    if marker not in html or "Leaflet 1.9.4" not in html:
        raise ValueError("找不到地图脚本或内嵌 Leaflet，请检查模板")
    if re.search(r'<script\b[^>]*\bsrc\s*=|<link\b[^>]*stylesheet', html, re.I):
        raise ValueError("离线地图不能依赖外部脚本或样式")
    calls = re.findall(r'\bloadData\(\s*([\'"])([a-z0-9-]+)\1\s*\)', html)
    names = sorted({name for _, name in calls})
    # 唯一非字面量用法为 loadData(name) 函数声明。
    if len(re.findall(r'\bloadData\s*\(', html)) != len(calls) + 1:
        raise ValueError("新增动态数据调用，请先更新离线构建")
    if not {"osm-buildings", "basemap", "classrooms"}.issubset(names):
        raise ValueError("模板缺少必要地图数据调用")
    blocks = []
    for name in names:
        extension = "geojson" if name == "osm-buildings" else "json"
        path = source / "data" / f"{name}.{extension}"
        raw = path.read_text(encoding="utf-8")
        json.loads(raw)
        # 防止 HTML 解析器将数据里的 </script> 等文本当作标记。
        safe = raw.replace("<", r"\u003c")
        blocks.append(f'<script type="application/json" id="data-{name}">{safe}</script>')
    return html.replace(marker, "\n".join(blocks) + "\n" + marker, 1)


if __name__ == "__main__":
    result = build()
    OUTPUT.parent.mkdir(exist_ok=True)
    with NamedTemporaryFile("w", dir=OUTPUT.parent, encoding="utf-8", delete=False) as out:
        out.write(result)
    Path(out.name).replace(OUTPUT)
    print(f"{OUTPUT.name} — {OUTPUT.stat().st_size:,} bytes")
