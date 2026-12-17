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

## Troubleshooting workflow

1. **Diagnose** — Select the current symptom. Record BIOS settings, paste `sudo efibootmgr -v` output from Ubuntu and check the detected boot entries. Add GRUB, EFI, kernel and NVIDIA details as available.
2. **Recovery** — Choose the system you can reach. Review each command before running it manually, then record the result. Follow the verification checklist to test both systems.
3. **Summary** — Record what changed and export the text report before switching operating systems.

## Privacy and safety

The app uses browser storage. It does not run commands, change firmware settings or upload diagnostic records. Screenshots are for reference only and are excluded from text exports. The image limit is 2 MB total.

Never enter passwords or recovery keys. Redact personal details before sharing a report or opening a GitHub issue. Back up important files and verify access to your BitLocker recovery key before testing boot changes. Firmware menus vary by model.


## Test without rebooting

Use a fresh browser profile and enter a sample note under **Summary**. Reload the same URL, confirm the note persists and export `Bootpath-recovery.txt`. Check that the text includes your note. Use **Clear local session** only in the test profile. Switching between a file URL and localhost can make saved notes appear missing.
