const $ = (id) => document.getElementById(id);
const KEY = "dailyfix_data_v1";
const today = new Date();
const isoToday = new Date(today.getTime() - today.getTimezoneOffset()*60000).toISOString().slice(0,10);
let data = load();
let taskFilter = "all";
let toastTimer;

function load(){
  try { return JSON.parse(localStorage.getItem(KEY)) || {tasks:[],expenses:[],shopping:[],bills:[],budget:0,note:""}; }
  catch { return {tasks:[],expenses:[],shopping:[],bills:[],budget:0,note:""}; }
}
function save(){ localStorage.setItem(KEY, JSON.stringify(data)); render(); }
function id(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
function money(n){ return "रु "+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2}); }
function escapeHTML(s){ return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function dateText(v){ if(!v)return "No due date"; return new Date(v+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}); }
function toast(msg){ const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2100); }
function monthExpenses(){ const m=isoToday.slice(0,7);return data.expenses.filter(x=>x.date.startsWith(m)); }
function totalSpent(){return monthExpenses().reduce((s,x)=>s+Number(x.amount),0);}
function render(){
  const pending=data.tasks.filter(x=>!x.done).length;
  $("taskStat").textContent=pending;
  $("expenseStat").textContent=money(totalSpent());
  $("shoppingStat").textContent=data.shopping.filter(x=>!x.done).length;
  $("moneyTotal").textContent=money(totalSpent());
  $("overviewSpend").textContent=money(totalSpent());
  $("budgetInput").value=data.budget||"";
  $("dailyNote").value=data.note||"";
  const pct=data.budget>0?Math.min(100,totalSpent()/data.budget*100):0;
  $("spendProgress").style.width=pct+"%";
  $("budgetCaption").textContent=data.budget?`${Math.round(pct)}% of your ${money(data.budget)} budget used.`:"Set a monthly budget in Money.";
  renderTasks();renderExpenses();renderShopping();renderBills();renderOverview();
}
function renderTasks(){
  const list=$("taskList");
  const arr=data.tasks.filter(x=>taskFilter==="all"||(taskFilter==="done"?x.done:!x.done)).sort((a,b)=>(a.done-b.done));
  list.innerHTML=arr.length?arr.map(x=>`<div class="item ${x.done?"done":""}"><input class="check" type="checkbox" data-task="${x.id}" ${x.done?"checked":""} aria-label="Complete task"><div class="item-main"><div class="item-title">${escapeHTML(x.name)}</div><div class="item-meta">${x.date?"Due "+dateText(x.date):"No due date"}</div></div><button class="delete-btn" data-delete-task="${x.id}" aria-label="Delete task">×</button></div>`).join(""):`<div class="empty-state">Nothing here yet. Add a task to get started.</div>`;
  $("overviewTasks").innerHTML=data.tasks.filter(x=>!x.done).slice(0,4).map(x=>`<div class="item"><span class="stat-icon green">•</span><div class="item-main"><div class="item-title">${escapeHTML(x.name)}</div><div class="item-meta">${x.date?"Due "+dateText(x.date):"No due date"}</div></div></div>`).join("")||"No tasks yet. Add your first task below.";
}
function renderExpenses(){
  $("expenseList").innerHTML=data.expenses.slice().sort((a,b)=>b.created-a.created).slice(0,30).map(x=>`<div class="item"><div class="item-main"><div class="item-title">${escapeHTML(x.name)}</div><div class="item-meta">${escapeHTML(x.category)} · ${dateText(x.date)}</div></div><strong>${money(x.amount)}</strong><button class="delete-btn" data-delete-expense="${x.id}" aria-label="Delete expense">×</button></div>`).join("")||`<div class="empty-state">No expenses recorded. Add one above.</div>`;
}
function renderShopping(){
  const items=data.shopping;
  $("shoppingTotal").textContent=money(items.reduce((s,x)=>s+Number(x.price||0),0));
  $("shoppingList").innerHTML=items.map(x=>`<div class="item ${x.done?"done":""}"><input class="check" type="checkbox" data-shop="${x.id}" ${x.done?"checked":""} aria-label="Mark item purchased"><div class="item-main"><div class="item-title">${escapeHTML(x.name)}</div><div class="item-meta">${x.done?"Purchased":"Not purchased"}</div></div><input class="price-input" type="number" min="0" step="0.01" placeholder="Price रु" value="${x.price??""}" data-price="${x.id}" aria-label="Estimated price"><button class="delete-btn" data-delete-shop="${x.id}" aria-label="Delete item">×</button></div>`).join("")||`<div class="empty-state">Your shopping list is empty.</div>`;
}
function renderBills(){
  const sorted=data.bills.slice().sort((a,b)=>a.date.localeCompare(b.date));
  $("billList").innerHTML=sorted.map(x=>{const days=Math.ceil((new Date(x.date+"T00:00:00")-new Date(isoToday+"T00:00:00"))/86400000);const cls=days<0?"bill-overdue":days<=3?"bill-soon":"";const status=days<0?"Overdue":days===0?"Due today":`Due in ${days} day${days===1?"":"s"}`;return `<div class="item"><div class="item-main"><div class="item-title">${escapeHTML(x.name)}</div><div class="item-meta ${cls}">${dateText(x.date)} · ${status}</div></div><strong>${money(x.amount)}</strong><button class="delete-btn" data-delete-bill="${x.id}" aria-label="Delete bill">×</button></div>`}).join("")||`<div class="empty-state">No bills added. Add a bill to get a reminder here.</div>`;
}
function renderOverview(){
  const upcoming=data.bills.slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(0,2);
  $("overviewBills").innerHTML=upcoming.map(x=>`<div class="item"><div class="item-main"><div class="item-title">${escapeHTML(x.name)}</div><div class="item-meta">${dateText(x.date)}</div></div><strong>${money(x.amount)}</strong></div>`).join("")||"No bills added.";
}
function go(tab){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===tab));window.scrollTo({top:0,behavior:"smooth"});}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>go(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));

