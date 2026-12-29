const $ = (s) => document.querySelector(s),
  tabs = [...document.querySelectorAll("nav button")],
  now = Date.now;
let mode = 0,
  mins = [25, 5, 15],
  count = 0,
  end = 0,
  left = 1500000,
  mute = false,
  last = now(),
  love = 0,
  joy = 0,
  audio;
try {
  let data = JSON.parse(localStorage.pomi);
  ({ mode, mins, count, end, left, mute } = data);
} catch {}
function save() {
  try {
    localStorage.pomi = JSON.stringify({ mode, mins, count, end, left, mute });
  } catch {}
}
const svg = (d) => '<svg viewBox="0 0 24 24">' + d + "</svg>",
  icon = svg(
    '<path fill="#fa5941" stroke="none" d="M12 5C-2 2 -3 23 12 23S26 2 12 5"/><path fill="#63914b" stroke="none" d="M12 4Q9 1 6 3l3 2-5 3 6-1 2 3 2-3 6 1-5-3 3-2-5 1V0h-2z"/><path stroke="#54251b" d="M8 13v1m8-1v1m-5 1q1 1 2 0"/>',
  );
$("#logo").innerHTML = icon;
$("#logo").style.display = "flex";
function ring() {
  if (!audio || mute) return;
  let o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime;
  o.frequency.value = 880;
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(t + 1.6);
}
function enable() {
  try {
    audio ??= new AudioContext();
    audio.resume();
    return audio;
  } catch {}
}
function update() {
  sync();
  save();
  tabs.forEach((b, i) => b.classList.toggle("on", mode === i));
  $("#sound").ariaLabel = mute ? "Ativar efeitos e alertas" : "Silenciar efeitos e alertas";
  $("#sound").innerHTML = svg(
    '<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="' +
      (mute ? "M16 10l5 5m0-5-5 5" : "M16 9q3 3 0 6m3-9q6 6 0 12") +
      '"/>',
  );
  $("#start").innerHTML =
    svg(
      '<path fill="currentColor" d="' +
        (end ? "M6 5h3v14H6zm9 0h3v14h-3z" : "M7 4l12 8-12 8z") +
        '"/>',
    ) + (end ? "Pausar" : left < mins[mode] * 60000 ? "Continuar" : "Iniciar");
  $("footer").innerHTML =
    Array.from({ length: 4 }, (_, i) =>
      i < count
        ? icon
        : '<span style="opacity:.28;filter:grayscale(.8);display:flex;margin:0">' +
          icon +
          "</span>",
    ).join("") +
    "<span>" +
    count +
    " de 4 focos</span>";
  tick();
}
function select(i) {
  mode = i;
  end = 0;
  left = mins[i] * 60000;
  last = now();
  update();
}
function tick() {
  if (end && end <= now()) {
    ring();
    if (!mode) {
      total++;
      persist();
      count = (count % 4) + 1;
      select(count === 4 ? 2 : 1);
      refreshPet();
      pet.celebrate();
    } else select(0);
    return;
  }
  let n = Math.ceil((end ? end - now() : left) / 1000),
    v = [Math.floor(n / 60), n % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":");
  if ($("time").textContent !== v) {
    $("time").textContent = v;
    document.title = v + " · " + tabs[mode].textContent + " · Pomi";
  }
}
tabs.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (mode !== i) select(i);
    }),
);
$("#reset").onclick = () => select(mode);
$("#start").onclick = () => {
  enable();
  tick();
  if (end) {
    left = Math.max(1, end - now());
    end = 0;
  } else {
    end = now() + left;
    if (!mode && count === 4) count = 0;
  }
  update();
};
$("#sound").onclick = () => {
  enable();
  mute = !mute;
  pet.setMuted(mute);
  ring();
  update();
};
$("#settings").onclick = () => {
  $("form div").innerHTML = mins
    .map(
      (v, i) =>
        "<label>" +
        tabs[i].textContent +
        "<input required type=number min=1 max=120 value=" +
        v +
        "></label>",
    )
    .join("");
  $("dialog").showModal();
};
$("#close").onclick = () => $("dialog").close();
$("form").onsubmit = (e) => {
  e.preventDefault();
  mins = [...document.querySelectorAll("input")].map((i) => +i.value);
  select(mode);
  $("dialog").close();
};
const labels = ["Cabeça", "Rosto", "Cores", "Expressão", "Cenário"],
  keys = Object.keys(Pomi.catalog).slice(0, 5);
let total = 0,
  settings = { stage: 5, head: 0, color: 0, face: 0, scene: 1, expression: 0 };
