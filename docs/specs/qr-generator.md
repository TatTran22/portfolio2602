# Spec: QR Generator Tool

**Status**: IN_PROGRESS
**Created**: 2026-03-09
**Issue**: _pending approval_
**Complexity**: M
**Priority**: P1

## 1. User Story

As a visitor, I want to generate QR codes for URLs, text, contacts, and WiFi credentials so that I can quickly share information in a scannable format.

## 2. Acceptance Criteria

- [ ] AC1: Route `/tools/qr-generator` (and `/vi/tools/qr-generator`) renders the tool
- [ ] AC2: User can select input type: URL, Plain Text, vCard (Contact), WiFi
- [ ] AC3: Each input type shows the appropriate form fields
- [ ] AC4: QR code preview updates in real-time as the user types
- [ ] AC5: User can customize foreground color, background color, size (128–1024px), and error correction level (L/M/Q/H)
- [ ] AC6: User can download the generated QR code as a PNG file
- [ ] AC7: All UI strings are translated in both EN and VI
- [ ] AC8: Tool works entirely client-side — no server requests
- [ ] AC9: "Tools" link added to the nav

## 3. Out of Scope

- SVG export
- QR code scanning/reading
- History of generated codes
- Auth / rate limiting (public tool)
- QR code with embedded logo/image

## 4. API Contract

_None — client-side only._

## 5. Database Schema Changes

_None._

## 6. Route Changes

Add to `app/routes.ts`:

```typescript
route(":lang?", "routes/locale-layout.tsx", [
  index("routes/home.tsx"),
  route("tools/qr-generator", "routes/tools.qr-generator.tsx"),
]),
```

## 7. Component Tree

```
routes/tools.qr-generator.tsx  (loader: meta/i18n)
└── QrGeneratorPage
    ├── TerminalWindow (title bar)
    ├── InputTypeSelector   (URL | Text | vCard | WiFi tabs)
    ├── QrInputForm
    │   ├── UrlForm
    │   ├── TextForm
    │   ├── VCardForm       (name, phone, email, org, url)
    │   └── WiFiForm        (SSID, password, security, hidden)
    ├── QrOptionsPanel
    │   ├── ColorPicker     (fg / bg — native <input type="color">)
    │   ├── SizeSlider      (128 – 1024, step 128)
    │   └── ECLevelSelector (L / M / Q / H)
    └── QrPreview
        ├── <canvas> (live preview via qrcode lib)
        └── PixelButton "DOWNLOAD PNG"
```

## 8. i18n Keys

| Key | EN | VI |
|-----|----|----|
| `tools.qr.title` | QR Code Generator | Tạo Mã QR |
| `tools.qr.subtitle` | Generate QR codes for URLs, text, contacts & WiFi | Tạo mã QR cho URL, văn bản, danh bạ & WiFi |
| `tools.qr.tab.url` | URL | URL |
| `tools.qr.tab.text` | Text | Văn bản |
| `tools.qr.tab.vcard` | Contact | Danh bạ |
| `tools.qr.tab.wifi` | WiFi | WiFi |
| `tools.qr.field.url` | URL | URL |
| `tools.qr.field.url.placeholder` | https://example.com | https://example.com |
| `tools.qr.field.text` | Text | Văn bản |
| `tools.qr.field.text.placeholder` | Enter any text... | Nhập văn bản bất kỳ... |
| `tools.qr.field.name` | Full Name | Họ và tên |
| `tools.qr.field.phone` | Phone | Số điện thoại |
| `tools.qr.field.email` | Email | Email |
| `tools.qr.field.org` | Organization | Tổ chức |
| `tools.qr.field.ssid` | Network Name (SSID) | Tên mạng (SSID) |
| `tools.qr.field.password` | Password | Mật khẩu |
| `tools.qr.field.security` | Security | Bảo mật |
| `tools.qr.field.hidden` | Hidden Network | Mạng ẩn |
| `tools.qr.options.title` | Options | Tuỳ chỉnh |
| `tools.qr.options.fgColor` | Foreground Color | Màu nét |
| `tools.qr.options.bgColor` | Background Color | Màu nền |
| `tools.qr.options.size` | Size (px) | Kích thước (px) |
| `tools.qr.options.ecLevel` | Error Correction | Mức sửa lỗi |
| `tools.qr.options.ecLevel.L` | Low (7%) | Thấp (7%) |
| `tools.qr.options.ecLevel.M` | Medium (15%) | Trung bình (15%) |
| `tools.qr.options.ecLevel.Q` | Quartile (25%) | Cao (25%) |
| `tools.qr.options.ecLevel.H` | High (30%) | Rất cao (30%) |
| `tools.qr.preview.empty` | Enter data to generate QR code | Nhập dữ liệu để tạo mã QR |
| `tools.qr.download` | DOWNLOAD PNG | TẢI PNG |
| `nav.tools` | Tools | Công cụ |

