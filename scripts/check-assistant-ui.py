"""Assistant interaction checks. Repeated cases mock the AI API; --live-once allows one real completion."""
import argparse
import asyncio
import json
import os
from pathlib import Path
from time import monotonic
from playwright.async_api import async_playwright, expect

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3000")
OUT = Path(os.environ.get("ASSISTANT_AUDIT_DIR", "/tmp/zorgkompas-ai-audit"))
OUT.mkdir(parents=True, exist_ok=True)
TOKEN = "v1." + "a" * 32 + ".1893456000000." + "b" * 64
MOCK_TEXT = "Voor aanmelden begint u met contact. Daarna wordt samen afgestemd wat nodig is. Bekijk de publieke aanmeldpagina."

async def open_assistant(page):
    await page.goto(BASE + "/", wait_until="domcontentloaded")
    await expect(page.locator(".zk-assistant-launcher")).to_be_visible(timeout=20000)
    if await page.locator(".zk-cookie-banner").is_visible():
        await page.locator(".zk-cookie-banner").get_by_role("button", name="Begrepen", exact=True).click()
        await expect(page.locator(".zk-cookie-banner")).to_have_count(0)
    await page.locator(".zk-assistant-launcher").click(timeout=20000)
    await expect(page.locator(".zk-assistant-mode-choice")).to_be_visible()

async def choose_ai(page):
    if await page.locator(".zk-assistant-mode-choice").count() == 0:
        await page.locator(".zk-assistant-mode-btn").click()
    await page.get_by_role("button", name="Gebruik AI", exact=True).click()
    await expect(page.locator(".zk-assistant-root")).to_have_attribute("data-assistant-mode", "ai")

async def send(page, question):
    await page.locator(".zk-assistant-input").fill(question)
    await page.locator(".zk-assistant-send").click()

async def settled(page):
    await expect(page.locator(".zk-assistant-typing")).to_have_count(0, timeout=30000)
    await expect(page.locator(".zk-assistant-input")).to_be_enabled()

async def repeated_case(browser_type, viewport, label):
    browser = await browser_type.launch()
    context = await browser.new_context(viewport=viewport, reduced_motion="reduce")
    page = await context.new_page()
    state = {"kind": "ai", "delay": 0, "remaining": 9, "redact": False}
    requests = []
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    async def mock(route):
        if "createSession" in route.request.url:
            data = {"sessionToken": TOKEN}
        else:
            request = json.loads(route.request.post_data or "{}")
            requests.append(request.get("json", request))
            kind, delay, remaining, redact = state["kind"], state["delay"], state["remaining"], state["redact"]
            if delay:
                await asyncio.sleep(delay)
            data = {"kind": kind, "language": "nl", "text": MOCK_TEXT if kind == "ai" else "AI is tijdelijk niet beschikbaar. Gebruik de lokale informatie.",
                    "links": [{"href": "/aanmelden", "label": "Aanmelden"}], "suggestions": ["Kun je dat in drie stappen uitleggen?"],
                    "remaining": remaining, "redactUserMessage": redact}
        try:
            await route.fulfill(status=200, content_type="application/json", body=json.dumps({"result": {"data": {"json": data}}}))
        except Exception:
            pass  # A request intentionally cancelled by withdrawal may already be closed.
    await page.route("**/api/trpc/system.assistant.*", mock)
    try:
        await open_assistant(page)
        assert len(requests) == 0
        await page.get_by_role("button", name="Blijf lokaal", exact=True).click()
        started = monotonic()
        await send(page, "Hoe werkt aanmelden?")
        await expect(page.locator(".zk-assistant-conversation .zk-assistant-msg--bot")).to_have_count(1)
        assert monotonic() - started < 2.5
        assert len(requests) == 0
        await choose_ai(page)
        await send(page, "Hoe werkt aanmelden?")
        await expect(page.locator(".zk-assistant-answer-origin").first).to_have_text("AI-antwoord")
        await settled(page)
        assert len(requests) == 1 and requests[0]["consent"] is True
        assert len(requests[0]["messages"]) == 1
        await expect(page.locator('.zk-assistant-conversation a[href="/aanmelden"]')).to_have_count(1)
        assert MOCK_TEXT not in (await page.evaluate("JSON.stringify(sessionStorage)"))
        await page.locator(".zk-assistant-suggestion-btn").first.click()
        await expect(page.locator(".zk-assistant-conversation .zk-assistant-msg--bot")).to_have_count(2)
        await settled(page)
        assert len(requests) == 2 and len(requests[-1]["messages"]) == 3
        assert requests[-1]["messages"][1]["role"] == "assistant"
        await send(page, "Mijn BSN is 123456789")
        await expect(page.locator(".zk-assistant-bubble--guardrail")).to_have_count(1)
        assert len(requests) == 2
        assert "123456789" not in await page.locator(".zk-assistant-conversation").inner_text()
        state["delay"] = 0.8
        await send(page, "Wat is ambulante begeleiding?")
        await expect(page.locator(".zk-assistant-typing")).to_be_visible()
        await page.locator(".zk-assistant-mode-btn").click()
        await asyncio.sleep(1.1)
        await expect(page.locator(".zk-assistant-root")).to_have_attribute("data-assistant-mode", "local")
        await expect(page.locator(".zk-assistant-conversation .zk-assistant-msg")).to_have_count(0)
        await choose_ai(page)
        state.update(kind="unavailable", delay=0, remaining=8)
        await send(page, "Hoe werkt aanmelden?")
        await expect(page.locator(".zk-assistant-request-error")).to_be_visible()
        await expect(page.locator(".zk-assistant-input")).to_have_value("Hoe werkt aanmelden?")
        before_retry = len(requests)
        await asyncio.sleep(0.4)
        assert len(requests) == before_retry
        state["kind"] = "ai"
        await page.get_by_role("button", name="Probeer AI opnieuw", exact=True).click()
        await expect(page.locator(".zk-assistant-request-error")).to_have_count(0)
        await settled(page)
        assert len(requests) == before_retry + 1
        await expect(page.locator(".zk-assistant-conversation .zk-assistant-msg--user")).to_have_count(1)
        state.update(kind="guardrail", redact=True)
        await send(page, "Welke vervolgstap bedoel je?")
        await expect(page.locator(".zk-assistant-conversation .zk-assistant-msg--user")).to_have_count(1)
        await settled(page)
        state.update(kind="ai", redact=False, remaining=7)
        await send(page, "Hoe werkt aanmelden?")
        await settled(page)
        assert len(requests[-1]["messages"]) == 1, "Server redaction must erase older AI context"
        state["remaining"] = 0
        await send(page, "Wat zijn de woonlocaties?")
        await expect(page.locator(".zk-assistant-quota")).to_contain_text("0 van 10")
        await settled(page)
        before_limit = len(requests)
        await page.locator(".zk-assistant-input").fill("Nog een vraag")
        await expect(page.locator(".zk-assistant-send")).to_be_disabled()
        assert len(requests) == before_limit
        await page.locator(".zk-assistant-mode-btn").click()
        await page.locator(".zk-assistant-mode-btn").click()
        await expect(page.locator(".zk-assistant-mode-choice")).to_be_visible()
        box = await page.locator(".zk-assistant-panel").bounding_box()
        assert box and box["x"] >= -1 and box["x"] + box["width"] <= viewport["width"] + 1
        for index, lang in enumerate(["nl", "en", "ar", "tr"]):
            await page.locator(".zk-assistant-lang-btn").nth(index).click()
            await expect(page.locator(".zk-assistant-panel")).to_have_attribute("lang", lang)
            await expect(page.locator(".zk-assistant-mode-choice-actions button")).to_have_count(2)
        await page.locator(".zk-assistant-lang-btn").first.click()
        logos = page.locator('.zk-assistant-panel img[src="/assistant/ai-assistant-logo.png"]')
        await expect(logos).to_have_count(1)
        assert await logos.evaluate("img => img.complete && img.naturalWidth === 256")
        await page.screenshot(path=str(OUT / (label + "-choice.png")))
        await page.keyboard.press("Escape")
        await expect(page.locator(".zk-assistant-panel")).to_have_count(0)
        assert not errors, errors
        return {"case": label, "passed": True, "mocked_chat_requests": len(requests), "real_model_calls": 0}
    finally:
        await context.close()
        await browser.close()

