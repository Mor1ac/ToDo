const burgerMenu = document.querySelector(".burger-menu");
const sideDrawer = document.getElementById("sideDrawer");
const overlay = document.getElementById("overlay");
const toggleBtn = document.getElementById("theme__toggle");
const rootElement = document.documentElement;

function toggleMenu() {
  sideDrawer.classList.toggle("open");
  overlay.classList.toggle("active");
}

if (burgerMenu) {
  burgerMenu.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMenu();
  });
}

if (overlay) {
  overlay.addEventListener("click", toggleMenu);
}

function updateImages(theme) {
  const themeImages = document.querySelectorAll(".theme-dependent-img");
  themeImages.forEach((img) => {
    const newSrc = img.getAttribute(`data-${theme}`);
    if (newSrc) img.src = newSrc;
  });
}

if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    const currentTheme = rootElement.getAttribute("data-theme") || "dark";
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    rootElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);

    updateImages(newTheme);
  });
}

const savedTheme = localStorage.getItem("theme");
rootElement.setAttribute("data-theme", savedTheme || "dark");
updateImages(savedTheme || "dark");

/* =========================
   TODO LOGIC
========================= */

const todoInput = document.getElementById("todo-input");
const addBtn = document.getElementById("add-btn");
const clearBtn = document.getElementById("clear-btn");
const todoList = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");
const todoCounter = document.getElementById("todo-counter");
const filterBtns = document.querySelectorAll(".filter-btn");

const modalCover = document.querySelector("#modal-cover");
const modalContent = document.querySelector("#modal-content");
const modalClose = document.querySelector("#modal-close");

const modalCoverDel = document.querySelector("#modal-cover-del");
const modalContentDel = document.querySelector("#modal-content-del");
const modalCancel = document.querySelector("#modal-cancel");
const modalConfirm = document.querySelector("#modal-confirm");

let todos = JSON.parse(localStorage.getItem("todos")) || [];
let currentFilter = "all";
let editingTodo = null;

function saveAndRender() {
  localStorage.setItem("todos", JSON.stringify(todos));
  renderTodos();
}

/* RENDER */
function renderTodos() {
  todoList.innerHTML = "";

  const filteredTodos = todos.filter((todo) => {
    if (currentFilter === "active") return !todo.completed;
    if (currentFilter === "completed") return todo.completed;
    return true;
  });

  if (filteredTodos.length === 0) {
    emptyState.style.display = "flex";
    todoList.style.display = "none";
  } else {
    emptyState.style.display = "none";
    todoList.style.display = "block";
  }

  filteredTodos.forEach((todo) => {
    const li = document.createElement("li");
    li.className = `todo-item ${todo.completed ? "completed" : ""}`;

    li.innerHTML = `
      <div class="todo-item-left">
        <input type="checkbox" class="todo-checkbox" ${todo.completed ? "checked" : ""}>
        <div class="todo-content-wrapper">
          <span class="todo-text">${todo.text}</span>
          <div class="todo-timers">
            <span class="todo-date">📅 ${todo.createdAt}</span>
            ${todo.updatedAt ? `<span>✏️ ${todo.updatedAt}</span>` : ""}
          </div>
        </div>
      </div>

      <div class="todo-item-actions">
        <button class="edit-todo-btn">
          ✏️
        </button>

        <button class="delete-todo-btn">
          🗑️
        </button>
      </div>
    `;

    li.querySelector(".todo-checkbox").addEventListener("change", (e) => {
      todo.completed = e.target.checked;
      saveAndRender();
    });

    li.querySelector(".delete-todo-btn").addEventListener("click", () => {
      todos = todos.filter((t) => t.id !== todo.id);
      saveAndRender();
    });

    li.querySelector(".edit-todo-btn").addEventListener("click", () => {
      modalCover.style.display = "flex";
      modalContent.style.display = "flex";

      editingTodo = todo;
      const input = modalContent.querySelector("input");
      if (input) input.value = todo.text;
    });

    todoList.appendChild(li);
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  todoCounter.textContent = `${activeCount} tasks left`;
}

function createTodo() {
  const text = todoInput.value.trim();
  if (text === "") return;

  const now = new Date().toLocaleString("ru-RU");

  todos.push({
    id: Date.now(),
    text,
    completed: false,
    createdAt: now,
    updatedAt: null,
  });

  todoInput.value = "";
  saveAndRender();
}

if (addBtn) addBtn.addEventListener("click", createTodo);

if (todoInput) {
  todoInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") createTodo();
  });
}

if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    if (todos.length === 0) return;
    modalCoverDel.style.display = "flex";
    modalContentDel.style.display = "flex";
  });
}
if (modalCancel) {
  modalCancel.addEventListener("click", () => {
    modalCoverDel.style.display = "none";
    modalContentDel.style.display = "none";
  });
}

if (modalConfirm) {
  modalConfirm.addEventListener("click", () => {
    todos = [];
    modalCoverDel.style.display = "none";
    modalContentDel.style.display = "none";

    saveAndRender();
  });
}
if (modalClose) {
  modalClose.addEventListener("click", () => {
    modalCover.style.display = "none";
    modalContent.style.display = "none";
    editingTodo = null;
  });
}

const modalSave = document.querySelector("#modal-save");

if (modalSave) {
  modalSave.addEventListener("click", () => {
    const input = modalContent.querySelector("input");
    const newText = input.value.trim();

    if (!newText || !editingTodo) return;

    editingTodo.text = newText;
    editingTodo.updatedAt = new Date().toLocaleString("ru-RU");

    modalCover.style.display = "none";
    modalContent.style.display = "none";
    editingTodo = null;

    saveAndRender();
  });
}

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTodos();
  });
});

renderTodos();
