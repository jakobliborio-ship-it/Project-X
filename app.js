
/* =====================================
   PROJECT X — APPLICATION
   Tasks, Goals, Habits & Weekly Review
===================================== */

const STORAGE_KEY = "projectX_data";

const defaultData = {
  tasks: [],
  goals: [],
  habits: [],
  reviews: {}
};

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      ...defaultData,
      ...(saved || {})
    };
  } catch {
    return { ...defaultData };
  }
}

let data = loadData();

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  updateDashboard();
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

/* =====================================
   TASKS
===================================== */

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");

function renderTasks() {
  taskList.replaceChildren();

  if (data.tasks.length === 0) {
    taskList.append(
      createElement("p", "", "No tasks yet. Add your first task above.")
    );
    return;
  }

  data.tasks.forEach(task => {
    const row = createElement("div", "task");

    const left = createElement("div");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.style.width = "auto";
    checkbox.style.margin = "0 10px 0 0";

    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveData();
      renderTasks();
    });

    const title = createElement(
      "span",
      task.completed ? "completed" : "",
      task.title
    );

    left.append(checkbox, title);

    if (task.date) {
      left.append(
        createElement("p", "stat-label", "Due: " + task.date)
      );
    }

    const remove = createElement("button", "btn btn-secondary", "Delete");

    remove.type = "button";
    remove.addEventListener("click", () => {
      data.tasks = data.tasks.filter(item => item.id !== task.id);
      saveData();
      renderTasks();
    });

    row.append(left, remove);
    taskList.append(row);
  });
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = taskInput.value.trim();
  if (!title) return;

  data.tasks.push({
    id: crypto.randomUUID(),
    title,
    date: taskDate.value,
    completed: false
  });

  taskInput.value = "";
  taskDate.value = "";

  saveData();
  renderTasks();
});

/* =====================================
   GOALS
===================================== */

const goalInput = document.getElementById("goalInput");
const goalList = document.getElementById("goalList");

function renderGoals() {
  goalList.replaceChildren();

  if (data.goals.length === 0) {
    goalList.append(createElement("p", "", "No goals yet."));
    return;
  }

  data.goals.forEach(goal => {
    const row = createElement("div", "task");
    const title = createElement("span", "", goal.title);

    const remove = createElement("button", "btn btn-secondary", "Delete");

    remove.type = "button";
    remove.addEventListener("click", () => {
      data.goals = data.goals.filter(item => item.id !== goal.id);
      saveData();
      renderGoals();
    });

    row.append(title, remove);
    goalList.append(row);
  });
}

document.getElementById("addGoal").addEventListener("click", () => {
  const title = goalInput.value.trim();
  if (!title) return;

  data.goals.push({
    id: crypto.randomUUID(),
    title
  });

  goalInput.value = "";
  saveData();
  renderGoals();
});

/* =====================================
   HABITS
===================================== */

const habitInput = document.getElementById("habitInput");
const habitList = document.getElementById("habitList");

function todayKey() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function renderHabits() {
  habitList.replaceChildren();

  if (data.habits.length === 0) {
    habitList.append(createElement("p", "", "No habits yet."));
    return;
  }

  data.habits.forEach(habit => {
    const row = createElement("div", "task");
    const left = createElement("div");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.style.width = "auto";
    checkbox.style.margin = "0 10px 0 0";
    checkbox.checked = habit.completedOn === todayKey();

    checkbox.addEventListener("change", () => {
      habit.completedOn = checkbox.checked ? todayKey() : "";
      saveData();
    });

    left.append(
      checkbox,
      createElement("span", "", habit.title)
    );

    const remove = createElement("button", "btn btn-secondary", "Delete");

    remove.type = "button";
    remove.addEventListener("click", () => {
      data.habits = data.habits.filter(item => item.id !== habit.id);
      saveData();
      renderHabits();
    });

    row.append(left, remove);
    habitList.append(row);
  });
}

document.getElementById("addHabit").addEventListener("click", () => {
  const title = habitInput.value.trim();
  if (!title) return;

  data.habits.push({
    id: crypto.randomUUID(),
    title,
    completedOn: ""
  });

  habitInput.value = "";
  saveData();
  renderHabits();
});

/* =====================================
   WEEKLY REVIEW
===================================== */

const reviewInput = document.getElementById("reviewInput");
const reviewStatus = document.getElementById("reviewStatus");

function currentWeekKey() {
  const date = new Date();
  const day = date.getDay() || 7;

  date.setDate(date.getDate() - day + 1);

  const year = date.getFullYear();
  const start = new Date(year, 0, 1);
  const week = Math.ceil(
    (((date - start) / 86400000) + start.getDay() + 1) / 7
  );

  return `${year}-W${week}`;
}

function loadReview() {
  reviewInput.value = data.reviews[currentWeekKey()] || "";
}

document.getElementById("saveReview").addEventListener("click", () => {
  data.reviews[currentWeekKey()] = reviewInput.value;
  saveData();
  reviewStatus.textContent = "Your review has been saved.";
});

/* =====================================
   DASHBOARD
===================================== */

function updateDashboard() {
  const completed = data.tasks.filter(task => task.completed).length;
  const active = data.tasks.length - completed;

  const progress = data.tasks.length
    ? Math.round((completed / data.tasks.length) * 100)
    : 0;

  document.getElementById("completedCount").textContent = completed;
  document.getElementById("activeCount").textContent = active;
  document.getElementById("progressNumber").textContent = progress + "%";
  document.getElementById("progressFill").style.width = progress + "%";
}

/* =====================================
   INITIALIZE APP
===================================== */

function initializeApp() {
  renderTasks();
  renderGoals();
  renderHabits();
  loadReview();
  updateDashboard();
}

initializeApp();
