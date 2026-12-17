# CareerForge local v86 assets

The browser VM is booted from these files:

- `v86.wasm` - copied automatically from the `v86` npm package
- `seabios.bin`
- `vgabios.bin`
- `linux4.iso` - optional local lightweight Linux disk image

If `public/v86/linux4.iso` is absent, the terminal automatically falls back to:

`https://copy.sh/v86/images/linux4.iso`

Do not commit a downloaded ISO unless intentionally self-hosting it. A local copy should
be placed at `client/public/v86/linux4.iso`. SeaBIOS and VGA BIOS should remain in
`client/public/v86/` for offline/self-hosted deployments.
