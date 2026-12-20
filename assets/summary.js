function toggleRowDetails(row, event) {
  const target = event.target;
  if (target instanceof Element && target.closest('a,button,form,input,select,label,textarea')) return;
  const detailsId = row.dataset.detailsId;
  if (!detailsId) return;

  const details = document.getElementById(detailsId);
  if (!details) return;

  const shouldOpen = details.hidden;
  details.hidden = !shouldOpen;
  row.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
}

document.querySelectorAll('.task-main-row.has-details').forEach(function (row) {
  row.addEventListener('click', function (event) { toggleRowDetails(row, event); });
  row.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    toggleRowDetails(row, event);
  });
});

async function saveSubtask(form) {
  const response = await fetch(form.getAttribute('action'), {
    method: 'POST',
    body: new FormData(form),
    credentials: 'same-origin',
    headers: {
      'X-Requested-With': 'XMLHttpRequest',
      'Accept': 'application/json'
    }
  });
  const contentType = (response.headers.get('content-type') || '').toLowerCase();

  if (contentType.includes('application/json')) {
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'The server could not save this subtask.');
    }
    return;
  }

  // Older deployments redirect after a successful POST instead of returning JSON.
  // Read that response so the checkbox can stay in sync without reloading this page.
  if (response.redirected) {
    const html = await response.text();
    const page = new DOMParser().parseFromString(html, 'text/html');
    const errorNotice = page.querySelector('.notice.error');
    if (errorNotice) {
      throw new Error(errorNotice.textContent.trim().replace(/\s+/g, ' '));
    }

    const destination = new URL(response.url, window.location.href);
    if (destination.pathname.endsWith('/task-summary.php')) {
      const refreshedToken = page.querySelector('.subtask-toggle-form input[name="csrf_token"]')?.value;
      if (refreshedToken) {
        document.querySelectorAll('.subtask-toggle-form input[name="csrf_token"]').forEach(function (token) {
          token.value = refreshedToken;
        });
      }
      return;
    }
  }

  throw new Error('The server did not confirm the save. Check the connection and try again.');
}

document.querySelectorAll('.subtask-toggle-form input[type="checkbox"]').forEach(function (checkbox) {
  checkbox.addEventListener('change', async function () {
    const previousValue = !checkbox.checked;
    const form = checkbox.form;
    const item = checkbox.closest('.subtask-item');
    const detailRow = form.closest('.subtask-detail-row');
    const indicator = item.querySelector('.save-indicator');
    const labelText = item.querySelector('label span');

    indicator.dataset.state = 'saving';
    indicator.textContent = 'Saving';
    checkbox.disabled = true;

    try {
      await saveSubtask(form);

      labelText.classList.toggle('done-text', checkbox.checked);

      const checkboxes = Array.from(detailRow.querySelectorAll('.subtask-toggle-form input[type="checkbox"]'));
      const completed = checkboxes.filter(function (input) { return input.checked; }).length;
      const progress = detailRow.querySelector('.detail-progress');
      if (progress) progress.textContent = completed + ' of ' + checkboxes.length + ' steps complete';

      const status = detailRow.previousElementSibling?.querySelector('.status-select');
      if (status) {
        const nextStatus = completed === checkboxes.length ? 'completed' : 'in-progress';
        const option = Array.from(status.options).find(function (choice) {
          return choice.textContent.trim().toLowerCase().replace(/\s+/g, '-') === nextStatus;
        });
        if (option) {
          status.value = option.value;
          status.dataset.status = nextStatus;
          status.className = 'status-select status-' + nextStatus;
        }
      }

      indicator.dataset.state = 'saved';
      indicator.textContent = 'Saved';
      window.setTimeout(function () {
        if (indicator.dataset.state === 'saved') {
          indicator.textContent = '';
          delete indicator.dataset.state;
        }
      }, 1800);
    } catch (error) {
      checkbox.checked = previousValue;
      indicator.dataset.state = 'error';
      const reason = error instanceof Error && error.message
        ? error.message
        : 'Please check your connection and try again.';
      indicator.textContent = 'Not saved: ' + reason;
    } finally {
      checkbox.disabled = false;
    }
  });
});
