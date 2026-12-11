"""Inspect the server-rendered splash, then verify normal startup exits it."""
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

output=Path(tempfile.mkdtemp(prefix='shalom-launch-'))
with sync_playwright() as p:
    browser=p.chromium.launch()
    # Freeze the SSR state without hydration to inspect the real startup CSS.
    context=browser.new_context(viewport={'width':360,'height':800},java_script_enabled=False,device_scale_factor=2)
    page=context.new_page()
    page.goto('http://localhost:3701')
    page.evaluate("document.documentElement.dataset.appMode='standalone'")
    expect(page.locator('.app-launch-screen')).to_be_visible()
    assert page.locator('.app-launch-content img').bounding_box()['width']==84
    assert page.locator('.app-launch-bar').bounding_box()['width']==112
    page.screenshot(path=str(output/'launch-mobile.png'))
    page.evaluate("document.documentElement.dataset.appMode='web'")
    expect(page.locator('.app-launch-screen')).to_be_hidden()
    context.close()
    context=browser.new_context(viewport={'width':360,'height':800},reduced_motion='reduce')
    context.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
    page=context.new_page()
    page.goto('http://localhost:3701')
    expect(page.locator('.app-launch-screen')).to_have_count(0)
    expect(page.locator('.home-verse q')).to_be_visible()
    page.reload()
    expect(page.locator('.app-launch-screen')).to_have_count(0)
    context.close()
    browser.close()
print(f'PASS: 84px symbol, loading bar, web hidden, installed startup and reload. Screenshot: {output}')
