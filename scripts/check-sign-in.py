"""Mock login responses to verify slow/offline states without real credentials."""
import asyncio
import json
import tempfile
from pathlib import Path
from playwright.async_api import async_playwright, expect

async def main():
    output=Path(tempfile.mkdtemp(prefix='shalom-login-'))
    async with async_playwright() as p:
        browser=await p.chromium.launch()
        context=await browser.new_context(viewport={'width':360,'height':800})
        page=await context.new_page()
        await page.route('**/api/session',lambda route:route.fulfill(json={'actor':None}))
        gates=[asyncio.Event(),asyncio.Event()]
        calls=[]
        async def login(route):
            index=len(calls)
            calls.append(route.request)
            if index==2:
                await route.fulfill(json={'ok':True})
                return
            await gates[index].wait()
            try:
                await route.fulfill(status=401,content_type='application/json',body=json.dumps({'error':'Usuario o contraseña incorrectos.'}))
            except Exception:
                pass # The second mocked request is intentionally aborted by timeout.
        await page.route('**/api/auth/login',login)
        await page.clock.install()
        await page.goto('http://localhost:3700/ingresar')
        await expect(page.get_by_role('status',name='Dispositivo en línea')).to_be_visible()
        await page.get_by_label('Usuario',exact=True).fill('mock.user')
        await page.get_by_label('Contraseña',exact=True).fill('mock-password')
        await page.get_by_role('button',name='Entrar',exact=True).click()
        submit=page.locator('.login-submit')
        await expect(submit).to_have_text('Conectando…')
        await expect(submit).to_be_disabled()
        await page.locator('.loginform form').evaluate('(form)=>form.requestSubmit()')
        await page.clock.run_for(8500)
        assert len(calls)==1
        await expect(page.locator('.login-progress')).to_contain_text('está tardando')
        await page.screenshot(path=str(output/'connecting-mobile.png'))
        gates[0].set()
        await expect(page.locator('.loginform [role=alert]')).to_contain_text('Usuario o contraseña incorrectos')
        await expect(submit).to_be_enabled()
        await submit.click()
        await expect(submit).to_be_disabled()
        await page.clock.run_for(31000)
        await expect(page.locator('.loginform [role=alert]')).to_contain_text('tardó demasiado')
        await expect(submit).to_be_enabled()
        gates[1].set()
        await context.set_offline(True)
        await expect(page.get_by_role('status',name='Dispositivo sin conexión')).to_be_visible()
        await expect(submit).to_be_disabled()
        await context.set_offline(False)
        await expect(submit).to_be_enabled()
        await page.goto('http://localhost:3700/ingresar?return_to=https://example.invalid')
        await page.get_by_label('Usuario',exact=True).fill('mock.user')
        await page.get_by_label('Contraseña',exact=True).fill('mock-password')
        await page.get_by_role('button',name='Entrar',exact=True).click()
        await expect(page).to_have_url('http://localhost:3700/')
        await context.close()
        await browser.close()
    print(f'PASS: loading, delayed response, duplicate prevention, error, timeout and offline recovery. Screenshot: {output}')

asyncio.run(main())
