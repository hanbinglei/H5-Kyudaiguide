"""离线地图的每一项数据都必须在地图脚本执行前可用。"""
import json
import re
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from build_offline import SOURCE, OUTPUT, build


class OfflineMapTests(unittest.TestCase):
    def test_published_file(self):
        html = build()
        self.assertEqual(OUTPUT.read_text(encoding="utf-8"), html)
        data, script = html.split("<script>", 1)
        blocks = re.findall(r'<script type="application/json" id="data-([^"]+)">(.*?)</script>', data, re.S)
        expected = set(re.findall(r"loadData\('([^']+)'\)", script))
        self.assertTrue({"aimo-routes", "aimo-schedule", "classrooms"} <= expected)
        self.assertEqual(len(blocks), len(expected))
        self.assertEqual({key for key, _ in blocks}, expected)
        for key, text in blocks:
            ext = "geojson" if key == "osm-buildings" else "json"
            raw = (SOURCE / "data" / f"{key}.{ext}").read_text(encoding="utf-8")
            self.assertEqual(json.loads(text), json.loads(raw), key)

    def test_missing_data_and_html_in_json(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "data").mkdir()
            names = ["osm-buildings", "basemap", "classrooms"]
            calls = "".join(f"loadData('{key}');" for key in names)
            (root / "app.html").write_text(
                "<script>/* Leaflet 1.9.4 */ function loadData(name){}" + calls + "</script>",
                encoding="utf-8")
            with self.assertRaises(FileNotFoundError):
                build(root)
            for filename in ["osm-buildings.geojson", "basemap.json", "classrooms.json"]:
                (root / "data" / filename).write_text('["</script>"]', encoding="utf-8")
            self.assertEqual(build(root).count("</script>"), 4)


if __name__ == "__main__":
    unittest.main()
