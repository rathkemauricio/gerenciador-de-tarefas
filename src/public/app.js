// ============================================================
// app.js — JavaScript do Frontend
// Gerencia toda a interação do usuário com a interface:
// autenticação, criação/listagem/edição/exclusão de tarefas.
//
// Nota: Este arquivo usa programação procedural básica com
// funções organizadas por responsabilidade (sem frameworks),
// para manter o frontend simples e educativo.
// ============================================================

// ============================================================
// CONSTANTES
// ============================================================
const API_BASE = '/api';

// ============================================================
// ESTADO GLOBAL (simples, sem framework)
// ============================================================
const state = {
    currentUser: null,
    tasks: [],
    currentMonth: new Date().getMonth(),
    currentYear: new Date().getFullYear(),
};

// ============================================================
// UTILITÁRIOS DE UI
// ============================================================

/** Exibe uma notificação toast temporária */
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');

    // Remove automático após 3 segundos
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

/** Exibe ou esconde uma tela */
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}

/** Exibe uma mensagem de feedback no formulário de auth */
function showAuthMessage(text, type = 'error') {
    const el = document.getElementById('auth-message');
    el.textContent = text;
    el.className = `message ${type}`;
    el.classList.remove('hidden');
}

/** Alterna entre as abas de Login e Cadastro */
function showTab(tab) {
    document.getElementById('form-login').classList.toggle('hidden', tab !== 'login');
    document.getElementById('form-register').classList.toggle('hidden', tab !== 'register');
    document.getElementById('tab-login').classList.toggle('active', tab === 'login');
    document.getElementById('tab-register').classList.toggle('active', tab === 'register');
    document.getElementById('auth-message').classList.add('hidden');
}

/** Formata uma data para exibição */
function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ============================================================
// CAMADA DE COMUNICAÇÃO COM A API (Fetch)
// ============================================================

/** Faz uma requisição à API e retorna os dados JSON */
async function apiRequest(path, method = 'GET', body = null) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' },
    };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(`${API_BASE}${path}`, options);
    const data = await response.json();

    // Anexa o status HTTP para verificação
    data._status = response.status;
    return data;
}

// ============================================================
// AUTENTICAÇÃO
// ============================================================

/** Verifica se o usuário já está logado ao carregar a página */
async function checkAuthSession() {
    try {
        const data = await apiRequest('/users/profile');
        if (data.success) {
            state.currentUser = data.user;
            enterDashboard();
        }
    } catch {
        // Não está logado — permanece na tela de auth
    }
}

/** Trata o envio do formulário de Login */
async function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const data = await apiRequest('/users/login', 'POST', { email, password });
        if (data.success) {
            state.currentUser = data.user;
            enterDashboard();
        } else {
            showAuthMessage(data.message);
        }
    } catch {
        showAuthMessage('Erro de conexão. Tente novamente.');
    }
}

/** Trata o envio do formulário de Cadastro */
async function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
        const data = await apiRequest('/users/register', 'POST', { name, email, password });
        if (data.success) {
            showAuthMessage('Conta criada! Faça login para continuar.', 'success');
            document.getElementById('form-register').reset();
            setTimeout(() => showTab('login'), 1500);
        } else {
            showAuthMessage(data.message);
        }
    } catch {
        showAuthMessage('Erro de conexão. Tente novamente.');
    }
}

/** Faz logout do usuário */
async function handleLogout() {
    try {
        await apiRequest('/users/logout', 'POST');
        state.currentUser = null;
        state.tasks = [];
        showScreen('auth-screen');
        showTab('login');
    } catch {
        showToast('Erro ao fazer logout.', 'error');
    }
}

// ============================================================
// DASHBOARD
// ============================================================

/** Configura e exibe o dashboard após login */
function enterDashboard() {
    document.getElementById('user-greeting').textContent =
        `Olá, ${state.currentUser.name} 👋`;
    showScreen('dashboard-screen');
    loadTasks();
}

// ============================================================
// TAREFAS — Comunicação com API
// ============================================================

/** Carrega as tarefas do usuário logado */
async function loadTasks() {
    const loadingEl = document.getElementById('tasks-loading');
    const boardEl = document.getElementById('tasks-board');
    const emptyEl = document.getElementById('tasks-empty');

    loadingEl.classList.remove('hidden');
    if (boardEl) boardEl.classList.add('hidden');
    emptyEl.classList.add('hidden');

    try {
        const data = await apiRequest('/tasks');
        if (data.success) {
            state.tasks = data.tasks;
            renderTasks();
        }
    } catch {
        showToast('Erro ao carregar tarefas.', 'error');
    } finally {
        loadingEl.classList.add('hidden');
    }
}

