// 투두리스트 데이터 관리
class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentView = 'list';
        this.editingId = null;
        this.init();
    }

    init() {
        // DOM 요소
        this.todoInput = document.getElementById('todoInput');
        this.todoDate = document.getElementById('todoDate');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.listTab = document.getElementById('listTab');
        this.calendarTab = document.getElementById('calendarTab');
        this.viewList = document.getElementById('viewList');
        this.viewCalendar = document.getElementById('viewCalendar');
        this.calendar = document.getElementById('calendar');

        // 오늘 날짜 기본값
        this.todoDate.value = this.getToday();

        // 이벤트 바인딩
        this.addBtn.addEventListener('click', () => this.handleAddOrEdit());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleAddOrEdit();
        });
        this.listTab.addEventListener('click', () => this.switchView('list'));
        this.calendarTab.addEventListener('click', () => this.switchView('calendar'));

        // 최초 렌더링
        this.render();
    }

    getToday() {
        const d = new Date();
        return d.toISOString().slice(0, 10);
    }

    saveToStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    handleAddOrEdit() {
        const text = this.todoInput.value.trim();
        const date = this.todoDate.value;
        if (!text || !date) return;

        if (this.editingId) {
            // 수정
            const todo = this.todos.find(t => t.id === this.editingId);
            if (todo) {
                todo.text = text;
                todo.date = date;
            }
            this.editingId = null;
            this.addBtn.textContent = '추가';
        } else {
            // 추가
            const todo = {
                id: Date.now(),
                text,
                date,
                completed: false
            };
            this.todos.unshift(todo);
        }
        this.todoInput.value = '';
        this.todoDate.value = this.getToday();
        this.saveToStorage();
        this.render();
    }

    handleEdit(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            this.todoInput.value = todo.text;
            this.todoDate.value = todo.date;
            this.editingId = id;
            this.addBtn.textContent = '수정';
            this.todoInput.focus();
        }
    }

    handleDelete(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveToStorage();
        this.render();
    }

    handleToggle(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToStorage();
            this.render();
        }
    }

    switchView(view) {
        this.currentView = view;
        if (view === 'list') {
            this.viewList.style.display = '';
            this.viewCalendar.style.display = 'none';
            this.listTab.classList.add('active');
            this.calendarTab.classList.remove('active');
        } else {
            this.viewList.style.display = 'none';
            this.viewCalendar.style.display = '';
            this.listTab.classList.remove('active');
            this.calendarTab.classList.add('active');
            this.renderCalendar();
        }
    }

    render() {
        // 리스트 뷰 렌더링
        if (this.todos.length === 0) {
            this.todoList.innerHTML = '<li class="empty-state">할 일을 추가해보세요!</li>';
        } else {
            this.todoList.innerHTML = this.todos.map(todo => `
                <li class="todo-item${todo.completed ? ' completed' : ''}">
                    <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} onclick="todoApp.handleToggle(${todo.id})">
                    <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                    <span class="todo-date">${todo.date}</span>
                    <button class="edit-btn" onclick="todoApp.handleEdit(${todo.id})">수정</button>
                    <button class="delete-btn" onclick="todoApp.handleDelete(${todo.id})">삭제</button>
                </li>
            `).join('');
        }
        if (this.currentView === 'calendar') {
            this.renderCalendar();
        }
    }

    renderCalendar() {
        // 달력 렌더링 (간단한 월 달력)
        const today = new Date();
        let year, month;
        // 현재 보고 있는 달을 저장 (추후 확장 가능)
        if (!this.calendarYear || !this.calendarMonth) {
            year = today.getFullYear();
            month = today.getMonth();
            this.calendarYear = year;
            this.calendarMonth = month;
        } else {
            year = this.calendarYear;
            month = this.calendarMonth;
        }
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDay = firstDay.getDay();
        const totalDays = lastDay.getDate();

        // 헤더
        let html = `<div class="calendar-header">
            <button onclick="todoApp.changeMonth(-1)">&lt;</button>
            <span>${year}년 ${month + 1}월</span>
            <button onclick="todoApp.changeMonth(1)">&gt;</button>
        </div>`;
        html += '<table class="calendar-table"><thead><tr>';
        const weekDays = ['일', '월', '화', '수', '목', '금', '토'];
        for (let d of weekDays) html += `<th>${d}</th>`;
        html += '</tr></thead><tbody><tr>';

        // 빈칸
        for (let i = 0; i < startDay; i++) html += '<td></td>';
        // 날짜
        for (let day = 1; day <= totalDays; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = dateStr === this.getToday();
            const todosForDay = this.todos.filter(t => t.date === dateStr);
            html += `<td class="${isToday ? 'today' : ''}">
                <div>${day}</div>
                <ul class="calendar-todo-list">
                    ${todosForDay.map(t => `<li class="calendar-todo-item${t.completed ? ' completed' : ''}">${this.escapeHtml(t.text)}</li>`).join('')}
                </ul>
            </td>`;
            if ((startDay + day) % 7 === 0 && day !== totalDays) html += '</tr><tr>';
        }
        // 마지막 빈칸
        const remain = (startDay + totalDays) % 7;
        if (remain !== 0) for (let i = remain; i < 7; i++) html += '<td></td>';
        html += '</tr></tbody></table>';
        this.calendar.innerHTML = html;
    }

    changeMonth(diff) {
        this.calendarMonth += diff;
        if (this.calendarMonth < 0) {
            this.calendarMonth = 11;
            this.calendarYear--;
        } else if (this.calendarMonth > 11) {
            this.calendarMonth = 0;
            this.calendarYear++;
        }
        this.renderCalendar();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 전역 인스턴스
const todoApp = new TodoApp();
