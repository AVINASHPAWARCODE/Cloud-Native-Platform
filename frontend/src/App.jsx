
import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, BarChart3, CalendarDays,
  Check, CheckCircle2, ChevronDown, Clock3, Command,
  Filter, LayoutDashboard, Layers3, List, ListTodo,
  Menu, Moon, MoreHorizontal, Plus, Search, Settings,
  Sparkles, Sun, Target, Trash2, X
} from "lucide-react";
import "./App.css";

const API = "/api";

const initialActivity = [
  { title: "Workspace initialized", detail: "Welcome to TaskFlow Pro", time: "Just now", type: "system" }
];

function getTaskStage(task) {
  if (task.completed || task.status === "Completed") return "Completed";
  if (task.status === "In Progress") return "In Progress";
  return "To Do";
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeView, setActiveView] = useState("Board");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activities, setActivities] = useState(initialActivity);
  const [form, setForm] = useState({ title: "", description: "" });

  function addActivity(title, detail, type = "update") {
    setActivities((previous) => [
      { title, detail, time: "Just now", type },
      ...previous
    ].slice(0, 6));
  }

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/tasks`);

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message || "Unable to connect to the backend");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function createTask(event) {
    event.preventDefault();

    if (!form.title.trim()) return;

    try {
      const response = await fetch(`${API}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim() || null
        })
      });

      if (!response.ok) {
        throw new Error("Task creation failed");
      }

      const created = await response.json();

      setForm({ title: "", description: "" });
      setShowModal(false);
      addActivity("New task created", created.title, "create");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateTask(task, nextStage) {
    try {
      const response = await fetch(`${API}/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStage,
          completed: nextStage === "Completed"
        })
      });

      if (!response.ok) {
        throw new Error("Task update failed");
      }

      addActivity("Task status updated", task.title, "update");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(task) {
    const confirmed = window.confirm(`Delete "${task.title}"?`);
    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/tasks/${task.id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Task deletion failed");
      }

      addActivity("Task deleted", task.title, "delete");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        `${task.title} ${task.description || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || getTaskStage(task) === filter;

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  const todoTasks = filteredTasks.filter(
    (task) => getTaskStage(task) === "To Do"
  );

  const progressTasks = filteredTasks.filter(
    (task) => getTaskStage(task) === "In Progress"
  );

  const completedTasks = filteredTasks.filter(
    (task) => getTaskStage(task) === "Completed"
  );

  const total = tasks.length;
  const completed = tasks.filter(
    (task) => getTaskStage(task) === "Completed"
  ).length;
  const inProgress = tasks.filter(
    (task) => getTaskStage(task) === "In Progress"
  ).length;
  const todo = total - completed - inProgress;
  const completionRate = total
    ? Math.round((completed / total) * 100)
    : 0;

  const today = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(new Date());

  const columns = [
    { name: "To Do", tasks: todoTasks, color: "todo" },
    { name: "In Progress", tasks: progressTasks, color: "progress" },
    { name: "Completed", tasks: completedTasks, color: "completed" }
  ];

  return (
    <div className={`app-shell ${darkMode ? "dark" : ""}`}>
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Check size={25} strokeWidth={3} /></div>
          <div>
            <strong>TaskFlow <span>Pro</span></strong>
            <small>Cloud Native Workspace</small>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="side-nav">
          <button
            className={`nav-link ${activeView === "Board" ? "active" : ""}`}
            onClick={() => { setActiveView("Board"); setMobileMenu(false); }}
          >
            <LayoutDashboard size={19} /> Dashboard
          </button>

          <button
            className={`nav-link ${activeView === "List" ? "active" : ""}`}
            onClick={() => { setActiveView("List"); setMobileMenu(false); }}
          >
            <ListTodo size={19} /> My Tasks
          </button>

          <button
            className={`nav-link ${activeView === "Analytics" ? "active" : ""}`}
            onClick={() => { setActiveView("Analytics"); setMobileMenu(false); }}
          >
            <BarChart3 size={19} /> Analytics
          </button>

          <div className="nav-divider" />

          <div className="workspace-label">PREFERENCES</div>

          <button className="nav-link" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            {darkMode ? "Light appearance" : "Dark appearance"}
          </button>

          <button className="nav-link" onClick={loadTasks}>
            <Activity size={19} /> Refresh data
          </button>
        </nav>

        <div className="sidebar-promo">
          <div className="promo-icon"><Sparkles size={21} /></div>
          <strong>Stay in your flow.</strong>
          <p>Organize your work, track progress and ship better projects.</p>
          <div className="promo-decoration">✦</div>
        </div>

        <div className="user-profile">
          <div className="user-avatar">TF</div>
          <div className="user-info">
            <strong>TaskFlow User</strong>
            <small>DevOps Learner</small>
          </div>
          <ChevronDown size={17} />
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu-button" onClick={() => setMobileMenu(true)}>
            <Menu size={21} />
          </button>

          <div className="global-search">
            <Search size={18} />
            <input
              placeholder="Search tasks and projects..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <kbd>⌘ K</kbd>
          </div>

          <div className="topbar-actions">
            <button className="icon-button" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button className="icon-button notification-button" title="Notifications">
              <Bell size={19} />
              <span />
            </button>
            <div className="top-avatar">TF</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div className="welcome-copy">
              <div className="eyebrow">YOUR PERSONAL WORKSPACE</div>
              <p className="greeting">Good day! <span>✦</span> {today}</p>
              <h1>Welcome to <span>TaskFlow Pro</span></h1>
              <p className="welcome-subtitle">
                Plan, track and ship your work — all in one place.
              </p>
            </div>

            <div className="welcome-art">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-glow" />
              <div className="art-window">
                <div className="art-window-top">
                  <i /><i /><i />
                </div>
                <div className="art-window-content">
                  <div className="art-line long" />
                  <div className="art-line" />
                  <div className="art-progress"><span /></div>
                </div>
              </div>
              <div className="art-sparkle sparkle-one">✦</div>
              <div className="art-sparkle sparkle-two">✧</div>
            </div>
          </section>

          {error && (
            <div className="error-banner">
              <span>{error}</span>
              <button onClick={loadTasks}>Try again</button>
            </div>
          )}

          <section className="stats-grid">
            <StatCard
              icon={<Layers3 />}
              label="Total Tasks"
              value={total}
              note="Across your workspace"
              color="purple"
            />
            <StatCard
              icon={<Clock3 />}
              label="To Do"
              value={todo}
              note="Ready to get started"
              color="orange"
            />
            <StatCard
              icon={<CheckCircle2 />}
              label="Completed"
              value={completed}
              note="Successfully finished"
              color="green"
            />
            <StatCard
              icon={<Target />}
              label="Completion Rate"
              value={`${completionRate}%`}
              note="Overall task progress"
              color="blue"
              progress={completionRate}
            />
          </section>

          <section className="workspace-grid">
            <div className="board-panel">
              <div className="board-header">
                <div>
                  <div className="section-kicker">PROJECT WORKSPACE</div>
                  <h2>{activeView === "Board" ? "Your task board" : activeView === "List" ? "All tasks" : "Workspace analytics"}</h2>
                  <p>Keep your projects moving forward.</p>
                </div>
                <button className="primary-button" onClick={() => setShowModal(true)}>
                  <Plus size={18} /> New Task
                </button>
              </div>

              <div className="board-toolbar">
                <div className="view-tabs">
                  <button
                    className={activeView === "Board" ? "selected" : ""}
                    onClick={() => setActiveView("Board")}
                  >
                    <Layers3 size={17} /> Board
                  </button>
                  <button
                    className={activeView === "List" ? "selected" : ""}
                    onClick={() => setActiveView("List")}
                  >
                    <List size={17} /> List
                  </button>
                  <button
                    className={activeView === "Analytics" ? "selected" : ""}
                    onClick={() => setActiveView("Analytics")}
                  >
                    <BarChart3 size={17} /> Analytics
                  </button>
                </div>

                <label className="filter-select">
                  <Filter size={15} />
                  <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                    <option value="All">All tasks</option>
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </label>
              </div>

              {loading ? (
                <div className="loading-state">
                  <div className="loader" />
                  Loading your workspace...
                </div>
              ) : activeView === "Board" ? (
                <div className="kanban-board">
                  {columns.map((column) => (
                    <div className="kanban-column" key={column.name}>
                      <div className={`column-heading ${column.color}`}>
                        <div className="column-title">
                          <span className="column-dot" />
                          <strong>{column.name}</strong>
                          <span className="column-count">{column.tasks.length}</span>
                        </div>
                        {column.name === "To Do" && (
                          <button
                            className="column-add"
                            onClick={() => setShowModal(true)}
                            title="Add task"
                          >
                            <Plus size={19} />
                          </button>
                        )}
                      </div>

                      <div className="column-body">
                        {column.tasks.length === 0 ? (
                          <div className="column-empty">No tasks here yet</div>
                        ) : (
                          column.tasks.map((task) => (
                            <TaskCard
                              key={task.id}
                              task={task}
                              onUpdate={updateTask}
                              onDelete={deleteTask}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : activeView === "List" ? (
                <div className="list-view">
                  {filteredTasks.length === 0 ? (
                    <EmptyState />
                  ) : filteredTasks.map((task) => (
                    <div className="list-task-row" key={task.id}>
                      <div className={`list-task-icon ${getTaskStage(task).toLowerCase().replace(" ", "-")}`}>
                        {getTaskStage(task) === "Completed"
                          ? <Check size={16} />
                          : <ListTodo size={16} />}
                      </div>
                      <div className="list-task-text">
                        <strong>{task.title}</strong>
                        <small>{task.description || "No description"}</small>
                      </div>
                      <select
                        value={getTaskStage(task)}
                        onChange={(event) => updateTask(task, event.target.value)}
                      >
                        <option>To Do</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                      </select>
                      <button className="task-delete" onClick={() => deleteTask(task)}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="analytics-view">
                  <div className="analytics-highlight">
                    <div className="analytics-ring" style={{ "--progress": `${completionRate * 3.6}deg` }}>
                      <div><strong>{completionRate}%</strong><small>Complete</small></div>
                    </div>
                    <div>
                      <span className="section-kicker">OVERALL PERFORMANCE</span>
                      <h3>Your productivity snapshot</h3>
                      <p>{completed} out of {total} tasks completed.</p>
                    </div>
                  </div>
                  <AnalyticsBar label="To Do" value={todo} total={total} color="orange" />
                  <AnalyticsBar label="In Progress" value={inProgress} total={total} color="blue" />
                  <AnalyticsBar label="Completed" value={completed} total={total} color="green" />
                </div>
              )}
            </div>

            <aside className="right-column">
              <div className="side-card progress-card">
                <div className="side-card-heading">
                  <div>
                    <span className="section-kicker">YOUR WORKSPACE</span>
                    <h3>Overall progress</h3>
                  </div>
                  <button className="subtle-icon" onClick={loadTasks}>
                    <Activity size={17} />
                  </button>
                </div>

                <div className="progress-overview">
                  <div className="large-ring" style={{ "--progress": `${completionRate * 3.6}deg` }}>
                    <div>
                      <strong>{completionRate}%</strong>
                      <small>Completed</small>
                    </div>
                  </div>

                  <div className="progress-legend">
                    <Legend color="green" label="Completed" value={completed} />
                    <Legend color="blue" label="In Progress" value={inProgress} />
                    <Legend color="gray" label="To Do" value={todo} />
                  </div>
                </div>
                <div className="progress-footer">
                  <Sparkles size={15} />
                  Keep going — every task counts.
                </div>
              </div>

              <div className="side-card activity-card">
                <div className="side-card-heading">
                  <div>
                    <span className="section-kicker">WORKSPACE FEED</span>
                    <h3>Recent activity</h3>
                  </div>
                  <Activity size={18} className="activity-heading-icon" />
                </div>

                <div className="activity-list">
                  {activities.map((activity, index) => (
                    <div className="activity-item" key={`${activity.title}-${index}`}>
                      <div className={`activity-icon ${activity.type}`}>
                        {activity.type === "create"
                          ? <Plus size={16} />
                          : activity.type === "delete"
                            ? <Trash2 size={16} />
                            : activity.type === "system"
                              ? <Sparkles size={16} />
                              : <CheckCircle2 size={16} />}
                      </div>
                      <div className="activity-copy">
                        <strong>{activity.title}</strong>
                        <span>{activity.detail}</span>
                      </div>
                      <small>{activity.time}</small>
                    </div>
                  ))}
                </div>
                <div className="activity-note">
                  Activity is shown for this browser session.
                </div>
              </div>

              <div className="tip-card">
                <div className="tip-icon"><Sparkles size={18} /></div>
                <strong>Small steps. Big progress.</strong>
                <p>Move one task forward today and build momentum.</p>
              </div>
            </aside>
          </section>

          <footer className="app-footer">
            <span><Command size={13} /> TaskFlow Pro</span>
            <span>Cloud Native Workspace · React + FastAPI + PostgreSQL</span>
          </footer>
        </div>
      </main>

      {showModal && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowModal(false);
        }}>
          <div className="task-modal">
            <div className="modal-header">
              <div className="modal-title-icon"><Plus size={20} /></div>
              <div>
                <h2>Create a new task</h2>
                <p>Add something meaningful to your workspace.</p>
              </div>
              <button className="subtle-icon" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={createTask}>
              <label htmlFor="task-title">Task title <span>*</span></label>
              <input
                id="task-title"
                autoFocus
                maxLength={200}
                placeholder="e.g. Deploy application on AWS"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
              />

              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                maxLength={1000}
                rows={4}
                placeholder="What needs to be done?"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />

              <div className="modal-info">
                <Clock3 size={15} /> New tasks are added to your To Do column.
              </div>

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  <Plus size={17} /> Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, note, color, progress }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {progress !== undefined ? (
        <div className="stat-progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
      ) : (
        <div className="stat-note">{note}</div>
      )}
      {progress !== undefined && <div className="stat-note">{note}</div>}
    </div>
  );
}

function TaskCard({ task, onUpdate, onDelete }) {
  const stage = getTaskStage(task);

  return (
    <article className="task-card">
      <div className="task-card-top">
        <span className="task-category">
          <span className="category-dot" /> WORKSPACE
        </span>
        <button className="task-menu" onClick={() => onDelete(task)} title="Delete task">
          <MoreHorizontal size={19} />
        </button>
      </div>

      <h4 className={stage === "Completed" ? "task-title-done" : ""}>
        {task.title}
      </h4>

      <p className="task-description">
        {task.description || "No description added."}
      </p>

      <div className="task-card-bottom">
        <div className={`task-status-dot ${stage.toLowerCase().replace(" ", "-")}`} />
        <select
          className={`task-stage-select ${stage.toLowerCase().replace(" ", "-")}`}
          aria-label={`Change status for ${task.title}`}
          value={stage}
          onChange={(event) => onUpdate(task, event.target.value)}
        >
          <option>To Do</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
        <button className="task-delete" onClick={() => onDelete(task)} title="Delete task">
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  );
}

function Legend({ color, label, value }) {
  return (
    <div className="legend-row">
      <span className={`legend-dot ${color}`} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function AnalyticsBar({ label, value, total, color }) {
  const percentage = total ? Math.round((value / total) * 100) : 0;

  return (
    <div className="analytics-bar-row">
      <div className="analytics-bar-label">
        <strong>{label}</strong>
        <span>{value} tasks · {percentage}%</span>
      </div>
      <div className="analytics-track">
        <span className={color} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="empty-state">
      <div><ListTodo size={27} /></div>
      <strong>No tasks found</strong>
      <span>Try another filter or create a new task.</span>
    </div>
  );
}

export default App;