/** Trata o formulário de criar tarefa */
async function handleCreateTask(event) {
    event.preventDefault();
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-description').value;
    const dueDate = document.getElementById('task-due-date').value || null;

    try {
        const data = await apiRequest('/tasks', 'POST', { title, description, dueDate });
        if (data.success) {
            state.tasks.unshift(data.task); // Adiciona no início da lista
            renderTasks();
            document.getElementById('form-create-task').reset();
            showToast('Tarefa criada com sucesso!', 'success');
        } else {
            showToast(data.message, 'error');
        }
    } catch {
        showToast('Erro ao criar tarefa.', 'error');
    }
}

/** Altera o status de uma tarefa */
async function handleStatusChange(taskId, newStatus) {
    try {
        const data = await apiRequest(`/tasks/${taskId}/status`, 'PATCH', { status: newStatus });
        if (data.success) {
            // Atualiza a tarefa no estado local
            const idx = state.tasks.findIndex(t => t.id === taskId);
            if (idx !== -1) state.tasks[idx] = data.task;
            renderTasks();
            showToast(data.message, 'success');
        }
    } catch {
        showToast('Erro ao atualizar tarefa.', 'error');
    }
}

/** Exclui uma tarefa */
async function handleDeleteTask(taskId) {
    if (!confirm('Tem certeza que deseja excluir esta tarefa?')) return;

    try {
        const data = await apiRequest(`/tasks/${taskId}`, 'DELETE');
        if (data.success) {
            state.tasks = state.tasks.filter(t => t.id !== taskId);
            renderTasks();
            showToast('Tarefa excluída.', 'info');
        }
    } catch {
        showToast('Erro ao excluir tarefa.', 'error');
    }
}

// ============================================================
// MODAL DE EDIÇÃO
// ============================================================

/** Abre o modal de edição para a tarefa especificada */
function openEditModal(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    document.getElementById('edit-task-id').value = task.id;
    document.getElementById('edit-title').value = task.title;
    document.getElementById('edit-description').value = task.description || '';
    document.getElementById('edit-due-date').value = task.dueDate ? task.dueDate.split('T')[0] : '';

    document.getElementById('edit-modal').classList.remove('hidden');
}

/** Fecha o modal de edição */
function closeEditModal(event) {
    // Fecha se clicar no overlay ou no botão de fechar
    if (event && event.target !== document.getElementById('edit-modal')) return;
    document.getElementById('edit-modal').classList.add('hidden');
}

/** Trata o formulário de edição de tarefa */
async function handleUpdateTask(event) {
    event.preventDefault();
    const taskId = parseInt(document.getElementById('edit-task-id').value);
    const title = document.getElementById('edit-title').value;
    const description = document.getElementById('edit-description').value;
    const dueDate = document.getElementById('edit-due-date').value || null;

    try {
        const data = await apiRequest(`/tasks/${taskId}`, 'PUT', { title, description, dueDate });
        if (data.success) {
            const idx = state.tasks.findIndex(t => t.id === taskId);
            if (idx !== -1) state.tasks[idx] = data.task;
            renderTasks();
            document.getElementById('edit-modal').classList.add('hidden');
            showToast('Tarefa atualizada!', 'success');
        } else {
            showToast(data.message, 'error');
        }
    } catch {
        showToast('Erro ao atualizar tarefa.', 'error');
    }
}

// ============================================================
// RENDERIZAÇÃO DA LISTA DE TAREFAS
// ============================================================

/** Atualiza as estatísticas exibidas no cabeçalho */
function updateStats() {
    const total = state.tasks.length;
    const done = state.tasks.filter(t => t.status === 'done').length;
    const inProgress = state.tasks.filter(t => t.status === 'in_progress').length;
    const pending = total - done - inProgress;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-pending').textContent = pending;
    document.getElementById('stat-in-progress').textContent = inProgress;
    document.getElementById('stat-done').textContent = done;
}

