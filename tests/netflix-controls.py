"""Offline Firefox. Run from project root, optionally with --both for the sibling extension."""
from pathlib import Path
import sys,json
from playwright.sync_api import sync_playwright

other=Path('../YT-bilingual-translator')
labels=json.loads(Path('_locales/zh-TW/messages.json').read_text(encoding='utf-8-sig'))
with sync_playwright() as pw:
    browser=pw.firefox.launch(headless=True)
    for mode in (['S','T','ST','TS'] if '--both' in sys.argv else ['S']):
        p=browser.new_page(viewport={'width':1280,'height':720})
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',lambda r:r.fulfill(content_type='text/html',body='<div class="watch-video"><video width="640" height="360"></video><button data-uia="control-flag">Flag</button></div>'))
        p.goto('https://www.netflix.com/watch/123')
        p.evaluate("""labels=>{
          const event={addListener(){}};
          window.saved={};
          window.browser={storage:{local:{get:async d=>Array.isArray(d)?{}:{...d,netflixEnabled:true,netflixDual:true},set:async d=>Object.assign(saved,d)},onChanged:event},
             runtime:{onMessage:event},i18n:{getMessage:k=>labels[k]?.message||k}};
          window.mount=()=>{
      const bar=document.createElement('div');
      bar.style.cssText='display:flex;position:absolute;bottom:0;right:0';
      bar.innerHTML='<button data-uia="control-audio-subtitle">CC</button>';
      bar.id='native-bar';
      bar.style.cssText+=';background:#242424;align-items:center;padding:12px';
      bar.innerHTML=['episodes','audio-subtitle','playback-speed'].map((name,i)=>
        '<div style="display:flex;width:98px;justify-content:center"><span style="display:flex"><button style="display:grid;place-items:center;background:none;border:0;width:56px;height:56px;padding:0" data-uia="control-'+name+'"><svg width="52" height="52" viewBox="0 0 52 52"><path fill="none" stroke="white" stroke-linejoin="round" stroke-width="4" d="'+[
          'M2 26h30v18H2Z M8 17H41V37 M16 8H50V28',
          'M4 6h44v31H38v8l-13-8H4Z M11 17h10m5 0h15M11 26h18m5 0h7',
          'M8 46A24 24 0 1 1 44 46 M26 28l11-11 M26 23a5 5 0 1 0 .01 0'
        ][i]+'"/></svg></button></span></div>').join('');

          document.querySelector('.watch-video').append(bar)
          };
          mount();
        }""",labels)
        for ext in mode:
            if ext=='S':
                p.add_script_tag(path='sites/netflix/content.js')
            else:
                p.add_style_tag(path=other/'netflix.css')
                p.add_script_tag(path=other/'netflix.js')
            p.wait_for_timeout(100)
        def check(width):
            p.wait_for_timeout(850)
            positions=p.evaluate("""()=>Array.from(document.querySelector('#native-bar').children,e=>{
              const svg=(e.shadowRoot||e).querySelector('svg');
              const r=svg.getBoundingClientRect();
              return [r.left+r.width/2,r.top+r.height/2];
            })""")
            assert len(positions)==3+len(mode),positions
            for a,b in zip(positions,positions[1:]):
                assert abs(b[0]-a[0]-width)<.5 and abs(a[1]-b[1])<.5, positions
            print(mode,width,positions,flush=True)
        check(98)
        p.locator('#native-bar').screenshot(path='demo/controls-'+mode+'.png')
        if 'S' in mode:
            gear=p.locator('.launcher')
            gear.click()
            panel=p.locator('.panel.open')
            panel.wait_for(timeout=2500)
            p.wait_for_timeout(200)
            box=panel.bounding_box()
            assert box['x']>=0 and box['y']>=0 and box['y']+box['height']<gear.bounding_box()['y']
            panel.locator('.toggle').first.click()
            assert p.evaluate('saved.skipIntro===false')
            p.keyboard.press('Escape')
            assert gear.get_attribute('aria-expanded')=='false'
        p.evaluate("""()=>{document.querySelector('#native-bar').remove();mount()}""")
        check(98)
        if 'S' in mode:
            offset=p.add_style_tag(content='[data-netflix-skipper-ui]{margin-left:39px!important;margin-right:-39px!important;top:0}')
            p.evaluate("window.dispatchEvent(new Event('resize'))")
            check(98)
            offset.evaluate('node=>node.remove()')
        p.set_viewport_size({'width':420,'height':460})
        p.evaluate("""()=>{for(const e of document.querySelectorAll('#native-bar > div'))e.style.width='64px';
          for(const svg of document.querySelectorAll('#native-bar button[data-uia] svg'))svg.style.width=svg.style.height='34px'}""")
        check(64)
        if 'S' in mode:
            gear.click()
            p.wait_for_timeout(200)
            box=panel.bounding_box()
            assert box['x']>=0 and box['x']+box['width']<=420 and box['y']>=0,box
            p.mouse.click(2,2)
            assert gear.get_attribute('aria-expanded')=='false'
        assert not errors,errors
        p.close()
    browser.close()