try {
  let d = JSON.parse(localStorage.pomiStyle);
  total = d.total;
  Object.assign(settings, d.settings);
} catch {}
let draft,
  page = 0,
  category = 0,
  previous;
const pet = Pomi.createPet($("#pet"), {
  backdropHost: $("#world"),
  muted: mute,
  audioContext: enable,
  appearance: {
    ...settings,
    stage: settings.stage < 0 ? Pomi.stageFor(total) : settings.stage,
  },
});
function persist() {
  try {
    localStorage.pomiStyle = JSON.stringify({ settings, total });
  } catch {}
}
function sync() {
  const s = end ? ["focus", "shortBreak", "longBreak"][mode] : "idle";
  if (previous !== s) {
    pet.setState(s);
    previous = s;
  }
}
const player = new Audio();
player.loop=true;
player.volume=.42;
let selection='off', current='', musicScene=settings.scene;
const tracks=['outono','summer','outono','inverno','summer','inverno'];
function playScene(scene){
 musicScene=scene;
 const next=selection==='auto'?tracks[scene]:selection;
 if(next===current)return;
 current=next;
 const active=next!=='off';
 $('#music').classList.toggle('playing',active);
 $('#music').ariaLabel=active?'Música · '+next:'Música';
 $('#musicError').hidden=true;
 for(const button of document.querySelectorAll('[data-track]')){
   button.setAttribute('aria-pressed',button.dataset.track===selection);
 }
 if(!active){player.pause();return;}
 player.src='music/'+next+'.mp3';
 player.play().catch(()=>{
   if(current!==next)return;
   selection='off';
   playScene(scene);
   $('#musicError').hidden=false;
 });
}
$('#music').onclick=()=>$('#playlist').showModal();
$('#musicClose').onclick=()=>$('#playlist').close();
for(const button of document.querySelectorAll('[data-track]')){
 button.onclick=()=>{selection=button.dataset.track;current='';playScene(musicScene)};
}

function refreshPet(feedback = false) {
  let a = page === 1 ? draft : settings;
  playScene(a.scene);
  pet.customize(
    { ...a, stage: a.stage < 0 ? Pomi.stageFor(total) : a.stage },
    { feedback },
  );
}
const doodle = (d) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24">' + d + "</svg>";
const badges = [
  '<circle cx="12" cy="13.5" r="8.5" fill="#ff8467" stroke="#a43b3f"/><path d="m7 6 4-1 1-3 2 3 4 1-4 1-2 2-1-2z" stroke="#508130" fill="#9bd453"/><path d="M12 11v3l3 1" stroke="#fff9d5"/>',
  '<path d="m4 20 11-11M6 4v4M4 6h4m9 10v5m-2.5-2.5h5" stroke="#ba6648"/><path d="m15 2 2.5 3 4 .4-2 3.5.5 4-4-1-3.5 1.4.2-4-2.6-3 3.7-1Z" fill="#ffdc69" stroke="#ae6036"/>',
  '<path d="M12 17V9" stroke="#488237"/><path d="M12 11Q2 12 2 4q9-1 10 7Zm0 0q1-9 10-9 0 9-10 9Z" fill="#9dd565" stroke="#478439"/><path d="M5 14h14l-2 7H7Z" fill="#ff9e6c" stroke="#a85238"/>',
];
document
  .querySelectorAll("#pages button")
  .forEach((b, i) => b.insertAdjacentHTML("afterbegin", doodle(badges[i])));