function createTaskCardHTML(task) {
    const isDone = task.status === 'done';
    const isPending = task.status === 'pending';
    const isInProgress = task.status === 'in_progress';

    let statusLabel = 'Pendente';
    if (isDone) statusLabel = 'Concluída';
    if (isInProgress) statusLabel = 'Em andamento';

    return `
    <li class="task-card ${isDone ? 'done' : ''}">
      <div class="task-content">
        <div class="task-header">
           <div class="task-title">${escapeHtml(task.title)}</div>
           <div class="task-actions">
             <button
               class="btn btn-outline btn-icon"
               title="Editar tarefa"
               onclick="openEditModal(${task.id})"
             >✏️</button>
             <button
               class="btn btn-danger btn-icon"
               title="Excluir tarefa"
               onclick="handleDeleteTask(${task.id})"
             >🗑️</button>
           </div>
        </div>
        ${task.description
            ? `<div class="task-description">${escapeHtml(task.description)}</div>`
            : ''}
        
        <div class="task-footer">
            <div class="task-meta">
              <span class="task-badge ${task.status}">${statusLabel}</span>
              <span class="task-date">Criado em: ${formatDate(task.createdAt)}</span>
              ${task.dueDate ? `<span class="task-due-date">📅 Para: ${formatDate(task.dueDate)}</span>` : `<span class="task-due-date">Sem limite</span>`}
            </div>
            <div class="task-status-control">
               <select class="status-select ${task.status}" onchange="handleStatusChange(${task.id}, this.value)">
                 <option value="pending" ${isPending ? 'selected' : ''}>Pendente</option>
                 <option value="in_progress" ${isInProgress ? 'selected' : ''}>Em andamento</option>
                 <option value="done" ${isDone ? 'selected' : ''}>Concluído</option>
               </select>
            </div>
        </div>
      </div>
    </li>
  `;
}

/** Renderiza a lista completa de tarefas no DOM */
function renderTasks() {
    const boardEl = document.getElementById('tasks-board');
    const emptyEl = document.getElementById('tasks-empty');

    const listPending = document.getElementById('list-pending');
    const listInProgress = document.getElementById('list-in-progress');
    const listDone = document.getElementById('list-done');

    updateStats();

    if (state.tasks.length === 0) {
        if (boardEl) boardEl.classList.add('hidden');
        emptyEl.classList.remove('hidden');
        return;
    }

    emptyEl.classList.add('hidden');
    if (boardEl) boardEl.classList.remove('hidden');

    // Filtra as tarefas por status
    const pendingTasks = state.tasks.filter(t => t.status === 'pending');
    const inProgressTasks = state.tasks.filter(t => t.status === 'in_progress');
    const doneTasks = state.tasks.filter(t => t.status === 'done');

    if (listPending) listPending.innerHTML = pendingTasks.map(createTaskCardHTML).join('');
    if (listInProgress) listInProgress.innerHTML = inProgressTasks.map(createTaskCardHTML).join('');
    if (listDone) listDone.innerHTML = doneTasks.map(createTaskCardHTML).join('');

    // Atualiza o calendário sempre que a lista de tarefas é renderizada
    renderCalendar();

    // Atualiza o contador de notificações
    updateNotifications();
}

// ============================================================
// NOTIFICAÇÕES (Tarefas vencendo hoje)
// ============================================================

/** Calcula e mostra tarefas que vencem hoje */
function updateNotifications() {
    const badge = document.getElementById('notification-badge');
    const list = document.getElementById('notification-list');

    if (!badge || !list) return;

    // Tarefas pendentes ou em andamento que têm `dueDate` == hoje
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const tasksDueToday = state.tasks.filter(t => {
        if (t.status === 'done' || !t.dueDate) return false;
        const taskDateStr = t.dueDate.split('T')[0];
        return taskDateStr === todayStr;
    });

    if (tasksDueToday.length > 0) {
        badge.textContent = tasksDueToday.length;
        badge.classList.remove('hidden');

        list.innerHTML = tasksDueToday.map(t => `
            <li class="notification-item" onclick="openEditModal(${t.id}); toggleNotifications()">
                <div class="notif-title">${escapeHtml(t.title)}</div>
                <div class="notif-desc">Vence hoje!</div>
            </li>
        `).join('');
    } else {
        badge.classList.add('hidden');
        list.innerHTML = `<li class="notification-item empty">Nenhuma tarefa vencendo hoje.</li>`;
    }
}

/** Mostra ou esconde o dropdown de notificações */
function toggleNotifications() {
    const dropdown = document.getElementById('notification-dropdown');
    if (dropdown) {
        dropdown.classList.toggle('hidden');
    }
}

// Fechar dropdown de notificação se o usuário clicar fora
document.addEventListener('click', (event) => {
    const wrapper = event.target.closest('.notification-wrapper');
    const dropdown = document.getElementById('notification-dropdown');
    if (!wrapper && dropdown && !dropdown.classList.contains('hidden')) {
        dropdown.classList.add('hidden');
    }
});

// ============================================================
// CALENDÁRIO
// ============================================================