function addTask(name,date){data.tasks.unshift({id:id(),name:name.trim(),date,done:false});save();toast("Task added.");}
$("quickTaskForm").addEventListener("submit",e=>{e.preventDefault();addTask($("quickTaskInput").value,"");$("quickTaskInput").value="";});
$("taskForm").addEventListener("submit",e=>{e.preventDefault();addTask($("taskInput").value,$("taskDate").value);$("taskInput").value="";$("taskDate").value="";});
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{taskFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderTasks();}));
$("expenseForm").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("expenseAmount").value);if(amount<=0)return toast("Enter an amount greater than zero.");data.expenses.unshift({id:id(),name:$("expenseName").value.trim(),amount,category:$("expenseCategory").value,date:isoToday,created:Date.now()});$("expenseName").value="";$("expenseAmount").value="";save();toast("Expense saved.");});
$("budgetInput").addEventListener("change",e=>{data.budget=Math.max(0,Number(e.target.value)||0);save();toast("Budget updated.");});
$("shoppingForm").addEventListener("submit",e=>{e.preventDefault();data.shopping.push({id:id(),name:$("shoppingInput").value.trim(),done:false,price:0});$("shoppingInput").value="";save();toast("Item added.");});
$("billForm").addEventListener("submit",e=>{e.preventDefault();data.bills.push({id:id(),name:$("billName").value.trim(),amount:Number($("billAmount").value)||0,date:$("billDate").value});$("billName").value="";$("billAmount").value="";$("billDate").value="";save();toast("Bill reminder added.");});
$("dailyNote").addEventListener("input",e=>{data.note=e.target.value;localStorage.setItem(KEY,JSON.stringify(data));});
document.addEventListener("change",e=>{
  if(e.target.dataset.task){const x=data.tasks.find(x=>x.id===e.target.dataset.task);if(x)x.done=e.target.checked;save();}
  if(e.target.dataset.shop){const x=data.shopping.find(x=>x.id===e.target.dataset.shop);if(x)x.done=e.target.checked;save();}
  if(e.target.dataset.price){const x=data.shopping.find(x=>x.id===e.target.dataset.price);if(x)x.price=Number(e.target.value)||0;save();}
});
document.addEventListener("click",e=>{
  const d=e.target.dataset;
  if(d.deleteTask){data.tasks=data.tasks.filter(x=>x.id!==d.deleteTask);save();toast("Task deleted.");}
  if(d.deleteExpense){data.expenses=data.expenses.filter(x=>x.id!==d.deleteExpense);save();toast("Expense deleted.");}
  if(d.deleteShop){data.shopping=data.shopping.filter(x=>x.id!==d.deleteShop);save();toast("Item deleted.");}
  if(d.deleteBill){data.bills=data.bills.filter(x=>x.id!==d.deleteBill);save();toast("Bill deleted.");}
});
$("themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("dailyfix_theme",document.body.classList.contains("dark")?"dark":"light");});
if(localStorage.getItem("dailyfix_theme")==="dark")document.body.classList.add("dark");
$("dateChip").textContent=today.toLocaleDateString("en-NP",{weekday:"short",day:"numeric",month:"short"});
$("taskDate").min=isoToday;$("billDate").min=isoToday;
render();
