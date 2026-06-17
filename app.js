const STORAGE_KEY = 'ft_entries_v1'
let entries = []
let chart = null

function $(id){return document.getElementById(id)}

function loadEntries(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  }catch(e){console.error(e);return[]}
}

function saveEntries(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

function formatDate(d){
  const dt = new Date(d)
  if(isNaN(dt)) return d
  return dt.toISOString().slice(0,10)
}

function renderEntries(){
  const tbody = document.querySelector('#entries-table tbody')
  tbody.innerHTML = ''
  entries.slice().reverse().forEach((e, idxRev)=>{
    const idx = entries.length - 1 - idxRev
    const tr = document.createElement('tr')
    tr.innerHTML = `<td>${formatDate(e.date)}</td><td>${e.type}</td><td>${e.duration||''}</td><td>${e.steps||''}</td><td>${e.calories||''}</td><td>${e.notes||''}</td><td><button data-idx="${idx}" class="del">Delete</button></td>`
    tbody.appendChild(tr)
  })
  document.querySelectorAll('.del').forEach(btn=>btn.addEventListener('click',ev=>{
    const i = Number(ev.target.dataset.idx)
    if(confirm('Delete this entry?')){
      entries.splice(i,1); saveEntries(); renderAll()
    }
  }))
}

function renderSummary(){
  const today = new Date().toISOString().slice(0,10)
  const todays = entries.filter(e=>formatDate(e.date)===today)
  const stepsToday = todays.reduce((s,e)=>s+(Number(e.steps)||0),0)
  const calToday = todays.reduce((s,e)=>s+(Number(e.calories)||0),0)
  $('today-steps').textContent = stepsToday
  $('today-calories').textContent = calToday
  $('total-activities').textContent = entries.length
}

function getLast7Days(){
  const days = []
  for(let i=6;i>=0;i--){
    const d = new Date(); d.setDate(d.getDate()-i)
    days.push(d.toISOString().slice(0,10))
  }
  return days
}

function renderChart(){
  const labels = getLast7Days()
  const sums = labels.map(l=>entries.filter(e=>formatDate(e.date)===l).reduce((s,e)=>s+(Number(e.steps)||0),0))
  const ctx = document.getElementById('stepsChart').getContext('2d')
  if(chart) chart.destroy()
  chart = new Chart(ctx,{
    type:'bar',
    data:{labels, datasets:[{label:'Steps',data:sums,backgroundColor:'#4f46e5'}]},
    options:{responsive:true,maintainAspectRatio:false,scales:{y:{beginAtZero:true}}}
  })
}

function renderAll(){
  renderEntries(); renderSummary(); renderChart()
}

function init(){
  entries = loadEntries()
  // default date to today
  const dateInput = $('date')
  dateInput.value = new Date().toISOString().slice(0,10)

  document.getElementById('entry-form').addEventListener('submit',e=>{
    e.preventDefault()
    const entry = {
      date: $('date').value,
      type: $('type').value,
      duration: $('duration').value ? Number($('duration').value) : null,
      steps: $('steps').value ? Number($('steps').value) : null,
      calories: $('calories').value ? Number($('calories').value) : null,
      notes: $('notes').value || ''
    }
    entries.push(entry)
    saveEntries()
    renderAll()
    document.getElementById('entry-form').reset()
    dateInput.value = new Date().toISOString().slice(0,10)
  })

  $('clear-data').addEventListener('click',()=>{
    if(confirm('Clear all saved entries?')){ entries = []; saveEntries(); renderAll() }
  })

  renderAll()
}

window.addEventListener('DOMContentLoaded', init)
