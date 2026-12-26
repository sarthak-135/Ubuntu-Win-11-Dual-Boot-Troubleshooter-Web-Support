"""Run from the project root with python tests/regression.py after installing Playwright."""

import os
from pathlib import Path

from playwright.sync_api import sync_playwright

GUID = "01234567-89ab-cdef-0123-456789abcdef"
HD = f"HD(1,GPT,{GUID},0x800,0x100000)"
EFI = rf"""BootCurrent: 0000
BootOrder: 0001,0000
Boot0000* ubuntu {HD}/File(\EFI\ubuntu\shimx64.efi)
Boot0001* Windows Boot Manager {HD}/File(\EFI\Microsoft\Boot\bootmgfw.efi)"""
LISTING = f"""/boot/efi /dev/test1 vfat
/dev/test1 {GUID}
-rwx------ 1 root root 10 Jan 1 2026 /boot/efi/EFI/ubuntu/shimx64.efi
-rwx------ 1 root root 10 Jan 1 2026 /boot/efi/EFI/ubuntu/grubx64.efi
-rwx------ 1 root root 10 Jan 1 2026 /boot/efi/EFI/Microsoft/Boot/bootmgfw.efi"""


def check_gate(page):
    run = page.evaluate
    run("""([efi,listing]) => Object.assign(d, {
        efi, listing, mode:'UEFI', secure:'Enabled', lock:'Fully decrypted',
        access:'Installed Ubuntu desktop', desired:'Ubuntu', sym:symptoms[0],
        f9:'Listed and boots Ubuntu', files:'shimx64.efi and grubx64.efi present',
        o2_0:'Passed', o2_1:'Passed', r2_0:'Ubuntu desktop', r2_1:'Windows sign-in'
    })""", [EFI, LISTING])
    assert not run("blocked()"), run("gateReasons()")
    for snapshot in [EFI + "\nBootOrder: 0000", EFI.replace("0001,0000", "0001,0001"),
                     EFI.replace("0001,0000", "ABCD"), EFI + "\npermission denied"]:
        assert run("raw => parseEFI(raw).issues.length > 0", snapshot)
    for change in [
        {"efi": EFI + "\nBootNext: 0001"}, {"efi": EFI.replace("0000*", "0000")},
        {"efi": EFI.replace("bootmgfw.efi", "shimx64.efi")},
        {"listing": LISTING.replace(GUID, "abcdef")}, {"listing": ""},
        {"f9": "Missing"}, {"desired": "Windows"}, {"grub": "Rescue prompt"},
        {"lock": "Unknown"}, {"o1_0": "Blocked"}, {"o1_0": "Failed"},
        {"o2_1": "Not applicable"}, {"r2_0": " "}, {"r2_1": "Windows failed"},
    ]:
        assert run("""patch => {
            const original = d
            d = {...original, ...patch}
            try { return blocked() } finally { d = original }
        }""", change), change
    run("d.readyV2=true; go(0,2)")
    page.locator('[data-key="efi"]').fill(EFI + "\nBootNext: 0001")
    assert run("!d.readyV2 && !verifiedBoots() && blocked()")


def check_routes(page):
    for access in ["GRUB only", "Ubuntu live USB only", "Neither system accessible"]:
        page.evaluate("value => {d.access=value; go(1,preferred())}", access)
        assert page.locator("article h2").inner_text() == "Limited access"
        assert page.locator("article code").count() == 0
    page.evaluate("d.access='Windows desktop'; go(1,preferred())")
    assert "efibootmgr" not in page.locator("article").inner_text()


def check_storage(page):
    for raw in ["{", "null", '{"images":[42]}', '{"version":999}']:
        page.evaluate("value => localStorage.bootpath=value", raw)
        page.reload()
        assert page.evaluate("storageLocked && blocked() && !save()")
        assert page.evaluate("localStorage.bootpath") == raw
    page.evaluate("""localStorage.bootpath=JSON.stringify({
        notes:'test', done:[1,1], readyV2:true, keyVerified:true
    })""")
    page.reload()
    assert page.evaluate("d.notes==='test' && d.done.length===1 && !d.readyV2 && !d.keyVerified")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(error))
        page.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri())
        check_gate(page)
        check_routes(page)
        check_storage(page)
        assert not errors, errors
        browser.close()
        print("Bootpath regression checks passed")
