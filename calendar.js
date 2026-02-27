const calendarEl = document.getElementById("calendar");
const monthYearEl = document.getElementById("month-year");
const popup = document.getElementById("event-popup");
const eventListEl = document.getElementById("event-list");
const eventInput = document.getElementById("event-input");
const eventTime = document.getElementById("event-time");
const addEventBtn = document.getElementById("add-event-btn");
const closePopupBtn = document.getElementById("close-popup");

const weekdays = ["L","M","M","J","V","S","D"];

let now = new Date();
let currentMonth = now.getMonth();
let currentYear = now.getFullYear();
let selectedDate = null;

// Récupère les events depuis localStorage
function getEvents() {
  return JSON.parse(localStorage.getItem("events") || "{}");
}

function saveEvents(events) {
  localStorage.setItem("events", JSON.stringify(events));
}

// Notification pour les events à 1 jour
function checkNotifications() {
  const events = getEvents();
  const today = new Date();
  for(const date in events){
    const [y,m,d] = date.split("-").map(Number);
    const eventDate = new Date(y,m-1,d);
    const diff = (eventDate - today)/(1000*60*60*24); // différence en jours
    if(diff >=0 && diff <1){
      events[date].forEach(evObj => {
        new Notification("Rappel événement demain !", {
          body: `${evObj.text} à ${evObj.time} le ${date}`,
        });
      });
    }
  }
}

function renderCalendar(month, year) {
  calendarEl.innerHTML = "";
  const monthNames = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
  monthYearEl.innerText = `${monthNames[month]} ${year}`;

  weekdays.forEach(d => {
    const el = document.createElement("div");
    el.classList.add("day","weekday");
    el.innerText = d;
    calendarEl.appendChild(el);
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month+1, 0).getDate();
  let offset = firstDay === 0 ? 6 : firstDay-1;

  for(let i=0;i<offset;i++){
    const empty = document.createElement("div");
    empty.classList.add("day");
    calendarEl.appendChild(empty);
  }

  for(let d=1; d<=daysInMonth; d++){
    const dayEl = document.createElement("div");
    dayEl.classList.add("day");
    dayEl.innerText = d;
    if(d === now.getDate() && month === now.getMonth() && year === now.getFullYear()){
      dayEl.classList.add("today");
    }

    dayEl.onclick = () => {
      selectedDate = `${year}-${month+1}-${d}`;
      showEvents(selectedDate);
      dayEl.classList.add("click-anim");
      setTimeout(()=>dayEl.classList.remove("click-anim"),300);
    };

    calendarEl.appendChild(dayEl);
  }
}

function showEvents(date) {
  popup.classList.remove("hidden");
  eventListEl.innerHTML = "";
  const events = getEvents();
  const dayEvents = events[date] || [];
  dayEvents.forEach((evObj, index) => {
    const li = document.createElement("li");
    li.classList.add("event-item");
    li.innerHTML = `<span>${evObj.text} à ${evObj.time}</span> <button data-index="${index}">❌</button>`;
    eventListEl.appendChild(li);

    li.querySelector("button").onclick = () => {
      dayEvents.splice(index,1);
      events[date] = dayEvents;
      saveEvents(events);
      showEvents(date);
    }
  });
  eventInput.value = "";
  eventTime.value = "";
}

addEventBtn.onclick = () => {
  if(!selectedDate) return;

  const text = eventInput.value.trim();
  const time = eventTime.value;

  if(!text || !time) return alert("Merci d’entrer un texte et une heure valide");

  // Validation HH:MM
  const [hh, mm] = time.split(":").map(Number);
  if(hh<0 || hh>23 || mm<0 || mm>59) return alert("Heure invalide ! Utilise le format 00:00 à 23:59");

  const events = getEvents();
  if(!events[selectedDate]) events[selectedDate] = [];
  events[selectedDate].push({ text, time });
  saveEvents(events);
  showEvents(selectedDate);
}

closePopupBtn.onclick = () => {
  popup.classList.add("hidden");
}

document.getElementById("prevMonth").onclick = () => {
  currentMonth--;
  if(currentMonth < 0){ currentMonth = 11; currentYear--; }
  renderCalendar(currentMonth, currentYear);
};

document.getElementById("nextMonth").onclick = () => {
  currentMonth++;
  if(currentMonth > 11){ currentMonth = 0; currentYear++; }
  renderCalendar(currentMonth, currentYear);
};

// === BOUTON TEST NOTIFICATION ===
const testNotifBtn = document.getElementById("testNotifBtn");
if(testNotifBtn){
  testNotifBtn.onclick = () => {
    new Notification("Test Notification", { body: "Ceci est une notification de test !" });
  }
}

// Premier rendu
renderCalendar(currentMonth, currentYear);

// Vérifie notifications toutes les heures
checkNotifications();
setInterval(checkNotifications, 60*60*1000);

// Fermer le tutoriel
const tutorial = document.getElementById("tutorial");
const closeTutorialBtn = document.getElementById("close-tutorial");
closeTutorialBtn.onclick = () => {
  tutorial.style.display = "none";
};