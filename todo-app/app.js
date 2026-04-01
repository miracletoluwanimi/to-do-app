document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const taskCount = document.getElementById('task-count');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Initialize App
    renderTodos();

    // -- Event Listeners -- //

    // Add new task
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text) {
            addTodo(text);
            todoInput.value = ''; // clear input
        }
    });

    // Filter tasks
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Apply filter
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Delegate events for toggle and delete
    todoList.addEventListener('click', (e) => {
        const item = e.target.closest('.todo-item');
        if (!item) return;

        const id = parseInt(item.dataset.id);

        if (e.target.closest('.delete-btn')) {
            deleteTodo(id, item);
        } else if (e.target.closest('.checkbox-container') || e.target.closest('.todo-text')) {
            toggleTodo(id);
        }
    });

    // -- App Functions -- //

    function addTodo(text) {
        const newTodo = {
            id: Date.now(),
            text,
            completed: false
        };
        
        todos.push(newTodo);
        saveTodos();
        
        // If viewing "completed", switch to "all" to see the newly added task
        if (currentFilter === 'completed') {
            document.querySelector('[data-filter="all"]').click();
        } else {
            renderTodos();
        }
    }

    function toggleTodo(id) {
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos();
        renderTodos();
    }

    function deleteTodo(id, element) {
        // Apply deleting animation class to trigger fadeOut
        element.classList.add('deleting');
        
        // Wait for CSS animation to finish before removing from state and DOM
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }, 300); // Wait 300ms (matches the CSS transition duration)
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
        updateTaskCount();
    }

    function updateTaskCount() {
        // Count only active (uncompleted) tasks
        const activeCount = todos.filter(t => !t.completed).length;
        taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`;
    }

    function renderTodos() {
        // Clear list
        todoList.innerHTML = '';

        // Filter tasks
        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(t => t.completed);
        }

        // Render empty state if applicable
        if (filteredTodos.length === 0) {
            let message = 'No tasks found.';
            if (currentFilter === 'active') message = 'No active tasks.';
            if (currentFilter === 'completed') message = 'No completed tasks yet.';

            todoList.innerHTML = `
                <div class="empty-state">
                    <i class="fa-regular fa-clipboard"></i>
                    <p>${message}</p>
                </div>
            `;
            updateTaskCount();
            return;
        }

        // Render todo items
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;

            li.innerHTML = `
                <div class="checkbox-container">
                    <i class="fas fa-check"></i>
                </div>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
                <button class="delete-btn" aria-label="Delete task" title="Delete task">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;
            todoList.appendChild(li);
        });

        // Ensure task count is visually updated
        updateTaskCount();
    }

    // Utility: Prevents XSS attacks via task input
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
