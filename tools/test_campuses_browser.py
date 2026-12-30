"""本地临时 HTTP 服务 + Chromium。禁止请求本站之外的资源。"""
import http.server
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    ctx=browser.new_context(locale='zh-CN',viewport={'width':390,'height':844})
    ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith((base+'/','file:','data:')) else r.abort())
    p=ctx.new_page()
    p.set_default_timeout(4500)
    def error(e):
        print('ERROR',e.stack[:500])
        errors.append(str(e))
    p.on('pageerror',error)
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.goto(base+'/guide/')
    p.wait_for_selector('#campusTools button')
    p.evaluate("navigator.serviceWorker.ready")
    p.click('.tour-skip')
    def check_width():
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.url
    check_width()
    count=0
    for c in ['hospital','ohashi','chikushi','ito']:
        p.click(f'[data-school="{c}"]')
        assert p.locator('.cat-card').count()==(15 if c=='ito' else 12)
        p.click('[data-panel="4"]')
        seen=set()
        for i in range(9):
            p.click(f'[data-group="{i}"]')
            seen.update(p.locator('#campusTools .cp-row').evaluate_all('(as)=>as.map(a=>a.hash)'))
        expected=p.evaluate("CampusData.rows.filter(r=>!r.sub&&r.campus===Campus.school()).map(r=>'#article/'+r.id+(r.sec?'?sec='+r.sec:''))")
        assert seen==set(expected),c
        count+=len(seen)
        p.locator('#campusTools .cp-row').first.click()
        p.wait_for_selector('#articleBody h2')
        assert c in p.url or c=='ito'
        p.click('#btnCloseArticle')
        p.wait_for_selector('#campusTools button')
        p.click('[data-panel="5"]')
        assert p.locator('.cp-date input').count()==1
        check_width()
        p.click('[data-panel="6"]')
        assert p.locator('.cp-box details').count()>0
        check_width()
        p.click('[data-panel="7"]')
        p.locator('[data-task]').first.check()
        p.click('[data-panel="7"]')
        p.click('[data-panel="7"]')
        assert p.locator('[data-task]').first.is_checked()
        p.click('[data-panel="7"]')
        p.fill('#searchInput','１１９')
        p.wait_for_selector('.cp-emergency')
        assert '092-471-0099' in p.inner_text('.cp-emergency')
        p.fill('#searchInput','1190')
        p.wait_for_selector('.cp-emergency',state='detached')
        p.click('#searchClear')
        p.click('.cat-card[data-cat="1"]')
        p.wait_for_selector('#articleBody h2')
        assert 'campus-' in p.url
        p.click('#btnCloseArticle')
        p.wait_for_selector('#campusTools button')
        print(c,len(seen),'directory, search, checklist OK')
    assert count==284
    p.click('.cat-card[data-cat="1"]')
    p.wait_for_selector('.cp-quick a')
    assert p.locator('.cp-quick a').count()==6
    p.locator('.cp-quick a').first.click()
    p.wait_for_timeout(350)
    assert '?sec=' in p.url
    p.click('.cp-review summary')
    p.locator('[data-review]').first.click()
    p.wait_for_selector('#fbMsg')
    p.evaluate('window.Feedback.close()')
    p.click('#btnCloseArticle')
    p.wait_for_selector('#campusTools button')
    p.fill('#searchInput','自転車保険')
    p.wait_for_selector('.cp-row')
    p.locator('.cp-row').filter(has_text='自行车保险、购车').first.click()
    p.wait_for_selector('#articleBody h2')
    p.wait_for_timeout(450)
    print('anchor',p.url)
    assert '800 円' in p.inner_text('#articleBody')
    assert p.evaluate("Math.abs(document.querySelector('[data-blk=\"'+location.hash.split('sec=')[1]+'\"]').getBoundingClientRect().top)<180")
    p.click('#btnCloseArticle')
    p.click('#searchClear')
    p.click('[data-panel="5"]')
    p.fill('.cp-date input','2026-12-09')
    p.locator('.cp-box summary').first.click()
    assert '炸鸡' in p.inner_text('.cp-box')
    p.fill('.cp-date input','2028-02-01')
    assert '当日未收录' in p.inner_text('.cp-box')
    p.click('[data-panel="6"]')
    p.fill('.cp-date input','2026-12-30')
    assert '休馆' in p.inner_text('.cp-box')
    assert '已到复核期限' in p.inner_text('.cp-box')
    p.fill('.cp-date input','2026-12-09')
    assert '08:00' in p.inner_text('.cp-box')
    p.click('[data-panel="6"]')
    for lang in ['ja','en','ko','es','zh']:
        p.select_option('#langSwitch',lang)
        p.click('.cat-card[data-cat="6"]')
        p.wait_for_selector('#articleBody h2')
        if lang!='zh':
            p.wait_for_function('!!window.ARTICLES_BODY_I18N')
            assert p.locator('.cp-latest').count()==1
        p.click('#btnCloseArticle')
        p.wait_for_selector('#campusTools button')
        check_width()
    print('5 languages OK')
    p.set_viewport_size({'width':1280,'height':850})
    for c in ['ito','hospital','ohashi','chikushi']:
        p.click(f'[data-school="{c}"]')
        p.click('[data-panel="4"]')
        check_width()
        p.click('[data-panel="4"]')
    p.set_viewport_size({'width':390,'height':844})
    p.click('[data-school="ohashi"]')
    p.click('#tabMap')
    frame=p.frame_locator('#mapFrame')
    frame.locator('#dataload').wait_for(state='detached')
    p.wait_for_function("document.getElementById('mapFrame').contentWindow?.searchCampusMap")
    assert 'campus=ohashi' in p.locator('#mapFrame').get_attribute('src')
    p.click('#tabGuide')
    ctx.set_offline(True)
    p.reload()
    p.click('[data-school="chikushi"]')
    p.click('.cat-card[data-cat="9"]')
    p.wait_for_selector('#articleBody h2')
    assert '筑紫' in p.inner_text('#articleBody')
    ctx.set_offline(False)
    print('iframe and offline guide OK')
    for offline in [False,True]:
        url=Path('dist/kyudaimap-offline.html').resolve().as_uri() if offline else base+'/h5-mvp/app.html'
        ctx.set_offline(offline)
        for c,n,q in [('hospital',1203,'医学部'),('ohashi',463,'デザイン'),('chikushi',73,'图书馆'),('ito',3764,'2304')]:
            p.goto(url+'?campus='+c)
            p.wait_for_function("typeof buildings!=='undefined' && buildings.length>0 && !!rankedPlaces")
            assert p.evaluate('buildings.length')==n
            assert p.evaluate('''() => {const [a,b]=graph.edges[0];return routeBetween(graph.nodes[a],graph.nodes[b]).dist>0}''')
            p.fill('#q',q)
            p.wait_for_timeout(240)
            print('offline' if offline else 'web',c,p.inner_text('#results')[:56])
            assert p.evaluate('(q)=>searchAll(q).some(r=>!r.fuzzy)',q)
            p.evaluate('(q)=>gotoResult(searchAll(q).find(r=>!r.fuzzy))',q)
            p.wait_for_selector('.leaflet-popup')
            if c=='ito':
                result=p.evaluate("""()=>{
                  tokyoNow=()=>({iso:'2026-12-30',min:1369,wd:3});
                  const b=busTimesAt('九大学研都市駅');
                  return [b.special,b.campus.some(x=>x.code==='1H'&&x.at===1370),b.campus.some(x=>x.line.id.startsWith('gakuen'))];
                }""")
                assert result==[True,True,False],result
    browser.close()
server.shutdown()
assert not errors,errors
print('PASS 284 directory links, 4 campuses, 5 languages, online and offline maps')
