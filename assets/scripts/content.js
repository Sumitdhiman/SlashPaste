let popup = null;
let activeElement = null;
let savedTemplates = [];
let selectedIndex = 0;
let isPopupVisible = false;
let triggerKey = '\\';

// Load trigger key from storage
function loadTriggerKey() {
  if (!chrome.runtime?.id) return;
  try {
    chrome.storage.sync.get(['triggerKey'], (result) => {
      if (chrome.runtime.lastError) return;
      triggerKey = result.triggerKey || '\\';
    });
  } catch (e) {
    console.debug('ClipVault: Extension context invalidated');
  }
}

// Keep trigger key in sync if changed on the options page
chrome.storage.onChanged.addListener((changes) => {
  if (changes.triggerKey) {
    triggerKey = changes.triggerKey.newValue || '\\';
  }
});

loadTriggerKey();

// Initialize popup
function createPopup() {
  popup = document.createElement('div');
  popup.id = 'template-clipboard-popup';
  document.body.appendChild(popup);
}

// Load templates from storage
function loadTemplates(callback) {
  if (!chrome.runtime?.id) {
    // Extension context invalidated - stop processing
    return;
  }
  
  try {
    chrome.storage.sync.get(['templates'], (result) => {
      // Check for runtime error within the callback as well
      if (chrome.runtime.lastError) return;
      
      savedTemplates = result.templates || [];
      if (callback) callback();
    });
  } catch (e) {
    // Catch errors if extension context is invalid during call
    console.debug('ClipVault: Extension context invalidated');
  }
}

// Render the popup content
function renderPopup() {
  popup.innerHTML = '';
  // Force display flex for proper structure logic if we used 'none' in css
  // Actually class 'visible' handles display.

  // Container for scrolling list
  const listContainer = document.createElement('div');
  listContainer.id = 'tc-list-container';
  
  if (savedTemplates.length === 0) {
    const item = document.createElement('div');
    item.className = 'tc-popup-item';
    item.style.color = '#888';
    item.textContent = 'No templates saved. Add some in the extension popup.';
    listContainer.appendChild(item);
  } else {
    savedTemplates.forEach((tpl, index) => {
      const item = document.createElement('div');
      item.className = 'tc-popup-item';
      if (index === selectedIndex) {
        item.classList.add('selected');
      }
      
      // Icon
      const icon = document.createElement('div');
      icon.className = 'tc-icon';
      icon.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z"/></svg>'; // Quote icon
      
      // Details container
      const details = document.createElement('div');
      details.className = 'tc-details';
      
      // Header (Name + Shortcut hint if we had one, using index for now as pseudo-shortcut hint)
      const header = document.createElement('div');
      header.className = 'tc-header';
      
      const name = document.createElement('span');
      name.className = 'tc-name';
      // Use backslash index convention from screenshot if desired, or just name
      name.textContent = `\\${index} ${tpl.name || 'Unnamed'}`; 
      
      header.appendChild(name);
      details.appendChild(header);
      
      // Content Preview
      const content = document.createElement('div');
      content.className = 'tc-content';
      content.textContent = tpl.content; // Display full content or truncated via CSS
      details.appendChild(content);

      item.appendChild(icon);
      item.appendChild(details);

      item.addEventListener('click', () => {
        insertTemplate(tpl.content);
        hidePopup();
      });
      
      // Hover to select
      item.addEventListener('mouseenter', () => {
        selectedIndex = index;
        // Don't re-render full popup, just update classes
        const updates = listContainer.querySelectorAll('.tc-popup-item');
        updates.forEach(el => el.classList.remove('selected'));
        item.classList.add('selected');
      });

      listContainer.appendChild(item);
    });
  }

  popup.appendChild(listContainer);

  // Footer
  const footer = document.createElement('div');
  footer.className = 'tc-footer';
  footer.innerHTML = `
    <span class="tc-footer-item">
      <span>navigate</span>
      <span class="tc-key">▲</span>
      <span class="tc-key">▼</span>
    </span>
    <span class="tc-footer-item">
      <span>select</span>
      <span class="tc-key" style="font-size: 10px">ENTER</span>
    </span>
    <span class="tc-footer-item">
      <span>cancel</span>
      <span class="tc-key" style="font-size: 10px">ESC</span>
    </span>
    <div style="flex:1"></div>
    <span style="opacity:0.5; font-size: 18px">⋮</span> 
  `;
  popup.appendChild(footer);
}

function showPopup(x, y) {
  loadTemplates(() => {
    selectedIndex = 0;
    renderPopup();
    popup.style.left = x + 'px';
    popup.style.top = y + 'px';
    popup.classList.add('visible'); // Use class for visibility
    isPopupVisible = true;
    
    // Adjust position if it goes off screen
    const rect = popup.getBoundingClientRect();
    if (rect.bottom > window.innerHeight) {
       popup.style.top = (y - rect.height - 20) + 'px';
    }
  });
}

function hidePopup() {
  if (popup) {
    popup.classList.remove('visible'); // Use class for visibility
    isPopupVisible = false;
  }
}

