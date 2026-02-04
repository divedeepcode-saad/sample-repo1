// Simple contact manager using localStorage
const STORAGE_KEY = 'contacts-v1';
let contacts = [];

const contactModalEl = document.getElementById('contactModal');
const contactModal = new bootstrap.Modal(contactModalEl);
const contactForm = document.getElementById('contactForm');
const addContactBtn = document.getElementById('addContactBtn');
const contactsTbody = document.getElementById('contactsTbody');
const noContactsMsg = document.getElementById('noContactsMsg');

function loadContacts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  contacts = raw ? JSON.parse(raw) : [];
}

function saveContacts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}

function renderContacts() {
  contactsTbody.innerHTML = '';
  if (contacts.length === 0) {
    noContactsMsg.style.display = 'block';
    document.getElementById('contactsTable').style.display = 'none';
    return;
  }
  noContactsMsg.style.display = 'none';
  document.getElementById('contactsTable').style.display = 'table';

  contacts.forEach(contact => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(contact.name)}</td>
      <td>${escapeHtml(contact.email || '')}</td>
      <td>${escapeHtml(contact.phone || '')}</td>
      <td>${escapeHtml(contact.address || '')}</td>
      <td>
        <button class="btn btn-sm btn-secondary me-2" data-id="${contact.id}" data-action="edit">Edit</button>
        <button class="btn btn-sm btn-danger" data-id="${contact.id}" data-action="delete">Delete</button>
      </td>
    `;
    contactsTbody.appendChild(tr);
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function (m) {
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'})[m];
  });
}

function openAddModal() {
  document.getElementById('contactModalLabel').textContent = 'Add Contact';
  contactForm.reset();
  document.getElementById('contactId').value = '';
  contactModal.show();
}

function openEditModal(id) {
  const c = contacts.find(x => x.id === id);
  if (!c) return;
  document.getElementById('contactModalLabel').textContent = 'Edit Contact';
  document.getElementById('contactId').value = c.id;
  document.getElementById('name').value = c.name;
  document.getElementById('email').value = c.email || '';
  document.getElementById('phone').value = c.phone || '';
  document.getElementById('address').value = c.address || '';
  contactModal.show();
}

function addContact(contact) {
  contacts.push(contact);
  saveContacts();
  renderContacts();
}

function updateContact(id, data) {
  const idx = contacts.findIndex(x => x.id === id);
  if (idx === -1) return;
  contacts[idx] = { ...contacts[idx], ...data };
  saveContacts();
  renderContacts();
}

function deleteContact(id) {
  if (!confirm('Delete this contact?')) return;
  contacts = contacts.filter(x => x.id !== id);
  saveContacts();
  renderContacts();
}

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const idVal = document.getElementById('contactId').value;
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const address = document.getElementById('address').value.trim();

  if (!name) {
    alert('Name is required');
    return;
  }

  if (idVal) {
    updateContact(idVal, { name, email, phone, address });
  } else {
    addContact({ id: String(Date.now()), name, email, phone, address });
  }
  contactModal.hide();
});

addContactBtn.addEventListener('click', openAddModal);

contactsTbody.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = btn.getAttribute('data-id');
  const action = btn.getAttribute('data-action');
  if (action === 'edit') openEditModal(id);
  if (action === 'delete') deleteContact(id);
});

// initialize
loadContacts();
renderContacts();
