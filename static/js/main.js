/* =============================================
   PaperTrail — main.js
   Micro-interactions & UI behaviour
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Auto-dismiss Django messages ── */
  const alerts = document.querySelectorAll('.alert');
  alerts.forEach((el, i) => {
    setTimeout(() => {
      el.style.transition = 'opacity 0.5s, transform 0.5s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      setTimeout(() => el.remove(), 500);
    }, 4000 + i * 400);
  });

  /* ── Grid / List view toggle ── */
  const viewBtns = document.querySelectorAll('.view-btn');
  const notesGrid = document.querySelector('.notes-grid');

  viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      viewBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (btn.dataset.view === 'list') {
        notesGrid?.classList.add('notes-grid--list');
      } else {
        notesGrid?.classList.remove('notes-grid--list');
      }
    });
  });

  /* ── Filter tabs (client-side filtering) ── */
  const filterTabs = document.querySelectorAll('.filter-tab[data-filter]');
  const noteCards  = document.querySelectorAll('.note-card[data-type]');

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.dataset.filter;

      noteCards.forEach(card => {
        if (filter === 'all' || card.dataset.type === filter || (filter === 'pinned' && card.dataset.pinned === 'true')) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  /* ── Checklist toggle (detail view) ── */
  const checklistItems = document.querySelectorAll('.checklist__item');
  checklistItems.forEach(item => {
    const checkbox = item.querySelector('.checklist__checkbox');
    if (!checkbox) return;

    item.addEventListener('click', () => {
      item.classList.toggle('done');
      if (item.classList.contains('done')) {
        checkbox.innerHTML = '✓';
      } else {
        checkbox.innerHTML = '';
      }
    });
  });

  /* ── Checklist builder (create form) ── */
  const addListItemBtn = document.getElementById('add-list-item');
  const checklistContainer = document.getElementById('checklist-container');

  if (addListItemBtn && checklistContainer) {
    addListItemBtn.addEventListener('click', () => {
      const index = checklistContainer.querySelectorAll('.checklist-builder__item').length;
      const item = document.createElement('div');
      item.className = 'checklist-builder__item';
      item.innerHTML = `
        <input type="text" name="list_items" placeholder="List item ${index + 1}…"
               class="checklist-builder__input" autocomplete="off">
        <button type="button" class="checklist-builder__remove" title="Remove">✕</button>
      `;
      checklistContainer.appendChild(item);

      /* focus new input */
      item.querySelector('input').focus();

      /* remove handler */
      item.querySelector('.checklist-builder__remove').addEventListener('click', () => {
        item.style.transition = 'opacity 0.2s, transform 0.2s';
        item.style.opacity = '0';
        item.style.transform = 'translateX(-8px)';
        setTimeout(() => item.remove(), 200);
      });
    });

    /* Wire existing remove buttons */
    checklistContainer.querySelectorAll('.checklist-builder__remove').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.checklist-builder__item');
        item.style.transition = 'opacity 0.2s, transform 0.2s';
        item.style.opacity = '0';
        item.style.transform = 'translateX(-8px)';
        setTimeout(() => item.remove(), 200);
      });
    });
  }

  /* ── Note type toggle (show/hide list builder) ── */
  const typeOptions = document.querySelectorAll('.type-toggle__option');
  const textBody    = document.getElementById('text-body-section');
  const listBody    = document.getElementById('list-body-section');

  typeOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      typeOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');

      const type = opt.dataset.type;

      if (type === 'note') {
        textBody?.style.setProperty('display', 'flex');
        listBody?.style.setProperty('display', 'none');
      } else {
        textBody?.style.setProperty('display', 'none');
        listBody?.style.setProperty('display', 'flex');
      }
    });
  });

  /* ── Colour picker ── */
  const colorOptions = document.querySelectorAll('.color-option');
  const colorInput   = document.getElementById('color-input');

  colorOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      colorOptions.forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      if (colorInput) colorInput.value = opt.dataset.color;
    });
  });

  /* ── Delete confirm modal ── */
  const deleteOverlay = document.getElementById('delete-modal');
  const openDeleteBtns = document.querySelectorAll('[data-delete-id]');
  const cancelDeleteBtn = document.getElementById('cancel-delete');
  const confirmDeleteForm = document.getElementById('confirm-delete-form');

  openDeleteBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (deleteOverlay) {
        deleteOverlay.classList.add('open');
        if (confirmDeleteForm) {
          confirmDeleteForm.action = btn.dataset.deleteUrl || '#';
        }
      }
    });
  });

  cancelDeleteBtn?.addEventListener('click', () => {
    deleteOverlay?.classList.remove('open');
  });

  deleteOverlay?.addEventListener('click', (e) => {
    if (e.target === deleteOverlay) deleteOverlay.classList.remove('open');
  });

  /* ── Navbar search highlight ── */
  const searchInput = document.getElementById('navbar-search');
  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') searchInput.blur();
    });

    /* Keyboard shortcut: / to focus search */
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }

  /* ── Pin button toggle (optimistic UI) ── */
  const pinBtns = document.querySelectorAll('.note-card__action-btn.pin');
  pinBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.note-card');
      const isPinned = card.dataset.pinned === 'true';
      card.dataset.pinned = isPinned ? 'false' : 'true';
      btn.title = isPinned ? 'Pin note' : 'Unpin note';
      btn.style.color = isPinned ? '' : 'var(--yellow)';
    });
  });

});