// Event Listener - Use 'true' for capture phase to ensure we catch events before editors (like WordPress/TinyMCE) swallow them
document.addEventListener('keydown', (e) => {
  // If popup is visible, handle navigation
  if (isPopupVisible) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation(); // Stop editor from handling arrow keys when popup is open
      selectedIndex = (selectedIndex + 1) % savedTemplates.length;
      renderPopup();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      selectedIndex = (selectedIndex - 1 + savedTemplates.length) % savedTemplates.length;
      renderPopup();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (savedTemplates.length > 0) {
        insertTemplate(savedTemplates[selectedIndex].content);
      }
      hidePopup();
    } else if (e.key === 'Escape' || e.key === 'Backspace') {
      e.preventDefault(); // Maybe allow backspace to delete previous char if we were filtering? For now just close.
      hidePopup();
    }
    return;
  }

  // Trigger Key: user-configured (default '\\')
  if (e.key === triggerKey) {
    // Check if we are in an editable element
    activeElement = document.activeElement;
    
    // Deep check for active element in case of Shadow DOM (unlikely in old WP but possible in modern web)
    while (activeElement && activeElement.shadowRoot && activeElement.shadowRoot.activeElement) {
       activeElement = activeElement.shadowRoot.activeElement;
    }

    const isInput = activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA';
    const isContentEditable = activeElement.isContentEditable || activeElement.getAttribute('contenteditable') === 'true' || document.designMode === 'on';

    if (isInput || isContentEditable) {
      // Prevent the '\' from being typed
      e.preventDefault();
      e.stopPropagation(); // Stop propagation so editor doesn't type it either
      
      const coords = getCaretCoordinates();
      
      if (!popup) createPopup();
      
      // Safety check for coords
      if (coords.x === 0 && coords.y === 0 && activeElement) {
          const rect = activeElement.getBoundingClientRect();
          coords.x = rect.left;
          coords.y = rect.bottom;
      }
      
      showPopup(coords.x + window.scrollX, coords.y + window.scrollY + 20);
    }
  }
}, true); // CAPTURE PHASE IS CRITICAL HERE

// Click outside to close
document.addEventListener('click', (e) => {
  if (isPopupVisible && popup && !popup.contains(e.target)) {
    hidePopup();
  }
});

// Insertion Logic
function insertTemplate(text) {
  activeElement.focus();
  
  // Method 1: execCommand (Best for ContentEditable and RichText)
   // Note: insertText does not work in some inputs, but works in contenteditable.
  const success = document.execCommand('insertText', false, text);
  
  // Method 2: Range/Selection API (Modern, but strict)
  if (!success) {
    if (activeElement.tagName === 'TEXTAREA' || activeElement.tagName === 'INPUT') {
      const start = activeElement.selectionStart;
      const end = activeElement.selectionEnd;
      const val = activeElement.value;
      activeElement.value = val.substring(0, start) + text + val.substring(end);
      activeElement.selectionStart = activeElement.selectionEnd = start + text.length;
    } else {
        // Fallback for complex editors that capture events?
        // Maybe Clipboard API copy/paste trigger?
        // navigator.clipboard.writeText(text).then(() => document.execCommand('paste')); // This requires permission
    }
  }
}

// Coordinate Calculation Logic
function getCaretCoordinates() {
  let x = 0, y = 0;
  const isSupported = typeof window.getSelection !== "undefined";
  
  // Case A: Input/Textarea - Use Simple Fallback to Element Position
  if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
     const rect = activeElement.getBoundingClientRect();
     return { x: rect.left, y: rect.bottom };
  }

  // Case B: ContentEditable / Rich Text
  if (isSupported) {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      let rects = range.getClientRects();
      
      // If we have client rects (selection or text node position)
      if (rects.length > 0) {
          const rect = rects[0]; // Use the first rect usually
          x = rect.left;
          y = rect.bottom; // Popup below the line
          return { x, y };
      }
      
      // Fallback 1: range.getBoundingClientRect()
      // Sometimes getClientRects is empty but BoundingClientRect works
      const rect = range.getBoundingClientRect();
      if ((rect.left !== 0 || rect.top !== 0) && rect.width !== 0 && rect.height !== 0) {
          x = rect.left;
          y = rect.bottom;
          return { x, y };
      }

      // Fallback 2: Insert a dummy element to find position (if collapsed range has no rects)
      try {
          // This is intrusive but effective. We do it very briefly.
          const marker = document.createElement('span');
          marker.textContent = '\u200b'; // Zero-width space
          range.insertNode(marker);
          const markerRect = marker.getBoundingClientRect();
          x = markerRect.left;
          y = markerRect.bottom;
          marker.parentNode.removeChild(marker);
          
          // Re-normalize selection if needed (insertNode splits text nodes)
          // But for popup display, it's usually fine.
          return { x, y };
      } catch (e) {
          console.error("Marker insertion failed", e);
      }
    }
  }

  // Fallback 3: Active Element Bounding Box (Last Resort)
  if (activeElement) {
      const rect = activeElement.getBoundingClientRect();
      return { x: rect.left, y: rect.bottom };
  }
  
  return { x: 0, y: 0 };
}