const sketches = [
  '<path fill="#ffe090" d="M5 13q1-9 7-9t7 9M2 15q10-5 20 0v2Q12 21 2 17Z"/><path d="M6 10q6-2 12 0" stroke="#db456e"/>',
  '<g fill="#d1eff6"><circle cx="6.5" cy="13" r="4.5"/><circle cx="17.5" cy="13" r="4.5"/></g><path d="M11 12q1-2 2 0M2 11V8m20 3V8"/>',
  '<path fill="#ffedd4" d="M21 10C19 0 5 1 3 11s13 13 11 7 8 0 7-8Z"/><g stroke="none"><circle cx="7" cy="12" r="2" fill="#ec5175"/><circle cx="11" cy="7.5" r="2" fill="#72ba56"/><circle cx="16.5" cy="9" r="2" fill="#669bf6"/></g>',
  '<circle cx="12" cy="12" r="9" fill="#ffe497"/><path d="M8 10v1m8-1v1m-7 3q3 4 6 0"/>',
  '<rect x="2" y="4" width="20" height="16" rx="4" fill="#bfe9ff"/><circle cx="16" cy="9" r="2" stroke="none" fill="#ff992d"/><path d="m3 17 6-6 4 4 3-2 5 4-1 2H4Z" fill="#91c961"/>',
];
function options(target, names, active, choose, thumb) {
  target.replaceChildren();
  names.forEach((label, i) => {
    let b = document.createElement("button");
    b.classList.toggle("on", active === i);
    b.setAttribute("aria-pressed", active === i);
    if (target.id === "filters") b.innerHTML = doodle(sketches[i]);
    if (target.id === "items" && category === 4) {
      const tile = document.createElement("span");
      tile.className = "scenery" + (i ? "" : " empty");
      if (i) tile.style.backgroundImage = "url(worlds/" + i + "-wide.webp)";
      else
        tile.innerHTML = doodle(
          '<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
        );
      b.append(tile);
    } else if (thumb) {
      let box = document.createElement("div");
      box.className = "thumb";
      b.append(box);
      const mini = Pomi.createPet(box, {
        size: target.id === "stages" ? 264 : 176,
        still: true,
        appearance: thumb(i),
      });
    }
    if (target.id === "items" && category === 1) {
      const caption = document.createElement("span");
      caption.className = "faceLabel";
      caption.textContent = label;
      b.append(caption);
    } else b.append(label);
    if (target.id === "stages") {
      let sub = document.createElement("small");
      sub.textContent = i ? Pomi.milestones[i] + " pomodoros" : "Início";
      b.append(sub);
    }
    b.onclick = () => choose(i);
    target.append(b);
  });
}
function customize() {
  $("#try").hidden = category !== 3;
  options($("#filters"), labels, category, (i) => {
    category = i;
    customize();
  });
  let key = keys[category];
  $("#items").dataset.category = key;
  options(
    $("#items"),
    Pomi.catalog[key],
    draft[key],
    (i) => {
      draft[key] = i;
      refreshPet(true);
      $("#items")
        .querySelectorAll("button")
        .forEach((button, j) => {
          button.classList.toggle("on", i === j);
          button.setAttribute("aria-pressed", i === j);
        });
    },
    (i) => ({
      ...draft,
      stage:
        key === "color"
          ? 5
          : draft.stage < 0
            ? Pomi.stageFor(total)
            : draft.stage,
      scene: 0,
      [key]: i,
    }),
  );
}
function show(i) {
  clearTimeout(napTimer);
  page = i;
  previous = null;
  sync();
  document.body.dataset.page = i;
  document.querySelectorAll("#pages button").forEach((b, j) => {
    b.classList.toggle("on", i === j);
    b.setAttribute("aria-pressed", i === j);
  });
  $("#clock").hidden = !!i;
  $("#studio").hidden = i !== 1;
  $("#growth").hidden = i !== 2;
  $("#pet").hidden = false;
  if (i === 1) {
    draft = { ...settings };
    customize();
  }
  if (i === 2) {
    $("#progress").textContent =
      total + " " + (total === 1 ? "foco concluído" : "focos concluídos");
    options(
      $("#stages"),
      Pomi.catalog.stage,
      Pomi.stageIds.indexOf(
        settings.stage < 0 ? Pomi.stageFor(total) : settings.stage,
      ),
      (j) => {
        settings.stage = Pomi.stageIds[j];
        persist();
        show(2);
      },
      (j) => ({ stage: Pomi.stageIds[j] }),
    );
    $("#auto").textContent =
      settings.stage === -1
        ? "Crescimento automático ativo ✓"
        : "Ativar crescimento automático";
  }
  refreshPet();
}
document.querySelectorAll("#pages button").forEach(
  (b, i) =>
    (b.onclick = () => {
      if (i !== page) show(i);
    }),
);
$("#auto").onclick = () => {
  settings.stage = -1;
  persist();
  show(2);
};
$("#done").onclick = () => {
  settings = draft;
  persist();
  show(0);
};
$("#cancel").onclick = () => show(0);
let napTimer;
function endNap() {
  if (napTimer) {
    clearTimeout(napTimer);
    napTimer = null;
    previous = null;
    sync();
  }
}
document.addEventListener("pointerdown", () => {
  endNap();
  pet.wake();
  if (!mute) enable();
});
$("#happy").onclick = () => {
  endNap();
  pet.celebrate();
};
$("#affection").onclick = () => {
  endNap();
  pet.pat();
};
$("#wonder").onclick = () => {
  endNap();
  pet.wondering();
};
$("#read").onclick = () => {
  endNap();
  pet.read();
};
$("#yawn").onclick = () => {
  endNap();
  pet.yawn();
};
$("#nap").onclick = () => {
  clearTimeout(napTimer);
  pet.setState("sleep");
  napTimer = setTimeout(endNap, 7500);
};
show(0);
update();
setInterval(tick, 250);
