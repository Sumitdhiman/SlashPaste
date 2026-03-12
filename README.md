# SlashPaste - Text Snippet Manager

Press the desired key in any text field to insert saved snippets — emails, replies, code etc. Fast text expansion right at your cursor. By default, press `\` to open an in-page picker near your caret, choose a saved snippet, and insert it into the current input or rich-text area.

## Features
- One-key inline picker (press `\` by default) in inputs, textareas, and contenteditable fields
- Keyboard navigation with **Arrow Up/Down** and **Enter** to insert
- Dismiss picker with **Esc** or **Backspace**
- Popup UI to add, preview, copy, and delete snippets
- Options page for full-page snippet management
- Sync storage so snippets follow you across Chrome

## Install / Load Unpacked
1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. The SlashPaste icon should appear in the toolbar.

## Using the Extension
- **Create snippets:** Open the extension popup, add a name and content, then save. You can also manage snippets from the options page.
- **Paste inline:** Focus an editable field and press the trigger key (default `\`). Use **▲/▼** to highlight, **Enter** to insert, and **Esc/Backspace** to close.
- **Copy from popup:** Click a snippet in the popup list to copy its content to the clipboard.
- **Delete snippets:** Use the × control in the popup or options page to remove an entry.

## Keyboard Cheat Sheet
- Open picker: `\` (default)
- Navigate: `Arrow Up` / `Arrow Down`
- Insert: `Enter`
- Close: `Esc` or `Backspace`

## Project Structure
```text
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
- `storage` for saving snippets (sync)
- `activeTab` to interact with the current page when inserting content

## Notes
- The picker renders in-page; if positioning fails, it falls back near the active element.
- Snippets are stored in `chrome.storage.sync`; clearing Chrome sync data can remove them.
