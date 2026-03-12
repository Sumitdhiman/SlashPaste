document.addEventListener('DOMContentLoaded', () => {
  const templateList = document.getElementById('template-list');
  const nameInput = document.getElementById('template-name');
  const contentInput = document.getElementById('template-content');
  const addBtn = document.getElementById('add-template-btn');
  const triggerKeySelect = document.getElementById('trigger-key-select');
  const triggerKeySavedMsg = document.getElementById('trigger-key-saved');

  // Load initial templates
  loadTemplates();

  // Load saved trigger key
  chrome.storage.sync.get(['triggerKey'], (result) => {
    if (triggerKeySelect && result.triggerKey) {
      triggerKeySelect.value = result.triggerKey;
    }
  });

  // Save trigger key on change
  if (triggerKeySelect) {
    triggerKeySelect.addEventListener('change', () => {
      chrome.storage.sync.set({ triggerKey: triggerKeySelect.value }, () => {
        triggerKeySavedMsg.style.display = 'block';
        setTimeout(() => { triggerKeySavedMsg.style.display = 'none'; }, 2000);
      });
    });
  }

  // Add Template logic
  addBtn.addEventListener('click', () => {
    const name = nameInput.value.trim();
    const content = contentInput.value.trim();

    if (name && content) {
      addTemplate(name, content);
      nameInput.value = '';
      contentInput.value = '';
    } else {
      alert('Please fill in both name and content.');
    }
  });

  function loadTemplates() {
    chrome.storage.sync.get(['templates'], (result) => {
      const templates = result.templates || [];
      renderList(templates);
    });
  }

  function renderList(templates) {
    templateList.innerHTML = '';
    
    if (templates.length === 0) {
      templateList.innerHTML = '<li style="text-align:center; color:#ccc;">No templates found.</li>';
      return;
    }

    templates.forEach(tpl => {
      const li = document.createElement('li');
      li.className = 'template-item';

      const infoDiv = document.createElement('div');
      infoDiv.className = 'template-info';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'template-name';
      nameSpan.textContent = tpl.name;

      const previewSpan = document.createElement('span');
      previewSpan.className = 'template-preview';
      previewSpan.textContent = tpl.content;

      infoDiv.appendChild(nameSpan);
      infoDiv.appendChild(previewSpan);

      const deleteBtn = document.createElement('span');
      deleteBtn.className = 'delete-btn';
      deleteBtn.innerHTML = '&times;';
      deleteBtn.onclick = () => {
        if (confirm(`Delete template "${tpl.name}"?`)) {
          deleteTemplate(tpl.id);
        }
      };

      li.appendChild(infoDiv);
      li.appendChild(deleteBtn);
      templateList.appendChild(li);
    });
  }

  function addTemplate(name, content) {
    chrome.storage.sync.get(['templates'], (result) => {
      const templates = result.templates || [];
      const newTemplate = {
        id: Date.now(),
        name: name,
        content: content
      };
      templates.unshift(newTemplate);
      chrome.storage.sync.set({ templates: templates }, loadTemplates);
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
