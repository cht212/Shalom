"""Read-only home layout checks against a local server."""
import json
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

output = Path(tempfile.mkdtemp(prefix='shalom-home-'))
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height, installed in [(360, 716, True), (375, 812, False), (768, 1024, False), (1280, 800, False), (1920, 910, False)]:
        context = browser.new_context(viewport={'width': width, 'height': height})
        if installed:
            context.add_init_script("Object.defineProperty(navigator, 'standalone', {value: true})")
        page = context.new_page()
        page.goto('http://localhost:3700')
        page.locator('.home-verse q').wait_for()
        page.locator('.app-launch-screen').wait_for(state='detached')
        page.screenshot(path=str(output / f'home-{width}-{installed}.png'))
        card = page.locator('.home-verse').bounding_box()
        nav = page.locator('.reader-nav-shell').bounding_box()
        print(json.dumps({'width': width, 'installed': installed, 'card': card, 'nav': nav, 'overflow': page.evaluate('document.documentElement.scrollWidth > innerWidth'), 'launchScreens': page.locator('.app-launch-screen').count()}))
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
        assert page.locator('.app-launch-screen').count() == 0
        locations = page.locator('.home-locations a')
        assert locations.count() == 3
        assert locations.nth(0).get_attribute('href') == 'https://www.google.com/maps?q=-12.2319599,-76.9492236&z=17&hl=es'
        assert locations.nth(1).get_attribute('href') == 'https://www.google.com/maps/search/Pacha%20Eventos/@-12.20736623,-76.95069487,17z?hl=es'
        assert locations.nth(2).get_attribute('href') == 'https://www.google.com/maps?q=-12.204840660095215,-76.93882751464844&z=17&hl=es'
        if installed and nav:
            assert card['y'] + card['height'] <= nav['y'], 'Daily card overlaps navigation'
        context.close()
    context = browser.new_context()
    page = context.new_page()
    for private_path in ['/panel', '/perfil', '/panel?tab=cuentas']:
        page.goto('http://localhost:3700' + private_path)
        assert '/ingresar?' in page.url, 'Private page must require a session'
    for endpoint in ['/api/data', '/api/profile', '/api/devotions', '/api/report-workflow']:
        assert context.request.get('http://localhost:3700' + endpoint).status == 401
    context.close()
    browser.close()
print(f'Screenshots: {output}')
