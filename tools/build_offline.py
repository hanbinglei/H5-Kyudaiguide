"""从在线地图及其实际引用的数据生成离线 HTML，仅使用 Python 标准库。"""
import base64
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parents[1]
MAP = ROOT / "h5-mvp"
OUTPUT = ROOT / "dist" / "kyudaimap-offline.html"


def build():
    """校验全部数据后再替换产物，构建失败时保留上次可用文件。"""
    template = (MAP / "app.html").read_text(encoding="utf-8")
    def image_url(filename, mime):
        payload = base64.b64encode((MAP / filename).read_bytes()).decode("ascii")
        return f"data:image/{mime};base64,{payload}"

    # 绘制模块通过 currentScript 的属性读取内嵌纹理，网页则使用相邻资源。
    attributes = {
        "terrain.js": {"land": image_url("terrain.webp", "webp")},
        "campus-atlas.js": {"terrace": image_url("library-terrace.webp", "webp"),
                            "texture": image_url("atlas-facades.jpg", "jpeg")},
    }

    def embed_script(match):
        filename = match[1]
        script = (MAP / filename).read_text(encoding="utf-8")
        if "</script" in script.lower():
            raise ValueError(f"无法安全嵌入 {filename}")
        attrs = "".join(f' data-{k}="{v}"' for k,v in attributes.get(filename, {}).items())
        return f"<script{attrs}>\n{script}\n</script>"

    template = re.sub(r'<script src="([\w./-]+\.js)"></script>', embed_script, template)
    template = template.replace("url('showa-directions.png')",
                                "url('" + image_url("showa-directions.png", "png") + "')")
    names = sorted(set(re.findall(r"""\b(?:loadData|campusAsset)\(['"]([\w-]+)['"]\)""", template)))
    if "osm-buildings" not in names or template.count("</body>") != 1:
        raise ValueError("地图加载入口或 HTML 模板已更改，请检查构建器")

    blocks = []
    for name in names:
        candidates = [p for p in (MAP / "data").glob(f"{name}.*")
                      if p.suffix in {".json", ".geojson"}]
        if len(candidates) != 1:
            raise ValueError(f"{name} 须对应一个 JSON 或 GeoJSON 数据文件")
        payload = json.loads(candidates[0].read_text(encoding="utf-8"))
        # JSON 在 script 文本中仍受 HTML 结束标签影响，转义所有左尖括号。
        data = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
        blocks.append(f'<script id="data-{name}" type="application/json">{data}</script>')

    html = template.replace("</body>", "\n".join(blocks) + "\n</body>")
    OUTPUT.parent.mkdir(exist_ok=True)
    with NamedTemporaryFile(dir=OUTPUT.parent, delete=False) as tmp:
        tmp.write(html.encode("utf-8"))
    Path(tmp.name).replace(OUTPUT)
    print(f"{OUTPUT.name}: {len(names)} datasets, {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    build()