const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/** Altera o mês atual do calendário exibido */
function changeMonth(delta) {
    state.currentMonth += delta;
    if (state.currentMonth < 0) {
        state.currentMonth = 11;
        state.currentYear--;
    } else if (state.currentMonth > 11) {
        state.currentMonth = 0;
        state.currentYear++;
    }
    renderCalendar();
}

/** Renderiza o grid de dias e as tarefas que expiram neles */
function renderCalendar() {
    const calendarSection = document.getElementById('calendar-section');
    if (!calendarSection) return;

    if (state.tasks.length === 0) {
        calendarSection.classList.add('hidden');
        return;
    }
    calendarSection.classList.remove('hidden');

    const monthYearText = document.getElementById('calendar-month-year');
    const daysContainer = document.getElementById('calendar-days');

    monthYearText.textContent = `${monthNames[state.currentMonth]} de ${state.currentYear}`;
    daysContainer.innerHTML = '';

    const firstDay = new Date(state.currentYear, state.currentMonth, 1).getDay(); // Dia da semana que inicia o mês (0 = dom)
    const daysInMonth = new Date(state.currentYear, state.currentMonth + 1, 0).getDate(); // Total de dias no mês
    const startOffset = firstDay;

    const today = new Date();
    const isCurrentMonth = today.getMonth() === state.currentMonth && today.getFullYear() === state.currentYear;
    const currentDayNumber = today.getDate();

    // Filtra tarefas que pertencem a este mês (usando dueDate ou createdAt se não houver data limite)
    const tasksInThisMonth = state.tasks.filter(t => {
        const targetDate = t.dueDate || t.createdAt;
        if (!targetDate) return false;

        // Assegurar que o split não quebre (o formato que salvamos/chega da db é ISO "2026-03-09T...")
        const parts = targetDate.split('T')[0].split('-');
        if (parts.length < 3) return false;

        const taskYear = parseInt(parts[0]);
        const taskMonth = parseInt(parts[1]) - 1; // Mês no JS é 0-indexed

        return taskYear === state.currentYear && taskMonth === state.currentMonth;
    });

    const totalCells = Math.ceil((daysInMonth + startOffset) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
        const div = document.createElement('div');
        div.className = 'calendar-day';

        if (i < startOffset || i >= startOffset + daysInMonth) {
            div.classList.add('empty');
        } else {
            const dayNum = i - startOffset + 1;

            if (isCurrentMonth && dayNum === currentDayNumber) {
                div.classList.add('today');
            }

            // Puxa as tarefas do dia específico considerando dueDate ou createdAt
            const tasksToday = tasksInThisMonth.filter(t => {
                const targetDate = t.dueDate || t.createdAt;
                const parts = targetDate.split('T')[0].split('-');
                const dt = parseInt(parts[2]);
                return dt === dayNum;
            });

            // Se tiver tarefas, torna o div da data clicável
            if (tasksToday.length > 0) {
                div.classList.add('has-tasks');
                div.onclick = () => openDayModal(state.currentYear, state.currentMonth, dayNum, tasksToday);
            }

            // HTML: número do dia + "dots" de tarefa
            div.innerHTML = `
                <div class="day-number">${dayNum}</div>
                ${tasksToday.map(t => {
                const statusClass = t.status === 'done' ? 'done' : (t.status === 'in_progress' ? 'in_progress' : '');
                return `<div class="calendar-task-dot ${statusClass}" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</div>`;
            }).join('')}
            `;
        }

        daysContainer.appendChild(div);
    }
}

/** Traz o Modal do dia com a lista de tasks */
function openDayModal(year, month, day, tasks) {
    const modal = document.getElementById('calendar-day-modal');
    const title = document.getElementById('day-modal-title');
    const list = document.getElementById('day-modal-tasks');
    const emptyState = document.getElementById('day-modal-empty');

    const dateStr = `${day.toString().padStart(2, '0')}/${(month + 1).toString().padStart(2, '0')}/${year}`;
    title.textContent = `Tarefas de ${dateStr}`;

    list.innerHTML = '';

    if (!tasks || tasks.length === 0) {
        list.classList.add('hidden');
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        list.classList.remove('hidden');
        list.innerHTML = tasks.map(createTaskCardHTML).join('');
    }

    modal.classList.remove('hidden');
}

/** Fecha o modal do dia */
function closeDayModal(event) {
    if (event && event.target !== document.getElementById('calendar-day-modal')) return;
    document.getElementById('calendar-day-modal').classList.add('hidden');
}

/** Previne XSS ao renderizar conteúdo do usuário no HTML */
function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str || ''));
    return div.innerHTML;
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    checkAuthSession();
});
