"""从指南入口检查公开问答和语言切换。所有投稿都在本地拦截，线上模式只放行本站 GET。"""
from pathlib import Path
import http.server
import threading
import sys
from urllib.parse import parse_qs
from playwright.sync_api import sync_playwright

live = "--live" in sys.argv
if live:
    host = "https://hanbinglei.github.io/H5-Kyudaiguide"
else:
    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    host = "http://127.0.0.1:" + str(server.server_port)

url = host + "/guide/?campus=ito&lang=zh"
posts, errors = [], []


def intercept(route):
    req = route.request
    if req.method == "POST" and req.url.startswith("https://script.google.com/"):
        posts.append(parse_qs(req.post_data))
        return route.fulfill(status=200, body="mock")
    if req.method == "GET" and req.url.startswith(host + "/"):
        return route.continue_()
    return route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    ctx = browser.new_context(locale="zh-CN", viewport={"width": 390, "height": 844},
                              service_workers="block")
    ctx.route("**/*", intercept)
    p = ctx.new_page()
    p.set_default_timeout(18000 if live else 6000)
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    p.goto(url + "#community")
    p.wait_for_selector(".qa-query")
    assert p.locator(".qa-item").count() == 14
    assert p.locator(".qa-item li").count() == 16
    p.click(".qa-post summary")
    p.wait_for_function('document.querySelector(".qa-post img").naturalWidth>0')
    p.click(".qa-post summary")
    p.click('[data-filter-qa="2"]')
    assert p.locator(".qa-item").count() == 9
    p.click('[data-filter-qa="3"]')
    assert p.locator(".qa-item").count() == 5
    p.click("[data-ask]")
    p.fill(".qa-form textarea", "test question (intercepted)")
    p.click(".qa-form [type=submit]")
    assert not posts
    p.check(".qa-form [type=checkbox]")
    p.click(".qa-form [type=submit]")
    p.wait_for_selector(".qa-form [role=status]:not(:empty)")
    assert len(posts)==1 and '社区提问' in posts[0]['type'][0]
    p.click('[data-filter-qa="1"]')
    p.fill(".qa-query", "洗衣")
    assert p.locator(".qa-item").count() == 1
    p.click(".qa-item>summary")
    assert "投币" in p.inner_text(".qa-item ol")
    p.click("[data-answer]")
    p.fill(".qa-item textarea", "test answer (intercepted)")
    p.check(".qa-item [type=checkbox]")
    p.click(".qa-item [type=submit]")
    p.wait_for_selector(".qa-item [role=status]:not(:empty)")
    assert len(posts)==2 and "洗衣" in posts[1]["article"][0] and "laundry" in posts[1]["detail"][0]
    p.click("[data-report-qa]")
    p.wait_for_selector("#fbMsg")
    assert "洗衣" in p.input_value("#fbArticle")
    p.evaluate("Feedback.close()")
    p.click(".qa-foot a")
    p.wait_for_selector("#articleBody h2")
    assert "campus-guide-housing" in p.url
    p.click("#btnCloseArticle")
    p.click('[data-school="ohashi"]')
    p.click(".qa-panel>summary")
    assert not p.locator(".qa-item").count()
    assert "暂无" in p.inner_text(".qa-list") or "暂时没有" in p.inner_text(".qa-list")
    p.click('[data-school="ito"]')
    p.fill("#searchInput","洗衣机")
    p.wait_for_selector(".qa-item>summary")
    p.click("#searchClear")
    print("PASS Q&A 14 topics / 16 public answers, filters, privacy, two intercepted submissions, campus scope")
    p.goto(url + "#article/guide-antifraud")
    p.wait_for_selector("#articleBody h2")
    assert p.locator("#articleBody h2").count()==13
    assert "详细复盘6" in p.inner_text("#articleBody")
    p.click("#btnCloseArticle")
    p.click('[data-id="guide-ito"]')
    p.wait_for_selector("#articleBody h2")
    assert "丝岛还是系岛" in p.inner_text("#articleBody")
    p.click("#btnCloseArticle")
    p.click('[data-id="guide-firstmonth"]')
    p.wait_for_selector("#articleBody h2")
    assert p.locator("#articleBody h2").count()==9
    p.click("#btnCloseArticle")
    print("PASS 3 updated guides")
    for lang in ["en","ja","ko","es","zh"]:
        p.select_option("#langSwitch",lang)
        if lang!="zh":
            p.wait_for_function("lang=>window.ARTICLES_BODY_I18N?.['campus-guide-entry']?.[lang]",arg=lang)
            assert p.evaluate("l=>Object.values(ARTICLES_BODY_I18N).filter(o=>o[l]).length",lang)==55
        for campus in ["ito","hospital","ohashi","chikushi"]:
            p.click('[data-school="'+campus+'"]')
            p.click('.cat-card[data-cat="1"]')
            p.wait_for_selector("#articleBody h2")
            assert '#article/campus-' in p.url
            if lang!="zh":
                assert p.locator(".cp-latest").count()==1
                p.click(".cp-latest summary")
                p.wait_for_selector(".cp-latest h2")
                assert p.inner_text("#articleBody h2:first-of-type") != p.inner_text(".cp-latest h2:first-of-type")
                p.click(".cp-latest summary")
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            p.click("#btnCloseArticle")
        print("PASS 4 campuses",lang)
    assert not errors,errors
    browser.close()

if not live:
    server.shutdown()
print("PASS public guide")
