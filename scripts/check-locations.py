"""Check the public locations page and real Google Maps embed requests."""
import tempfile
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright,expect

output=Path(tempfile.mkdtemp(prefix='shalom-locations-'))
coordinates=['-12.2319599,-76.9492236','-12.20736623,-76.95069487','-12.204840660095215,-76.93882751464844']
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width,height in [(1280,900),(360,800)]:
        context=browser.new_context(viewport={'width':width,'height':height})
        page=context.new_page()
        statuses=[]
        page.on('response',lambda response:statuses.append(response.status) if 'google.com/maps?' in response.url and response.request.resource_type=='document' else None)
        page.goto('http://localhost:3700/sedes',wait_until='domcontentloaded')
        expect(page.get_by_role('heading',level=1)).to_have_text('Un lugar para encontrarnos.')
        maps=page.locator('iframe')
        expect(maps).to_have_count(3)
        for i in range(3):
            params=parse_qs(urlparse(maps.nth(i).get_attribute('src')).query)
            assert params['q']==[coordinates[i]] and params['output']==['embed']
            assert maps.nth(i).get_attribute('title').startswith('Mapa de Sede')
        expect(page.get_by_role('link',name='Abrir en Google Maps')).to_have_count(3)
        page.get_by_role('navigation',name='Elegir sede').get_by_role('link',name='Sector 1',exact=True).click()
        expect(page.locator('#sector-1')).to_be_in_viewport()
        page.get_by_role('navigation',name='Elegir sede').get_by_role('link',name='La Encantada',exact=True).click()
        expect(page.locator('#la-encantada')).to_be_in_viewport()
        page.wait_for_timeout(1500)
        page.screenshot(path=str(output/f'locations-{width}.png'))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print(f'{width}px: Google Maps document responses: {statuses}')
        context.close()
    browser.close()
print(f'PASS: standalone page, maps, location links, coordinates and responsive layout. Screenshots: {output}')
