"""用已发布的独立地图提交模拟同源 GitHub Pages。--live 仅读取公开站点。"""
import io
import mimetypes
from pathlib import Path
import subprocess
import sys
from urllib.parse import urlparse, unquote
import zipfile

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
host = "https://hanbinglei.github.io"
guide = host + "/H5-Kyudaiguide/guide/"
live = "--live" in sys.argv
errors = []
if not live:
    # 使用提交内容，避免把相邻项目未提交的功能误当成线上版本。
    archive = subprocess.check_output([
        "git", "-C", str(root.parent / "KyudaiCampusMap"), "archive", "--format=zip", "HEAD",
        "index.html", "js", "data", "*.js", "*.jpg", "*.webp", "*.png"
    ])
    campus = zipfile.ZipFile(io.BytesIO(archive))


def respond(route):
    request = route.request
    if request.method != "GET" or not request.url.startswith(host + "/"):
        return route.abort()
    if live:
        return route.continue_()
    path = unquote(urlparse(request.url).path)
    if path.endswith("/"):
        path += "index.html"
    mime = mimetypes.guess_type(path)[0] or "application/octet-stream"
    if path.endswith(".js"):
        mime = "text/javascript"
    if path.startswith("/KyudaiCampusMap/"):
        name = path.removeprefix("/KyudaiCampusMap/")
        if name in campus.namelist():
            return route.fulfill(body=campus.read(name), content_type=mime)
    if path.startswith("/H5-Kyudaiguide/"):
        file = (root / path.removeprefix("/H5-Kyudaiguide/")).resolve()
        if file.is_relative_to(root) and file.is_file():
            return route.fulfill(body=file.read_bytes(), content_type=mime)
    route.fulfill(status=404, body="not found")


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    ctx = browser.new_context(locale="ja-JP", viewport={"width":390, "height":844}, service_workers="block")
    ctx.route("**/*", respond)
    p = ctx.new_page()
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    p.set_default_timeout(18000 if live else 6000)
    p.goto(guide)
    p.click(".tour-skip")
    assert not p.get_attribute("#mapFrame","src")
    p.select_option("#langSwitch","ja")
    p.fill("#searchInput","2304")
    p.click(".map-search-action")
    frame=p.frame_locator("#mapFrame")

    def ready(ito=True):
        path="/KyudaiCampusMap/" if ito else "/H5-Kyudaiguide/h5-mvp/"
        p.wait_for_function("""path=>{const f=document.getElementById('mapFrame');
          return f.contentWindow.location.pathname.startsWith(path) &&
            f.contentDocument.querySelector('#langswitch option') &&
            !f.contentDocument.querySelector('#dataload:not(.gone)')}""",arg=path)
        assert not p.is_visible("#mapFailure")
        assert p.is_visible("#tabGuide")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert p.locator("#mapFrame").bounding_box()["height"] > 350
        return p.locator("#mapFrame").element_handle().content_frame()

    win=ready()
    assert "lang=ja" in win.url and "q=2304" in win.url
    frame.locator("#results").filter(has_text="2304").wait_for()
    assert frame.locator("#student-hub").count()==1
    print("Ito search",win.url)
    if "--capture" in sys.argv:
        p.screenshot(path=str(root/"_evidence_map_ui.png"))
    win.evaluate("window.__testMapLoaded=true")
    p.select_option("#langSwitch","en")
    assert frame.locator("#langswitch").input_value()=="en"
    frame.locator("#langswitch").select_option("zh")
    p.wait_for_function("document.getElementById('langSwitch').value==='zh'")
    p.click("#tabGuide")
    p.fill("#searchInput","Big Sand")
    p.wait_for_function("document.querySelector('.map-search-action')?.textContent.includes('Big Sand')")
    p.click(".map-search-action")
    p.wait_for_function("document.querySelector('#mapFrame').contentDocument.querySelector('#q').value==='Big Sand'")
    assert win.evaluate("window.__testMapLoaded")
    print("Language sync and frame reuse OK")
    p.click("#tabGuide")
    p.click("#searchClear")
    p.click('[data-panel="5"]')
    p.locator(".cp-box summary").first.click()
    p.locator(".cp-box [data-map]").first.click()
    p.wait_for_function("document.getElementById('mapFrame').src.includes('focus=166556363')")
    win=ready()
    frame.locator(".leaflet-popup").first.wait_for()
    assert "Big Sand" in frame.locator(".leaflet-popup").first.inner_text()
    print("Cafeteria to building OK")
    p.click("#mapVersion")
    win=ready(False)
    assert "campus=ito" in win.url and "focus=166556363" in win.url
    p.click("#mapVersion")
    ready()
    for c in ["hospital","ohashi","chikushi"]:
        p.select_option("#mapSchool",c)
        p.wait_for_function("c=>document.getElementById('mapFrame').contentWindow.location.search.includes('campus='+c)",arg=c)
        win=ready(False)
        assert "focus=" not in win.url and not p.is_visible("#mapVersion")
        p.click("#tabGuide")
        p.wait_for_selector(f'[data-school="{c}"][aria-pressed="true"]')
        p.click("#tabMap")
    print("Backup and campus switching OK")
    p.goto(guide+"?campus=ito&lang=zh#article/campus-guide-academic")
    p.click('.article-map-links [data-focus="770575330"]')
    win=ready()
    assert "focus=770575330" in p.get_attribute("#mapFrame","src")
    print("Article destination",win.url)
    frame.locator(".leaflet-popup").first.wait_for()
    popup=frame.locator(".leaflet-popup").first.inner_text()
    assert "中央" in popup,popup
    p.go_back()
    p.wait_for_selector(".article-map-links")
    print("Article to Central Library and back OK")
    p.set_viewport_size({"width":1280,"height":800})
    p.goto(guide+"?campus=ito&lang=ja#map?q=2304")
    win=ready()
    frame.locator("#results").filter(has_text="2304").wait_for()
    assert "lang=ja" in win.url and p.input_value("#langSwitch")=="ja"
    frame.locator("#results [data-room-index]").first.click()
    frame.locator(".leaflet-popup button[onclick^=\"setRoute('from'\"]").first.click()
    frame.locator("#route-disclaimer-ok").click()
    frame.locator("#q").fill("Big Sand")
    frame.locator("#results .result-item").filter(has_text="Big Sand").first.click()
    frame.locator(".leaflet-popup button[onclick^=\"setRoute('to'\"]").first.click()
    frame.locator(".route-summary").first.wait_for()
    p.select_option("#langSwitch","en")
    assert win.evaluate("!!(routeFrom&&routeTo)")
    p.click("#tabGuide")
    p.click("#tabMap")
    assert win.evaluate("!!(routeFrom&&routeTo)")
    p.wait_for_selector("#mapExternal")
    with p.expect_popup() as opened:
        p.click("#mapExternal")
    full=opened.value
    full.wait_for_selector(".route-summary")
    link=full.url
    print("Route retained",link)
    assert all(k in link for k in ["from=", "to=", "via=", "lang=en"])
    assert full.evaluate("!!(routeFrom&&routeTo)")
    full.close()
    if not live:
        # 模拟地图服务返回无内容的页面。保留备用入口，并允许原地重试。
        p.route("**/KyudaiCampusMap/?*", lambda r:r.fulfill(content_type="text/html",body="<html></html>"), times=1)
        p.click("#mapVersion")
        ready(False)
        p.click("#mapVersion")
        p.wait_for_selector("#mapFailure")
        p.click("#mapRetry")
        ready()
        print("Failure and retry OK")
    assert not errors,errors
    browser.close()
print("PASS map integration")
