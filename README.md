# Bootpath | Ubuntu and Windows 11 dual-boot troubleshooter

Bootpath is a simple web guide for troubleshooting Ubuntu 24.04 LTS and Windows 11 on an HP OMEN 16. It helps you distinguish a missing firmware entry from a GRUB error or a black screen after GRUB.

![Illustration of a laptop with a terminal prompt](laptop.svg)

## Run locally

Download the repository as a ZIP, extract it and open `index.html` in a browser. Keep `app.js` and `laptop.svg` in the same folder. No build or installation is required.

For consistent browser storage, you can also run a local server from the project folder with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000) in the same browser each time.

## Project files

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Page structure, styles and help dialog |
| [app.js](app.js) | Boot entry parsing, recovery steps, browser storage and report export |
| [laptop.svg](laptop.svg) | Laptop illustration |

## Before you restart

Back up important files to another device and check that you can read the backup. Photograph the original firmware order privately. On Windows check the OS volume with `manage-bde -status C:`. Protection Off alone can mean encryption is suspended. Choose Fully decrypted only if the conversion status confirms it. If encrypted, verify that you can retrieve the matching recovery key privately from another device. If encryption is unknown, conversion is in progress or the key is unavailable, stop before boot tests or changes.

## Choose a recovery route

1. Under **Diagnose**, select the current symptom, the system you can actually reach and your intended default. If Windows is your preferred default, starting there may be expected.
2. Under **Recovery**, use only the checks available in that environment. Windows users can record Windows observations. Only an installed Ubuntu desktop or TTY can provide current Ubuntu evidence. With GRUB alone, a live USB or neither system accessible, record symptoms and seek help. A live USB can show different mounts and boot entries.
3. If installed Ubuntu is available, paste one complete current `sudo efibootmgr -v` result and the matching mount, partition and file checks. Use **Save current snapshot** before changes and again after a distinct observation. History is for comparison only. If a tool is missing, access is denied or output conflicts, mark the step Blocked and stop.
4. Record each outcome and observation. A successful command does not verify an OS boot. After the safety checks, use the HP startup menu (typically Esc then F9) for separate one-time boots of the intended installed Ubuntu and original Windows Boot Manager. Record both results. A rescue prompt or black screen after GRUB needs its own diagnosis.
5. On **Summary**, review outstanding steps. To check persistence after an approved change, power off before removing external boot media. Compare two cold starts and a normal restart without F9 against your intended default.

## Limits and rollback

Bootpath evaluates your entries locally. It cannot inspect disks, verify backups, perform repairs or guarantee bootability. Optional order guidance is limited to a UEFI system starting Windows first when Ubuntu is desired. Both verified active GPT entries must use the expected loaders on the same mounted EFI partition. Legacy boot, multiple EFI partitions, custom loader paths, duplicate entries, BootNext and missing disks require individual review.

Only consider the optional step if all checks pass, the displayed confirmation is true and the firmware setup menu (typically F10) matches your recorded entries. If anything differs, exit without saving. Never delete entries, overwrite EFI files, format partitions, clear the TPM or disable Secure Boot to follow this guide. If booting fails after a change, restore only the photographed order if you can identify it exactly. Otherwise use a previously verified one-time route if available and seek support. Avoid repeated writes.

## Privacy and storage

Browser storage depends on the profile and origin. Switching between a file URL and localhost, another OS or a private window can hide saved data. If saving fails, keep a private copy before leaving. An unreadable session stays protected from edits until you explicitly clear it.

Never enter passwords or recovery keys. Crop and redact screenshots first (PNG, JPEG or WebP, 2 MB total). **Export outcomes only** omits free text. **Export full text** includes notes, identifiers and history. Review and redact it before sharing. Neither includes images. **Clear history** keeps current fields. **Clear local session** removes the browser record including images, but leaves downloaded copies. Check the status message for failures.

## Regression tests

From the project root in a Python virtual environment, run

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/regression.py
```

Set `CHROMIUM_PATH` to use an existing compatible Chromium executable. The suite uses synthetic EFI records and temporary browser storage. It does not test physical firmware, real reboots or recovery keys.

## Official references

- [HP boot order and firmware menus](https://support.hp.com/in-en/document/ish_3891464-2337914-16)
- [Ubuntu documentation on BitLocker and installation](https://ubuntu.com/os/docs/latest/reference/storage/bitlocker-during-ubuntu-installation/)
- [Microsoft recovery key lookup](https://support.microsoft.com/en-gb/windows/security/encryption/find-your-bitlocker-recovery-key)