async def live_once(playwright):
    receipt = OUT / "live-once.json"
    if receipt.exists():
        raise RuntimeError("A live attempt has already been recorded; do not repeat it.")
    receipt.write_text(json.dumps({"state": "started", "maximum_real_completions": 1}))
    browser = await playwright.chromium.launch()
    page = await browser.new_page(viewport={"width": 1280, "height": 900})
    count = 0
    async def prefix_then_live(route):
        nonlocal count
        count += 1
        if count == 1:
            data = {"kind": "ai", "language": "nl", "text": MOCK_TEXT,
                    "links": [{"href": "/aanmelden", "label": "Aanmelden"}], "remaining": 10}
            await route.fulfill(status=200, content_type="application/json", body=json.dumps({"result": {"data": {"json": data}}}))
        elif count == 2:
            await route.continue_()
        else:
            await route.abort()
            raise RuntimeError("Live completion cap exceeded")
    await page.route("**/api/trpc/system.assistant.chat", prefix_then_live)
    try:
        await open_assistant(page)
        await choose_ai(page)
        await send(page, "Hoe werkt aanmelden?")
        await expect(page.locator(".zk-assistant-answer-origin")).to_have_count(1)
        await settled(page)
        async with page.expect_response(lambda response: "system.assistant.chat" in response.url, timeout=30000) as pending:
            await send(page, "Kun je dat in drie stappen uitleggen?")
        response = await pending.value
        payload = await response.json()
        reply = payload.get("result", {}).get("data", {}).get("json", {})
        await settled(page)
        result = {"state": "finished", "real_model_calls": count - 1, "controlled_prefix": "mocked public-information turn",
                  "http_status": response.status, "kind": reply.get("kind"), "remaining": reply.get("remaining"),
                  "answer_characters": len(reply.get("text", "")), "source_links": [link["href"] for link in reply.get("links", [])],
                  "passed": reply.get("kind") == "ai" and bool(reply.get("text")) and bool(reply.get("links"))}
        receipt.write_text(json.dumps(result, indent=2))
        await page.screenshot(path=str(OUT / "live-once-desktop.png"))
        print(json.dumps(result))
        assert count == 2 and result["passed"], "Live app integration did not produce a verified AI reply; stop here without retry."
    finally:
        await browser.close()

async def main(live):
    async with async_playwright() as p:
        if live:
            await live_once(p)
        else:
            results = []
            for name in ["chromium", "webkit", "firefox"]:
                for viewport in [{"width": 1280, "height": 900}, {"width": 390, "height": 844}]:
                    label = name + ("-mobile" if viewport["width"] < 640 else "-desktop")
                    print("Checking " + label, flush=True)
                    results.append(await repeated_case(getattr(p, name), viewport, label))
            (OUT / "ui-mocked.json").write_text(json.dumps(results, indent=2))
            print(json.dumps(results))

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--live-once", action="store_true")
    asyncio.run(main(parser.parse_args().live_once))
