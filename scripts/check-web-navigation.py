"""Verify desktop navigation stays distinct while switching reader sections."""
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

output=Path(tempfile.mkdtemp(prefix='shalom-web-nav-'))
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in [1050,1280,1440]:
        context=browser.new_context(viewport={'width':width,'height':900})
        page=context.new_page()
        page.goto('http://localhost:3700')
        nav=page.get_by_role('navigation',name='Navegación principal')
        for name in ['Biblia','Guardados','Inicio']:
            expect(nav.locator('.app-only-nav-item:visible')).to_have_count(0)
            expect(nav.locator('.web-only-nav-item:visible')).to_have_count(4)
            link=nav.get_by_role('link',name=name,exact=True)
            link.click()
            expect(nav.get_by_role('link',name=name,exact=True)).to_have_attribute('aria-current','page')
            expect(nav.locator('.app-only-nav-item:visible')).to_have_count(0)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        header=page.locator('.readerheader').bounding_box()
        nav_box=nav.bounding_box()
        actions=page.locator('.reader-header-actions').bounding_box()
        assert nav_box['y']>=header['y'] and nav_box['y']+nav_box['height']<=header['y']+header['height']
        assert nav_box['x']+nav_box['width']<=actions['x']
        page.screenshot(path=str(output/f'web-{width}.png'))
        nav.get_by_role('link',name='Iniciar sesión').click()
        expect(page).to_have_url(__import__('re').compile('/ingresar'))
        context.close()
    for installed in [False,True]:
        context=browser.new_context(viewport={'width':360,'height':800})
        if installed:
            context.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
        page=context.new_page()
        page.goto('http://localhost:3700')
        expect(page.locator('.app-launch-screen')).to_have_count(0)
        nav=page.get_by_role('navigation',name='Navegación principal')
        expect(nav.locator('.web-only-nav-item:visible')).to_have_count(0)
        nav.get_by_role('button',name='Biblia',exact=True).click()
        expect(page.locator('.bible-compact-selectors')).to_be_visible()
        assert nav.bounding_box()['y']>600
        context.close()
    browser.close()
print(f'PASS: desktop links remain after clicks; mobile dock preserved. Screenshots: {output}')
