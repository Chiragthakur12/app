
import React, {useEffect, useState, useRef} from 'react'

const STORAGE_KEY = 'chirag_mca_todo_v1'

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8)
}

const initialTasks = [
  { id: 't1', title: 'Wake up & Freshen up (6:30 - 6:45)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't2', title: 'Morning Mathematics: Concept Building (6:45 - 8:30)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't3', title: 'Short Break (8:30 - 9:00)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't4', title: 'Breakfast & Bath (9:00 - 10:00)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't5', title: 'English Coaching (10:00 - 13:00) - FIXED', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't6', title: 'Lunch + Rest (13:00 - 14:00)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't7', title: 'Coding Practice (14:00 - 15:30) — DSA / Practice', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't8', title: 'Short Break (15:30 - 16:00)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't9', title: 'Computer Awareness Study (16:00 - 18:00) — DBMS/OS/Networks', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't10', title: 'Break / Snack (18:00 - 18:30)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't11', title: 'Mathematics Practice - Problem Solving (18:30 - 20:00)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't12', title: 'Dinner (20:00 - 20:30)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't13', title: 'Reasoning & Aptitude Practice (20:30 - 21:30)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't14', title: 'English & GK Revision (21:30 - 22:15)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 't15', title: 'Plan Next Day & Light Revision (22:15 - 22:30)', createdAt: new Date().toISOString(), completed: false, recurringDaily: true, dueDate: null, reminder: null },
  { id: 'w1', title: '[Weekly] Full Mock Test (Sunday) - 1 Full-Length CUET/NIMCET Mock', createdAt: new Date().toISOString(), completed: false, recurringDaily: false, dueDate: null, reminder: 60 },
  { id: 'w2', title: '[Weekly] Mock Analysis & Weak Topic Revision', createdAt: new Date().toISOString(), completed: false, recurringDaily: false, dueDate: null, reminder: null },
  { id: 'm1', title: '[Monthly] December: Finish Foundation Math Chapters (Sets, Algebra, Trig)', createdAt: new Date().toISOString(), completed: false, recurringDaily: false, dueDate: null, reminder: null },
  { id: 'm2', title: '[Monthly] January: Complete Matrices, Coord Geometry, Probability', createdAt: new Date().toISOString(), completed: false, recurringDaily: false, dueDate: null, reminder: null },
  { id: 'm3', title: '[Monthly] February: Calculus + Data Structures (Stacks, Queues)', createdAt: new Date().toISOString(), completed: false, recurringDaily: false, dueDate: null, reminder: null },
  { id: 'm4', title: '[Monthly] March: Integrated Revision + Mini Project (Coding)', createdAt: new Date().toISOString(), completed: false, recurringDaily: false, dueDate: null, reminder: null },
  { id: 'm5', title: '[Monthly] April: Final Revision + 10-12 Full Mocks', createdAt: new Date().toISOString(), completed: false, recurringDaily: false, dueDate: null, reminder: null }
]

export default function MobileTodoApp(){
  const [tasks, setTasks] = useState([])
  const [text, setText] = useState('')
  const [filter, setFilter] = useState('today') // today | all | completed
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [reminderMins, setReminderMins] = useState('')
  const inputRef = useRef(null)

  useEffect(()=>{
    const raw = localStorage.getItem(STORAGE_KEY)
    if(raw) {
      try{ setTasks(JSON.parse(raw)) }catch(e){ setTasks(initialTasks) }
    } else {
      // first time: preload initial plan tasks
      setTasks(initialTasks)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialTasks))
    }
  },[])

  useEffect(()=>{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  },[tasks])

  function isTodayTask(task){
    if(task.recurringDaily) return true
    if(!task.dueDate) return false
    const d = new Date(task.dueDate)
    const now = new Date()
    return d.getFullYear()===now.getFullYear() && d.getMonth()===now.getMonth() && d.getDate()===now.getDate()
  }

  function addTask(e){
    e && e.preventDefault()
    const txt = text.trim()
    if(!txt) return
    const newTask = {
      id: uid(),
      title: txt,
      createdAt: new Date().toISOString(),
      completed: false,
      recurringDaily: false,
      dueDate: null,
      reminder: reminderMins ? parseInt(reminderMins,10) : null
    }
    setTasks(prev=>[newTask, ...prev])
    setText('')
    setReminderMins('')
    if(newTask.reminder){
      scheduleNotification(newTask)
    }
  }

  function toggleComplete(id){
    setTasks(prev=> prev.map(t => t.id===id ? {...t, completed: !t.completed} : t))
  }

  function removeTask(id){
    setTasks(prev=> prev.filter(t => t.id!==id))
  }

  function startEdit(task){
    setEditingId(task.id)
    setEditText(task.title)
  }

  function saveEdit(id){
    const newText = editText.trim()
    if(!newText) return
    setTasks(prev=> prev.map(t=> t.id===id ? {...t, title:newText} : t))
    setEditingId(null)
    setEditText('')
  }

  function toggleRecurring(id){
    setTasks(prev=> prev.map(t=> t.id===id ? {...t, recurringDaily: !t.recurringDaily} : t))
  }

  function setDueDate(id, dateStr){
    setTasks(prev=> prev.map(t=> t.id===id ? {...t, dueDate: dateStr || null} : t))
  }

  function clearCompleted(){
    setTasks(prev=> prev.filter(t=> !t.completed))
  }

  function filteredTasks(){
    if(filter==='today') return tasks.filter(isTodayTask)
    if(filter==='completed') return tasks.filter(t=> t.completed)
    return tasks
  }

  function scheduleNotification(task){
    if(!('Notification' in window)) return
    if(Notification.permission === 'default'){
      Notification.requestPermission()
    }
    if(Notification.permission !== 'granted') return
    const mins = task.reminder
    const when = Date.now() + mins*60000
    const title = 'Todo Reminder'
    const body = task.title
    const delay = when - Date.now()
    setTimeout(()=>{
      new Notification(title, { body })
    }, delay)
  }

  const total = tasks.length
  const done = tasks.filter(t=> t.completed).length

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white p-4 sm:p-6 flex flex-col items-center">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg p-4 sm:p-6">
        <header className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Daily Todo — Mobile</h1>
            <p className="text-sm text-slate-500 mt-1">Preloaded: 5-month MCA plan. English classes 10–1 fixed.</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-600">Progress</div>
            <div className="text-lg font-semibold">{done}/{total}</div>
          </div>
        </header>

        <form onSubmit={addTask} className="flex flex-col gap-2 mb-4">
          <div className="flex gap-2">
            <input ref={inputRef}
              className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring"
              placeholder="Add new task — short & clear"
              value={text}
              onChange={e=> setText(e.target.value)}
            />
            <button type="submit" className="px-4 py-2 bg-sky-600 text-white rounded-lg">Add</button>
          </div>
          <div className="flex gap-2 text-sm items-center">
            <label className="flex items-center gap-2">
              <input value={reminderMins} onChange={e=> setReminderMins(e.target.value.replace(/[^0-9]/g,''))} className="w-20 px-2 py-1 border rounded" placeholder="mins" />
              <span className="text-slate-500">Reminder (minutes)</span>
            </label>
            <div className="ml-auto text-xs text-slate-400">Tip: Set reminder in minutes (works while page active)</div>
          </div>
        </form>

        <div className="flex gap-2 mb-3">
          <button onClick={()=>setFilter('today')} className={`px-3 py-1 rounded ${filter==='today' ? 'bg-sky-600 text-white' : 'bg-slate-100'}`}>Today</button>
          <button onClick={()=>setFilter('all')} className={`px-3 py-1 rounded ${filter==='all' ? 'bg-sky-600 text-white' : 'bg-slate-100'}`}>All</button>
          <button onClick={()=>setFilter('completed')} className={`px-3 py-1 rounded ${filter==='completed' ? 'bg-sky-600 text-white' : 'bg-slate-100'}`}>Completed</button>
          <button onClick={clearCompleted} className="ml-auto text-sm text-red-600">Clear Completed</button>
        </div>

        <ul className="space-y-3">
          {filteredTasks().length===0 && (
            <li className="text-center text-slate-400 py-6">No tasks — add something you will do today!</li>
          )}

          {filteredTasks().map(task => (
            <li key={task.id} className="flex items-start gap-3 p-3 border rounded-lg">
              <input type="checkbox" checked={task.completed} onChange={()=>toggleComplete(task.id)} className="mt-1" />

              <div className="flex-1">
                <div className="flex items-center gap-2 justify-between">
                  <div>
                    <div className={`font-medium ${task.completed ? 'line-through text-slate-400' : ''}`}>{task.title}</div>
                    <div className="text-xs text-slate-400">{task.recurringDaily ? 'Repeats daily' : (task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : '')}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button title="Edit" onClick={()=> startEdit(task)} className="text-sky-600 text-sm">Edit</button>
                    <button title="Delete" onClick={()=> removeTask(task.id)} className="text-red-600 text-sm">Delete</button>
                  </div>
                </div>

                {editingId===task.id && (
                  <div className="mt-2 flex gap-2">
                    <input value={editText} onChange={e=> setEditText(e.target.value)} className="flex-1 px-2 py-1 border rounded" />
                    <button onClick={()=> saveEdit(task.id)} className="px-3 py-1 bg-green-600 text-white rounded">Save</button>
                    <button onClick={()=> { setEditingId(null); setEditText('') }} className="px-3 py-1 bg-slate-200 rounded">Cancel</button>
                  </div>
                )}

                <div className="mt-2 flex gap-2 items-center text-xs text-slate-500">
                  <label className="flex items-center gap-1">
                    <input type="date" value={task.dueDate || ''} onChange={e=> setDueDate(task.id, e.target.value)} className="px-2 py-1 border rounded" />
                  </label>
                  <label className="flex items-center gap-1">
                    <input type="checkbox" checked={task.recurringDaily} onChange={()=> toggleRecurring(task.id)} /> Repeat daily
                  </label>
                  {task.reminder && <span className="ml-auto">Reminder: {task.reminder}m</span>}
                </div>

              </div>
            </li>
          ))}
        </ul>

        <div className="mt-4 text-center text-sm text-slate-500">
          Tip: Use "Today" filter to see daily tasks. Long press on a task to edit (or use Edit button).
        </div>

      </div>

      <footer className="mt-4 text-xs text-slate-500">Saved locally on your device. Export/backup feature can be added if needed.</footer>
    </div>
  )
}
