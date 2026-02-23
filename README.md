# TemplateClipboard

Quickly paste saved text templates anywhere on the web. Tap the backslash key to open an in-page picker, choose a saved snippet, and insert it into the current input or rich-text area.

## Features
- One-key inline picker (press `\`) that opens near your caret in inputs, textareas, and contenteditable fields
- Arrow-key navigation with Enter to insert; Esc/Backspace to dismiss
- Popup UI to add, preview, copy, and delete templates
- Options page for managing templates in a full tab
- Sync storage so templates follow you across Chrome

## Install / Load Unpacked
1. Clone or download this repository.
2. In Chrome, open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. The TemplateClipboard icon should appear in the toolbar.

## Using the Extension
- **Create templates:** Open the extension popup, add a name and content, then save. Templates are also manageable from the options page (opens in its own tab).
- **Paste inline:** Focus any editable field and press `\`. A picker appears at the caret; use **▲/▼** to highlight, **Enter** to insert, **Esc** or **Backspace** to close.
- **Copy from popup:** Click a template in the popup list to copy its content to the clipboard.
- **Delete templates:** Use the × control in the popup or options page to remove an entry.

## Keyboard Cheat Sheet
- Open picker: `\`
- Navigate: `Arrow Up` / `Arrow Down`
- Insert: `Enter`
- Close: `Esc` or `Backspace`

## Project Structure
```
manifest.json
options.html
popup.html
assets/
  icons/
  scripts/
    background.js    // service worker
    content.js       // inline picker logic
    popup.js         // popup UI management
    options.js       // options page logic
  styles/
    content.css
    options.css
    popup.css
```

## Permissions
- `storage` for saving templates (sync)
- `activeTab` to interact with the current page when inserting content

## Notes
- The picker renders in-page; if positioning fails, it falls back near the active element.
- Templates are stored in `chrome.storage.sync`; clearing Chrome data will remove them.
