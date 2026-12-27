const key = "diplomatos-reconstructed-v1";
const defaults = () => ({
  locale: navigator.language === "zh-TW" ? "zh-TW" : "en",
  theme: "system", name: "", workspaces: [], active: "",
  shortcuts: ["home", "workspaces", "teams", "shared"], conferences: [],
});
function read() {
  try { return {...defaults(), ...JSON.parse(localStorage.getItem(key) ?? "{}")}; }
  catch { return defaults(); }
}
let state = read();
const t = (en, zh) => state.locale === "zh-TW" ? zh : en;
const labels = () => ({
  home: t("Overview", "總覽"), workspaces: t("Workspaces", "工作區"),
  teams: t("Teams", "隊伍"), shared: t("Shared DR", "共編草案"),
  discover: t("Discover", "探索"), settings: t("Settings", "設定"), guide: t("MUN Guide", "模聯指南"),
  writer: t("DR Writer", "草案編輯"), review: t("DR Review", "草案檢查"),
  poi: t("POI Assistant", "POI 助手"), stage: t("Stage Mode", "上場模式"),
});
const routes = ["home", "workspaces", "teams", "shared", "discover", "guide"];
const main = document.querySelector("main");
const toast = document.querySelector("#notice");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.textContent = ""; }, 2600);
}
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); return true; }
  catch { notify(t("Could not save in this browser.", "無法儲存到這個瀏覽器。")); return false; }
}
function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
    else if (name === "value") node.value = value;
    else node.setAttribute(name, value);
  }
  node.append(...children.flat());
  return node;
}
const button = (text, onclick, secondary = false) => el("button", {type:"button", class:secondary?"secondary":"", onclick}, text);
const link = (route, text) => el("a", {href:`#${route}`}, text ?? labels()[route]);
const field = (label, control) => el("label", {}, label, control);
const input = (name, value = "", attrs = {}) => el("input", {name, value, ...attrs});
const area = (name, value, rows = 8) => el("textarea", {name, value, rows});
function select(name, value, options) {
  const control = el("select", {name}, options.map(([id, title]) => el("option", {value:id}, title)));
  control.value = value;
  return control;
}
const submit = text => el("button", {type:"submit"}, text ?? t("Save", "儲存"));
function form(handler, ...children) {
  return el("form", {onsubmit: event => {event.preventDefault(); handler(new FormData(event.currentTarget));}}, ...children);
}
function update(workspace) {
  state = read();
  const index = state.workspaces.findIndex(item => item.id === workspace.id);
  if (index < 0) return false;
  state.workspaces[index] = workspace;
  return save();
}
function saveWorkspaceFields(id, patch) {
  const latest = read().workspaces.find(item => item.id === id);
  return latest && update({...latest, ...patch});
}
function openWorkspace(id, route = "writer") {
  state = read(); state.active = id; save();
  if (location.hash === `#${route}`) render();
  else location.hash = route;
}
function listing(destination) {
  return state.workspaces.length
    ? el("div", {class:"stack"}, state.workspaces.map(item =>
        button([item.name, item.country, item.committee].filter(Boolean).join(" · "), () => openWorkspace(item.id, destination), true)))
    : el("p", {class:"muted"}, t("No workspaces yet.", "尚未建立工作區。"));
}
function createWorkspace(data) {
  const name = String(data.get("name") ?? "").trim();
  if (!name) return;
  const workspace = {
    id: crypto.randomUUID(), name,
    country: String(data.get("country")), committee: String(data.get("committee")),
    agenda: String(data.get("agenda")).trim(), delegations: [], draft: "", sharedDraft: "",
    messages: [], tasks: [], speech: "", pois: "",
  };
  state = read(); state.workspaces.push(workspace); state.active = workspace.id;
  if (save()) location.hash = "writer";
}
const codes = ("AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN YE ZM ZW").split(" ");
function countries() {
  const regions = new Intl.DisplayNames([state.locale], {type:"region"});
  return codes.map(code => [code, regions.of(code)]).sort((a,b) => a[1].localeCompare(b[1], state.locale));
}
function roster(workspace) {
  const selected = new Set(workspace.delegations);
  const grid = el("div", {class:"roster"});
  const count = el("span", {role:"status"});
  const search = input("roster-query", "", {type:"search"});
  function refresh() {
    count.textContent = t(`${selected.size} selected`, `已選 ${selected.size} 國`);
    const query = search.value.trim().toLowerCase();
    grid.replaceChildren(...countries().filter(([code,name]) => (name + " " + code).toLowerCase().includes(query)).map(([code,name]) => {
      const check = input(code, code, {type:"checkbox"});
      check.checked = selected.has(code);
      check.addEventListener("change", () => {
        if (check.checked) selected.add(code); else selected.delete(code);
        count.textContent = t(`${selected.size} selected`, `已選 ${selected.size} 國`);
      });
      return field(name, check);
    }));
  }
  search.addEventListener("input", refresh);
  refresh();
  return el("details", {}, el("summary", {}, t("Participating delegations", "與會代表團")),
    field(t("Search countries", "搜尋國家"), search), grid,
    el("div", {class:"row"}, count,
      button(t("Select all", "全選"), () => {codes.forEach(code => selected.add(code)); refresh();}, true),
      button(t("Clear", "清除"), () => {selected.clear(); refresh();}, true),
      button(t("Save", "儲存"), () => {
        if (saveWorkspaceFields(workspace.id, {delegations:[...selected]})) notify(t("Roster saved.", "名單已儲存。"));
      })));
}
function taskList(workspace) {
  const rows = el("div", {class:"stack"}, workspace.tasks.map(task => {
    const check = input(task.id, task.id, {type:"checkbox"});
    check.checked = task.done;
    check.addEventListener("change", () => {
      const tasks = read().workspaces.find(item => item.id === workspace.id)?.tasks ?? [];
      saveWorkspaceFields(workspace.id, {tasks: tasks.map(item => item.id === task.id ? {...item, done:check.checked} : item)});
    });
    return el("div", {class:"row"}, check, task.title);
  }));
  return el("details", {}, el("summary", {}, t("Preparation checklist", "會前待辦清單")), rows,
    form(data => {
      const title = String(data.get("task")).trim();
      const tasks = read().workspaces.find(item => item.id === workspace.id)?.tasks ?? [];
      if (title && saveWorkspaceFields(workspace.id, {tasks:[...tasks, {id:crypto.randomUUID(), title, done:false}]})) render();
    }, field(t("New task", "新增待辦"), input("task", "", {required:"", maxlength:"160"})), submit(t("Add task", "加入待辦"))));
}
let stageInterval;
function stageTools(workspace) {
  const time = input("duration", "60", {type:"number", min:"1", max:"3600", step:"1"});
  const timer = el("strong", {role:"timer"}, "1:00");
  let remaining = 60;
  let deadline = 0;
  const show = seconds => {timer.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2,"0")}`;};
  function tick() {
    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    show(remaining);
    if (!remaining) {clearInterval(stageInterval); stageInterval = undefined;}
  }
  time.addEventListener("change", () => {
    if (!stageInterval) { remaining = Math.min(3600,Math.max(1,Number(time.value)||60)); show(remaining); }
  });
  return el("div", {},
    el("div", {class:"row"}, field(t("Seconds", "秒數"), time), timer,
      button(t("Start", "開始"), () => {
        if (stageInterval || !remaining) return;
        deadline = Date.now() + remaining * 1000;
        stageInterval = setInterval(tick, 200);
      }),
      button(t("Pause", "暫停"), () => {if(stageInterval)tick(); clearInterval(stageInterval); stageInterval=undefined;}, true),
      button(t("Reset", "重設"), () => {clearInterval(stageInterval); stageInterval=undefined; remaining=Math.min(3600,Math.max(1,Number(time.value)||60));show(remaining);}, true)),
    el("section", {}, el("h2", {}, t("Speech", "講稿")), el("p", {class:"stage-text"}, workspace.speech || t("Add a speech below.", "請在下方新增講稿。"))),
    el("section", {}, el("h2", {}, t("POI answers", "POI 答覆")), el("p", {class:"stage-text"}, workspace.pois)),
    form(data => {
      if(saveWorkspaceFields(workspace.id, {speech:String(data.get("speech")), pois:String(data.get("pois"))})) render();
    }, field(t("Edit speech", "編輯講稿"), area("speech", workspace.speech)), field(t("Edit POI answers", "編輯 POI 答覆"), area("pois", workspace.pois)), submit()));
}
function draftTools(workspace, shared) {
  const key = shared ? "sharedDraft" : "draft";
  const draft = area("draft", workspace[key], 15);
  const status = el("small", {role:"status"});
  const saveDraft = () => {
    if(saveWorkspaceFields(workspace.id, {[key]:draft.value})) status.textContent=t("Saved in this browser.", "已儲存在此瀏覽器。");
  };
  draft.addEventListener("input", saveDraft);
  return el("div", {},
    shared ? el("p", {class:"muted"}, t("Local copy of the shared draft layout.", "共編草案介面的本機副本。")) : "",
    field(t("Draft resolution", "決議草案"), draft), status,
    el("div", {class:"row"},
      button(t("Download text", "下載文字"), () => {
        const url=URL.createObjectURL(new Blob([draft.value],{type:"text/plain;charset=utf-8"}));
        const download=el("a",{href:url,download:"draft-resolution.txt"});
        download.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      }),
      !shared ? link("review") : ""),
    !shared ? roster(workspace) : "", !shared ? taskList(workspace) : "");
}
function notes(workspace) {
  const list = el("div", {class:"stack"}, workspace.messages.map(message =>
    el("div", {}, el("strong", {}, message.name), el("small", {}, new Date(message.time).toLocaleString(state.locale)), el("p", {}, message.text))));
  return el("section", {}, el("h2", {}, t("Team notes on this browser", "此瀏覽器的隊伍筆記")), list,
    form(data => {
      const text=String(data.get("message")).trim();
      if(!text)return;
      const current=read();
      const messages=current.workspaces.find(item=>item.id===workspace.id)?.messages??[];
      if(saveWorkspaceFields(workspace.id,{messages:[...messages,{name:current.name||t("Delegate","代表"),text,time:Date.now()}]}))render();
    },field(t("Note", "筆記"),input("message","",{required:"",maxlength:"2000"})),submit(t("Add note","新增筆記"))));
}
function settings() {
  return form(data => {
    const shortcuts = [0,1,2,3].map(index=>String(data.get(`shortcut${index}`)));
    if(new Set(shortcuts).size!==4) return notify(t("Choose four different shortcuts.", "請選擇四個不同捷徑。"));
    state=read();
    Object.assign(state,{name:String(data.get("name")).trim(),locale:String(data.get("locale")),theme:String(data.get("theme")),shortcuts});
    if(save()){render();notify(t("Settings saved.", "已儲存設定。"));}
  },
  field(t("Display name","顯示名稱"),input("name",state.name,{maxlength:"32"})),
  field(t("Interface language","介面語言"),select("locale",state.locale,[["en","English"],["zh-TW","繁體中文"]])),
  field(t("Appearance","外觀"),select("theme",state.theme,[["system",t("System","跟隨系統")],["light",t("Light","淺色")],["dark",t("Dark","深色")]])),
  el("div",{class:"grid"},state.shortcuts.map((route,index)=>field(t(`Phone shortcut ${index+1}`,`手機捷徑 ${index+1}`),select(`shortcut${index}`,route,routes.map(item=>[item,labels()[item]]))))),
  submit());
}
function discover() {
  const search=input("query","",{type:"search"});
  const entries=el("div",{class:"stack"});
  function filter() {
    const query=search.value.trim().toLowerCase();
    entries.replaceChildren(...state.conferences.filter(item=>item.name.toLowerCase().includes(query)).map(item=>
      el("section",{},el("a",{href:item.source,target:"_blank",rel:"noopener noreferrer"},item.name),el("p",{class:"muted"},item.date))));
    if(!entries.childElementCount)entries.append(el("p",{},t("No saved conferences match.","沒有符合的已儲存會議。")));
  }
  search.addEventListener("input",filter);filter();
  return el("div",{},el("p",{class:"muted"},t("Personal conference list stored in this browser.","個人會議清單儲存在此瀏覽器。")),
    field(t("Search conferences","搜尋會議"),search),entries,
    el("section",{},el("h2",{},t("Add a conference","新增會議")),
      form(data=>{
        let source;
        try{source=new URL(String(data.get("source")));}catch{return notify(t("Enter a valid source URL.","請輸入有效的來源網址。"));}
        if(!["http:","https:"].includes(source.protocol))return;
        const name=String(data.get("name")).trim();
        if(!name)return;
        state=read();state.conferences.push({name,source:source.href,date:String(data.get("date"))});
        if(save())render();
      },field(t("Conference name","會議名稱"),input("name","",{required:"",maxlength:"160"})),
      field(t("Source URL","來源網址"),input("source","",{type:"url",required:""})),
      field(t("Date","日期"),input("date","",{type:"date"})),submit(t("Add conference","加入會議")))));
}
function review(workspace) {
  const lines=workspace.draft.split("\n");
  const numbers=lines.flatMap(line=>line.match(/^\s*(\d+)[.)]\s/)?.[1]??[]);
  const duplicate=[...new Set(numbers.filter((value,index)=>numbers.indexOf(value)!==index))];
  return el("div",{},el("p",{},t("Structural checks for the current private draft.","檢查目前個人草案的結構。")),
    el("ul",{},el("li",{},t(`Numbered lines: ${numbers.length}`,`編號行數：${numbers.length}`)),
      el("li",{},duplicate.length?t(`Repeated numbers: ${duplicate.join(", ")}`,`重複編號：${duplicate.join("、")}`):t("No repeated numbers found.","沒有重複編號。")),
      el("li",{},lines.some(line=>line.trim().length>300)?t("Review lines longer than 300 characters.","請檢查超過 300 字元的行。"):t("No lines over 300 characters.","沒有超過 300 字元的行。"))),link("writer"));
}
function render() {
  state=read();
  clearInterval(stageInterval);stageInterval=undefined;
  document.documentElement.lang=state.locale;
  document.documentElement.dataset.theme=state.theme;
  document.querySelector("#edition").textContent=t("Reconstructed edition","重建版本");
  document.querySelector("#settings-link").textContent=labels().settings;
  const requested=location.hash.slice(1)||"home";
  const route=Object.hasOwn(labels(),requested)?requested:"home";
  for(const [id,links] of [["desktop-nav",routes],["mobile-nav",state.shortcuts]]){
    const nav=document.getElementById(id);nav.setAttribute("aria-label",t("Navigation","導覽"));
    nav.replaceChildren(...links.map(item=>{
      const itemLink=link(item);
      if(item===route)itemLink.setAttribute("aria-current","page");
      return itemLink;
    }));
  }
  const workspace=state.workspaces.find(item=>item.id===state.active);
  const content=el("div",{},el("h1",{},labels()[route]));
  const workspaceRoutes=["writer","review","poi","stage","shared","teams"];
  if(workspaceRoutes.includes(route)&&workspace){
    content.append(el("p",{class:"muted"},[workspace.name,workspace.country,workspace.committee,workspace.agenda].filter(Boolean).join(" · ")));
    content.append(el("nav",{class:"row","aria-label":t("Workspace tools","工作區工具")},["writer","review","poi","stage"].map(item=>link(item))));
  }
  if(route==="home"){
    content.append(el("p",{},t("Prepare for Model United Nations with browser-local workspaces.","使用儲存在瀏覽器的工作區準備模擬聯合國。")),link("workspaces"),el("section",{},listing("writer")));
  }else if(route==="workspaces"){
    content.append(el("section",{},listing("writer")),el("section",{},el("h2",{},t("New workspace","新增工作區")),
      form(createWorkspace,field(t("Workspace name","工作區名稱"),input("name","",{required:"",maxlength:"100"})),
        field(t("Delegation","代表國"),select("country","",[["",t("Choose a country","選擇國家")],...countries().map(([,name])=>[name,name])])),
        field(t("Committee","委員會"),select("committee","GA",[["GA","General Assembly"],["ECOFIN","ECOFIN"],["HSC","Historical Security Council"],["UNSC","Security Council"],["ECOSOC","ECOSOC"],["WHO","WHO"]])),
        field(t("Agenda","議題"),input("agenda","",{maxlength:"300"})),submit(t("Create workspace","建立工作區")))));
  }else if(route==="settings")content.append(settings());
  else if(route==="discover")content.append(discover(),link("guide"));
  else if(route==="guide")content.append(
    el("p",{class:"muted"},t("General training material. Follow your conference’s rules.","一般練習資料，請以會議官方議事規則為準。")),
    el("section",{},el("h2",{},t("Brief guide","簡要指南")),t("Research your delegation, prepare a speech, and check how your committee handles motions and votes.","研究代表國，準備講稿，並查閱委員會的動議及投票規範。")),
    el("details",{},el("summary",{},t("Draft resolutions and questions","決議草案與提問")),t("A draft resolution usually separates background clauses from proposed actions. A POI can clarify how a proposal would work, if the rules permit it.","決議草案通常區分背景條款與行動條款。議事規則允許時，可用 POI 釐清提案的執行方式。")));
  else if(!workspace)content.append(listing(route),link("workspaces"));
  else if(route==="writer")content.append(draftTools(workspace,false));
  else if(route==="shared")content.append(el("details",{},el("summary",{},t("Choose workspace","選擇工作區")),listing("shared")),draftTools(workspace,true));
  else if(route==="teams")content.append(listing("teams"),notes(workspace));
  else if(route==="review")content.append(review(workspace));
  else if(route==="stage")content.append(stageTools(workspace));
  else if(route==="poi")content.append(form(data=>{
    if(saveWorkspaceFields(workspace.id,{pois:String(data.get("pois"))}))notify(t("POI notes saved.","已儲存 POI 筆記。"));
  },field(t("Questions and prepared answers","問題與準備答覆"),area("pois",workspace.pois)),submit()),link("stage"));
  main.replaceChildren(content);main.scrollTop=0;
}
window.addEventListener("hashchange",()=>{render();main.focus({preventScroll:true});});
render();
