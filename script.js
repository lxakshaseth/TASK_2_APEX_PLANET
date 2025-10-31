// Pro script: form animations, success modal, and advanced todo with localStorage & filters
document.addEventListener('DOMContentLoaded', () => {
  // --- Navigation toggle (mobile) ---
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('open');
  });

  // --- Contact form ---
  const contactForm = document.getElementById('contactForm');
  const sendBtn = document.getElementById('sendBtn');
  const successModal = document.getElementById('successModal');
  const closeModal = document.getElementById('closeModal');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearContactErrors();
    const name = contactForm.name.value.trim();
    const email = contactForm.email.value.trim();
    const message = contactForm.message.value.trim();
    let ok = true;
    if (!name) { showError('name','Please enter your name'); ok = false; }
    if (!email) { showError('email','Please enter your email'); ok = false; }
    else if (!isValidEmail(email)) { showError('email','Enter a valid email'); ok = false; }
    if (!message) { showError('message','Please write a message'); ok = false; }
    if (!ok) return;

    // simulate sending with loader animation
    sendBtn.classList.add('sending');
    sendBtn.setAttribute('aria-busy','true');
    setTimeout(() => {
      sendBtn.classList.remove('sending');
      sendBtn.removeAttribute('aria-busy');
      contactForm.reset();
      showModal();
    }, 900);
  });

  contactForm.addEventListener('reset', () => clearContactErrors());

  function showError(fieldId, msg) {
    const el = document.getElementById('error-' + fieldId);
    if (el) el.textContent = msg;
    const input = document.getElementById(fieldId);
    if (input) {
      input.classList.add('shake');
      setTimeout(()=> input.classList.remove('shake'), 400);
      input.setAttribute('aria-invalid','true');
    }
  }
  function clearContactErrors() {
    ['name','email','message'].forEach(id => {
      const el = document.getElementById('error-' + id);
      if (el) el.textContent = '';
      const input = document.getElementById(id);
      if (input) input.removeAttribute('aria-invalid');
    });
  }
  function isValidEmail(email) {
    return /^[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email);
  }
  function showModal() {
    successModal.classList.add('show');
    successModal.setAttribute('aria-hidden','false');
  }
  closeModal.addEventListener('click', () => {
    successModal.classList.remove('show');
    successModal.setAttribute('aria-hidden','true');
  });

  // close modal on outside click
  successModal.addEventListener('click', (e) => {
    if (e.target === successModal) {
      successModal.classList.remove('show');
      successModal.setAttribute('aria-hidden','true');
    }
  });

  // --- To-Do App ---
  const todoForm = document.getElementById('todoForm');
  const todoInput = document.getElementById('todoInput');
  const todoList = document.getElementById('todoList');
  const progressFill = document.querySelector('.progress-fill');
  const countDone = document.getElementById('countDone');
  const countTotal = document.getElementById('countTotal');
  const countRemaining = document.getElementById('countRemaining');
  const markAllBtn = document.getElementById('markAll');
  const clearCompletedBtn = document.getElementById('clearCompleted');
  const clearAllBtn = document.getElementById('clearAll');
  const filters = document.querySelectorAll('.filter');

  let todos = JSON.parse(localStorage.getItem('pro_todos_v1') || '[]');
  let filter = 'all';

  function save() { localStorage.setItem('pro_todos_v1', JSON.stringify(todos)); }
  function render() {
    todoList.innerHTML = '';
    const filtered = todos.filter(t => {
      if (filter === 'active') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    });
    filtered.forEach((t, idx) => {
      const li = document.createElement('li');
      if (t.completed) li.classList.add('completed');
      const taskWrap = document.createElement('div');
      taskWrap.className = 'task';

      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = !!t.completed;
      cb.addEventListener('change', () => { todos[idx].completed = cb.checked; save(); render(); });

      const span = document.createElement('span');
      span.textContent = t.text;
      span.tabIndex = 0;
      span.addEventListener('dblclick', () => editTask(idx));

      const tools = document.createElement('div');
      tools.className = 'task-tools';
      const editBtn = document.createElement('button'); editBtn.className='btn small outline'; editBtn.textContent='Edit';
      editBtn.addEventListener('click', () => editTask(idx));
      const delBtn = document.createElement('button'); delBtn.className='btn small outline'; delBtn.textContent='Delete';
      delBtn.addEventListener('click', () => { if(confirm('Delete this task?')) { todos.splice(idx,1); save(); render(); } });

      tools.appendChild(editBtn); tools.appendChild(delBtn);

      taskWrap.appendChild(cb); taskWrap.appendChild(span);
      li.appendChild(taskWrap); li.appendChild(tools);
      todoList.appendChild(li);
    });

    const total = todos.length;
    const done = todos.filter(t=>t.completed).length;
    countTotal.textContent = total;
    countDone.textContent = done;
    countRemaining.textContent = total - done;
    const pct = total === 0 ? 0 : Math.round((done/total)*100);
    progressFill.style.width = pct + '%';
  }

  function editTask(idx) {
    const current = todos[idx];
    const newText = prompt('Edit task', current.text);
    if (newText === null) return;
    const trimmed = newText.trim();
    if (!trimmed) return alert('Task cannot be empty.');
    todos[idx].text = trimmed;
    save(); render();
  }

  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = todoInput.value.trim();
    if (!val) { todoInput.focus(); return; }
    todos.unshift({text: val, completed:false});
    save(); todoInput.value=''; render();
  });

  markAllBtn.addEventListener('click', () => {
    const anyUn = todos.some(t=>!t.completed);
    todos = todos.map(t=>({ ...t, completed: anyUn }));
    save(); render();
  });

  clearCompletedBtn.addEventListener('click', () => {
    todos = todos.filter(t=>!t.completed); save(); render();
  });

  clearAllBtn.addEventListener('click', () => {
    if (!confirm('Clear all tasks?')) return;
    todos = []; save(); render();
  });

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      render();
    });
  });

  // keyboard: add task on Enter
  todoInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); todoForm.requestSubmit(); }
  });

  // initial render
  render();
});
