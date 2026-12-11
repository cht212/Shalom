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
        expect(page.locator('.reader-header-search')).not_to_be_visible()
        for name in ['Biblia','Sedes','Anuncios','Nuestra iglesia']:
            expect(nav.locator('.app-only-nav-item:visible')).to_have_count(0)
            expect(nav.locator('.web-only-nav-item:visible')).to_have_count(4)
            link=nav.get_by_role('link',name=name,exact=True)
            link.click()
            if name=='Biblia':
                expect(nav.get_by_role('link',name=name,exact=True)).to_have_attribute('aria-current','page')
                expect(page.locator('.reader-header-search')).to_be_visible()
            elif name=='Sedes':
                expect(page).to_have_url('http://localhost:3700/sedes')
                expect(page.get_by_role('heading',name='Un lugar para encontrarnos.')).to_be_visible()
                expect(nav.get_by_role('link',name='Sedes',exact=True)).to_have_attribute('aria-current','page')
                expect(page.locator('iframe')).to_have_count(3)
            else:
                expect(page.locator('.reader-header-search')).not_to_be_visible()
                target={'Sedes':'sedes','Anuncios':'anuncios','Nuestra iglesia':'iglesia'}[name]
                expect(page.locator('#'+target)).to_be_in_viewport()
            expect(nav.locator('.app-only-nav-item:visible')).to_have_count(0)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        header=page.locator('.readerheader').bounding_box()
        nav_box=nav.bounding_box()
        actions=page.locator('.reader-header-actions').bounding_box()
        assert nav_box['y']>=header['y'] and nav_box['y']+nav_box['height']<=header['y']+header['height']
        assert nav_box['x']+nav_box['width']<=actions['x']
        page.screenshot(path=str(output/f'web-{width}.png'))
        page.get_by_role('link',name='Mi Shalom',exact=True).click()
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
