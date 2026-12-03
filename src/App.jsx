import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownUp,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Clock3,
  Filter,
  ListTodo,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { taskApi } from "./api/tasks";

const STATUSES = ["TODO", "IN_PROGRESS", "DONE"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
const EMPTY_FORM = {
  title: "",
  description: "",
  status: "TODO",
  priority: "MEDIUM",
};

const statusLabel = (status) =>
  ({
    TODO: "To do",
    IN_PROGRESS: "In progress",
    DONE: "Done",
  })[status] || status;

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deletingId, setDeletingId] = useState(null);

  async function loadTasks() {
    setLoading(true);
    setError("");
    try {
      const data = await taskApi.getAll();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  const visibleTasks = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tasks
      .filter((task) => filter === "ALL" || task.status === filter)
      .filter(
        (task) =>
          !term ||
          `${task.title} ${task.description || ""}`
            .toLowerCase()
            .includes(term),
      )
      .sort((a, b) => {
        if (sort === "oldest")
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        if (sort === "title")
          return (a.title || "").localeCompare(b.title || "");
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [tasks, filter, search, sort]);

  const counts = useMemo(
    () => ({
      all: tasks.length,
      todo: tasks.filter((t) => t.status === "TODO").length,
      progress: tasks.filter((t) => t.status === "IN_PROGRESS").length,
      done: tasks.filter((t) => t.status === "DONE").length,
    }),
    [tasks],
  );

  function openCreate() {
    setEditingTask(null);
    setForm(EMPTY_FORM);
    setError("");
    setModalOpen(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setForm({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "TODO",
      priority: task.priority || "MEDIUM",
    });
    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setEditingTask(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Please enter a task title.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description,
      };
      if (editingTask) {
        const updated = await taskApi.update(
          editingTask.id || editingTask._id,
          payload,
        );
        setTasks((current) =>
          current.map((task) =>
            (task.id || task._id) === (editingTask.id || editingTask._id)
              ? updated
              : task,
          ),
        );
        setNotice("Task updated successfully.");
      } else {
        const created = await taskApi.create(payload);
        setTasks((current) => [created, ...current]);
        setNotice("Task created successfully.");
      }
      setModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(task) {
    const id = task.id || task._id;
    if (
      !window.confirm(`Delete "${task.title}"? This action cannot be undone.`)
    )
      return;
    setDeletingId(id);
    setError("");
    try {
      await taskApi.remove(id);
      setTasks((current) =>
        current.filter((item) => (item.id || item._id) !== id),
      );
      setNotice("Task deleted.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function quickStatus(task, status) {
    const id = task.id || task._id;
    try {
      const updated = await taskApi.update(id, {
        title: task.title,
        description: task.description || "",
        status,
        priority: task.priority || "MEDIUM",
      });
      setTasks((current) =>
        current.map((item) => ((item.id || item._id) === id ? updated : item)),
      );
      setNotice(`Moved task to ${statusLabel(status).toLowerCase()}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="TaskFlow home">
          <span className="brand-mark">
            <ListTodo size={22} />
          </span>
          <span>
            Task<span className="brand-accent">Flow</span>
          </span>
        </a>
        <div className="topbar-right">
          <span className="live-indicator">
            <span /> API connected app
          </span>
          <button
            className="button button-primary top-add"
            onClick={openCreate}
          >
            <Plus size={17} /> New task
          </button>
        </div>
      </header>

      <section className="content">
        <div className="welcome-row">
          <div>
            <div className="eyebrow">
              <Sparkles size={14} /> YOUR WORKSPACE
            </div>
            <h1>Tasks, under control.</h1>
            <p className="subtitle">
              A clear view of what needs doing, what’s in progress, and what’s
              done.
            </p>
          </div>
          <div className="date-chip">
            <Clock3 size={15} /> Stay focused
          </div>
        </div>

        <section className="stats-grid" aria-label="Task summary">
          <StatCard
            icon={<ClipboardList />}
            label="Total tasks"
            value={counts.all}
            tone="blue"
          />
          <StatCard
            icon={<Circle />}
            label="To do"
            value={counts.todo}
            tone="slate"
          />
          <StatCard
            icon={<Activity />}
            label="In progress"
            value={counts.progress}
            tone="amber"
          />
          <StatCard
            icon={<CheckCircle2 />}
            label="Completed"
            value={counts.done}
            tone="green"
          />
        </section>

        {error && !modalOpen && (
          <div className="alert alert-error">
            <AlertCircle size={17} />
            <span>{error}</span>
            <button onClick={() => setError("")} aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        )}
        {notice && (
          <div className="alert alert-success">
            <Check size={17} />
            <span>{notice}</span>
          </div>
        )}

        <section className="task-panel">
          <div className="panel-heading">
            <div>
              <h2>
                All tasks{" "}
                <span className="count-pill">{visibleTasks.length}</span>
              </h2>
              <p>Manage your tasks and keep the momentum going.</p>
            </div>
            <button
              className="button button-primary desktop-add"
              onClick={openCreate}
            >
              <Plus size={17} /> Add task
            </button>
          </div>

          <div className="toolbar">
            <div className="filter-tabs" role="group" aria-label="Filter tasks">
              {[
                ["ALL", "All"],
                ["TODO", "To do"],
                ["IN_PROGRESS", "In progress"],
                ["DONE", "Done"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  className={`filter-tab ${filter === value ? "active" : ""}`}
                  onClick={() => setFilter(value)}
                >
                  {label}
                  {value === "ALL" ? <span>{counts.all}</span> : null}
                </button>
              ))}
            </div>
            <div className="toolbar-actions">
              <label className="search-box">
                <Search size={16} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tasks..."
                />
              </label>
              <label className="sort-box">
                <ArrowDownUp size={15} />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort tasks"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="title">Title A–Z</option>
                </select>
              </label>
            </div>
          </div>

          {loading ? (
            <div className="state-box">
              <LoaderCircle className="spin" size={28} />
              <span>Loading your tasks…</span>
            </div>
          ) : visibleTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Filter size={25} />
              </div>
              <h3>
                {tasks.length
                  ? "No matching tasks"
                  : "Nothing on your list yet"}
              </h3>
              <p>
                {tasks.length
                  ? "Try changing your filters or search term."
                  : "Create your first task and start making progress."}
              </p>
              {!tasks.length && (
                <button className="button button-primary" onClick={openCreate}>
                  <Plus size={17} /> Create your first task
                </button>
              )}
            </div>
          ) : (
            <div className="task-list">
              {visibleTasks.map((task) => (
                <TaskRow
                  key={task.id || task._id}
                  task={task}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  onStatus={quickStatus}
                  deleting={deletingId === (task.id || task._id)}
                />
              ))}
            </div>
          )}
          <div className="panel-footer">
            <span>
              Showing {visibleTasks.length} of {tasks.length} tasks
            </span>
            <button className="text-button" onClick={loadTasks}>
              Refresh list
            </button>
          </div>
        </section>
        <footer className="footer">
          Built to keep your day moving <span>✦</span>
        </footer>
      </section>

      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && closeModal()}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-heading">
              <div>
                <div className="eyebrow">
                  {editingTask ? "UPDATE DETAILS" : "MAKE IT HAPPEN"}
                </div>
                <h2 id="modal-title">
                  {editingTask ? "Edit task" : "Create a task"}
                </h2>
              </div>
              <button
                className="icon-button close-button"
                onClick={closeModal}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>
            {error && (
              <div className="alert alert-error modal-error">
                <AlertCircle size={16} />
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <label className="field-label" htmlFor="title">
                Task title <span>*</span>
              </label>
              <input
                id="title"
                className="form-control"
                autoFocus
                maxLength={160}
                placeholder="e.g. Prepare project presentation"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <label className="field-label" htmlFor="description">
                Description <small>Optional</small>
              </label>
              <textarea
                id="description"
                className="form-control textarea"
                rows="4"
                placeholder="Add a few details about this task…"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
              <div className="form-grid">
                <div>
                  <label className="field-label" htmlFor="status">
                    Status
                  </label>
                  <select
                    id="status"
                    className="form-control"
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {statusLabel(s)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="priority">
                    Priority
                  </label>
                  <select
                    id="priority"
                    className="form-control"
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value })
                    }
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p[0] + p.slice(1).toLowerCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle className="spin" size={16} /> Saving…
                    </>
                  ) : (
                    <>
                      <Check size={16} />{" "}
                      {editingTask ? "Save changes" : "Create task"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

function StatCard({ icon, label, value, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  );
}

function TaskRow({ task, onEdit, onDelete, onStatus, deleting }) {
  const nextStatus =
    task.status === "TODO"
      ? "IN_PROGRESS"
      : task.status === "IN_PROGRESS"
        ? "DONE"
        : "TODO";
  const id = task.id || task._id;
  return (
    <article className="task-row">
      <button
        className={`status-check ${task.status === "DONE" ? "checked" : ""}`}
        onClick={() => onStatus(task, nextStatus)}
        title={`Move to ${statusLabel(nextStatus)}`}
        aria-label={`Move ${task.title} to ${statusLabel(nextStatus)}`}
      >
        {task.status === "DONE" ? <Check size={17} /> : <span />}
      </button>
      <div className="task-main">
        <div className="task-title-line">
          <h3 className={task.status === "DONE" ? "completed-title" : ""}>
            {task.title}
          </h3>
          <span
            className={`priority-badge priority-${(task.priority || "MEDIUM").toLowerCase()}`}
          >
            {task.priority || "MEDIUM"}
          </span>
        </div>
        {task.description && (
          <p className="task-description">{task.description}</p>
        )}
        <div className="task-meta">
          <span
            className={`status-badge status-${(task.status || "TODO").toLowerCase()}`}
          >
            {statusLabel(task.status || "TODO")}
          </span>
          <span className="meta-dot">·</span>
          <span>
            {task.createdAt
              ? new Date(task.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "Recently added"}
          </span>
        </div>
      </div>
      <div className="task-actions">
        <button
          className="icon-button"
          onClick={() => onEdit(task)}
          title="Edit task"
          aria-label="Edit task"
        >
          <Pencil size={16} />
        </button>
        <button
          className="icon-button danger-hover"
          onClick={() => onDelete(task)}
          disabled={deleting}
          title="Delete task"
          aria-label="Delete task"
        >
          {deleting ? (
            <LoaderCircle className="spin" size={16} />
          ) : (
            <Trash2 size={16} />
          )}
        </button>
      </div>
    </article>
  );
}

export default App;
