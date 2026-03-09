---
name: i18n-add
description: Add a new i18n message key to both en.json and vi.json simultaneously. Keeps locales in sync. Usage: /i18n-add <key> "<English value>" [optional Vietnamese value]
---

# Add i18n Message Key

You are adding a new translation key to both locale files for this React Intl project.

## Locale Files
- `app/i18n/messages/en.json`
- `app/i18n/messages/vi.json`

## Steps

### 1. Gather Information
If not provided as arguments, ask:
- **Key name**: dot-notated namespace, e.g. `contact.form.submitButton`
- **English value**: the English string
- **Vietnamese value**: translation, or leave blank to mark as `TODO: <English value>`

### 2. Validate Key
- Check that the key does not already exist in either file
- Ensure the key follows the existing naming convention (read a few existing keys for context)

### 3. Add to en.json
Insert the key in alphabetical order within the file. Preserve all existing formatting.

### 4. Add to vi.json
Insert the same key with the Vietnamese value (or `TODO: <English value>` placeholder).

### 5. Confirm
Show a diff summary:
```
Added to en.json:
  "contact.form.submitButton": "Send Message"

Added to vi.json:
  "contact.form.submitButton": "Gửi tin nhắn"
```

### Usage in Code
Show how to use the new key:
```tsx
// With hook
const intl = useIntl()
intl.formatMessage({ id: 'contact.form.submitButton' })

// With component
<FormattedMessage id="contact.form.submitButton" />
```

## Notes
- Keys prefixed with `TODO:` in vi.json are flagged by the i18n-checker agent
- Use the `i18n-checker` subagent to audit all pending TODOs: "check i18n completeness"
