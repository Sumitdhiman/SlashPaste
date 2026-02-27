document.addEventListener('DOMContentLoaded', () => {
  const listElement = document.getElementById('template-list');
  const countElement = document.getElementById('template-count');

  // Open Options Page
  const optionsBtn = document.getElementById('options-btn');
  if (optionsBtn) {
    optionsBtn.addEventListener('click', () => {
      if (chrome.runtime.openOptionsPage) {
        chrome.runtime.openOptionsPage();
      } else {
        window.open(chrome.runtime.getURL('options.html'));
      }
    });
  }

  // Load templates
  loadTemplates();

  // Add animation delay for staggered list items
  const style = document.createElement('style');
  style.textContent = `
    .template-item:nth-child(1) { animation-delay: 0.05s; }
    .template-item:nth-child(2) { animation-delay: 0.1s; }
    .template-item:nth-child(3) { animation-delay: 0.15s; }
    .template-item:nth-child(4) { animation-delay: 0.2s; }
    .template-item:nth-child(5) { animation-delay: 0.25s; }
  `;
  document.head.appendChild(style);

  function loadTemplates() {
    chrome.storage.sync.get(['templates'], (result) => {
      const templates = result.templates || [];
      renderList(templates);
    });
  }

  function renderList(templates) {
    if (countElement) {
      countElement.textContent = String(templates.length);
    }

    if (templates.length === 0) {
      listElement.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📋</div>
          <div class="empty-state-text">No templates yet. Add some in Settings!</div>
        </div>
      `;
      return;
    }

    listElement.innerHTML = '';
    templates.forEach((tpl, index) => {
      const div = document.createElement('div');
      div.className = 'template-item';
      div.style.animationDelay = `${index * 0.05}s`;
      
      const header = document.createElement('div');
      header.className = 'template-header';
      
      const nameSpan = document.createElement('span');
      nameSpan.className = 'template-name';
      nameSpan.textContent = tpl.name || 'Unnamed Template';
      
      const delBtn = document.createElement('span');
      delBtn.className = 'delete-btn';
      delBtn.innerHTML = '×';
      delBtn.title = 'Delete';
      delBtn.onclick = (e) => {
        e.stopPropagation();
        deleteTemplate(tpl.id);
      };
      
      header.appendChild(nameSpan);
      header.appendChild(delBtn);
      
      const contentSpan = document.createElement('div');
      contentSpan.className = 'template-content';
      contentSpan.textContent = tpl.content;
      
      div.appendChild(header);
      div.appendChild(contentSpan);
      
      // Click to copy
      div.onclick = () => {
        navigator.clipboard.writeText(tpl.content).then(() => {
          const originalBg = div.style.background;
          div.style.background = '#d4edda';
          setTimeout(() => {
            div.style.background = originalBg;
          }, 300);
        });
      };
      
      listElement.appendChild(div);
    });
  }

  function deleteTemplate(id) {
    chrome.storage.sync.get(['templates'], (result) => {
      const templates = result.templates || [];
      const newTemplates = templates.filter(t => t.id !== id);
      chrome.storage.sync.set({ templates: newTemplates }, loadTemplates);
    });
  }
});