## 9. Implementation Tasks

### Task 1: Add i18n keys
- **Agent**: i18n-checker
- **Complexity**: S
- **Depends on**: none
- **Description**: Add all `tools.qr.*` and `nav.tools` keys to both `en.json` and `vi.json`
- **Files to create/modify**:
  - `app/i18n/messages/en.json` — add keys
  - `app/i18n/messages/vi.json` — add keys
- **Acceptance test**: Both files parse as valid JSON and contain all keys from the i18n table above

### Task 2: Install qrcode library
- **Agent**: hono-cloudflare-backend
- **Complexity**: S
- **Depends on**: none
- **Description**: Add `qrcode` and `@types/qrcode` to package.json. Verify it works in browser (canvas API).
- **Files to create/modify**:
  - `package.json` — add dependency
- **Acceptance test**: `pnpm install` succeeds, `import QRCode from 'qrcode'` resolves in browser context

### Task 3: Build QR Generator component
- **Agent**: tools-builder
- **Complexity**: L
- **Depends on**: Task 1, Task 2
- **Description**: Build the full client-side QR generator at `app/components/tools/qr-generator/`. Use `qrcode` to render to a `<canvas>` and export PNG via `canvas.toDataURL('image/png')`. Use existing UI primitives (PixelButton, NeonCard, TerminalWindow). All strings via `useIntl`.
- **Files to create/modify**:
  - `app/components/tools/qr-generator/QrGeneratorPage.tsx` — main page component
  - `app/components/tools/qr-generator/InputTypeSelector.tsx` — tab switcher
  - `app/components/tools/qr-generator/forms/UrlForm.tsx`
  - `app/components/tools/qr-generator/forms/TextForm.tsx`
  - `app/components/tools/qr-generator/forms/VCardForm.tsx`
  - `app/components/tools/qr-generator/forms/WiFiForm.tsx`
  - `app/components/tools/qr-generator/QrOptionsPanel.tsx`
  - `app/components/tools/qr-generator/QrPreview.tsx`
- **Acceptance test**: QR code renders on canvas when any form has valid input; download button triggers PNG download

### Task 4: Add route and wire navigation
- **Agent**: react-frontend-architect
- **Complexity**: S
- **Depends on**: Task 3
- **Description**: Create route module `app/routes/tools.qr-generator.tsx` that exports meta tags and renders `QrGeneratorPage`. Register it in `app/routes.ts`. Add "Tools" nav link to `PixelNav`.
- **Files to create/modify**:
  - `app/routes/tools.qr-generator.tsx` — route module
  - `app/routes.ts` — register route
  - `app/components/layout/PixelNav.tsx` — add Tools link
- **Acceptance test**: Navigating to `/tools/qr-generator` and `/vi/tools/qr-generator` renders the tool; nav shows Tools link

## 10. Implementation Order

### Group 1 (parallel — no dependencies)
- Task 1: Add i18n keys
- Task 2: Install qrcode library

### Group 2 (depends on Group 1)
- Task 3: Build QR Generator component

### Group 3 (depends on Group 2)
- Task 4: Add route and wire navigation

## 11. Agent Assignment Summary

| Agent | Tasks | Estimated Effort |
|-------|-------|-----------------|
| i18n-checker | T1 | S |
| hono-cloudflare-backend | T2 | S |
| tools-builder | T3 | L |
| react-frontend-architect | T4 | S |

## 12. Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| `qrcode` lib uses Node.js `canvas` module instead of browser canvas | Low | High | Use `qrcode/lib/browser` or `QRCode.toCanvas(canvasEl, data)` (browser API) explicitly |
| vCard/WiFi format edge cases (special chars in SSID/password) | Med | Low | Use established encoding helpers; test with quotes, commas, backslashes |
| Large QR (1024px, H ECL) slow to render | Low | Low | Canvas render is synchronous and fast for single QR; no mitigation needed |

## 13. Open Questions

_None — all questions resolved._
