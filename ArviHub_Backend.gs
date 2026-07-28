/**
 * ═══════════════════════════════════════════════════════════════
 *  ArviHub — Google Apps Script Backend
 *  Arvi Interactive · Business OS
 * ═══════════════════════════════════════════════════════════════
 *
 *  SETUP (5 minutes):
 *  1. Create a new Google Sheet. Name it "ArviHub Database".
 *  2. Extensions → Apps Script. Delete everything, paste this file.
 *  3. Save (Ctrl+S). Then Run → setupSheets. Approve permissions.
 *     → This builds all 6 tabs with headers + your seed data.
 *  4. Deploy → New deployment → type "Web app"
 *       Execute as:      Me
 *       Who has access:  Anyone
 *     → Copy the /exec URL.
 *  5. Open ArviHub.html, paste that URL into CONFIG.SHEET_API.
 *
 *  IMPORTANT: after ANY edit to this file you must redeploy
 *  (Deploy → Manage deployments → edit → Version: New → Deploy)
 *  or the web app keeps serving the old code.
 * ═══════════════════════════════════════════════════════════════
 */

var SS = SpreadsheetApp.getActiveSpreadsheet();

/** Sheet definitions: name → column headers */
var SCHEMA = {
  Team:     ['id','name','role','em','pin','admin','bg','skills','joined','port'],
  Projects: ['id','client','name','value','received','status','start','due','split','health'],
  Expenses: ['id','date','title','amt','cat','by','split','em','proj'],
  Tasks:    ['id','title','who','proj','status','due','pri','done'],
  Rewards:  ['id','to','from','kind','date','msg'],
  Moments:  ['id','em','bg','title','date','note','vibe'],
  Settings: ['key','value']
};

/** Columns that hold JSON objects/arrays */
var JSON_COLS = { Projects:['split'], Team:['skills'] };
/** Columns that must stay numeric */
var NUM_COLS  = { Projects:['value','received','health'], Expenses:['amt'] };


/* ═══════════════════════════════════════════════════
   ONE-TIME SETUP
   ═══════════════════════════════════════════════════ */
function setupSheets() {
  Object.keys(SCHEMA).forEach(function(name){
    var sh = SS.getSheetByName(name) || SS.insertSheet(name);
    sh.clear();
    var head = SCHEMA[name];
    sh.getRange(1,1,1,head.length).setValues([head])
      .setFontWeight('bold').setBackground('#FF5722').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
    sh.autoResizeColumns(1, head.length);
  });

  // Remove the default empty "Sheet1" if present
  var def = SS.getSheetByName('Sheet1');
  if (def && SS.getSheets().length > 1) SS.deleteSheet(def);

  seedData();
  SpreadsheetApp.getUi().alert(
    '✅ ArviHub database ready\n\n' +
    '6 tabs created and seeded.\n\n' +
    'Next: Deploy → New deployment → Web app\n' +
    '  Execute as: Me\n' +
    '  Who has access: Anyone\n\n' +
    'Then paste the /exec URL into ArviHub.html'
  );
}

function seedData() {
  appendRows('Team', [
    {id:'manoj',   name:'Manoj',   role:'Marketing & Ops',     em:'🎯', pin:'1111', admin:'yes',
     bg:'linear-gradient(155deg,#FF6033,#F93C10)', skills:['Digital Marketing','Budgeting','Client Relations'],
     joined:'Jan 2024', port:'manoj.arviinteractive.in'},
    {id:'aravind', name:'Aravind', role:'Founder · Frontend',  em:'🎨', pin:'2222', admin:'yes',
     bg:'linear-gradient(155deg,#8b7cf0,#6C5CE7)', skills:['React','UI/UX','Framer Motion'],
     joined:'Jan 2024', port:'aravind.dev'},
    {id:'vinitha', name:'Vinitha', role:'Backend Engineer',    em:'⚙️', pin:'3333', admin:'',
     bg:'linear-gradient(155deg,#38c6d9,#0E8FA0)', skills:['Node.js','PostgreSQL','APIs'],
     joined:'Feb 2024', port:'vinitha.dev'}
  ]);

  // Company records — everything the Admin screen reads and writes.
  appendRows('Settings', [
    {key:'legalName',     value:'Arvi Interactive'},
    {key:'brandName',     value:'Arvi Interactive'},
    {key:'tagline',       value:'Design × Engineering studio'},
    {key:'founded',       value:'January 2024'},
    {key:'logoUrl',       value:''},
    {key:'domain',        value:'arviinteractive.in'},
    {key:'email',         value:'aravind@arviinteractive.in'},
    {key:'city',          value:'Coimbatore'},
    {key:'state',         value:'Tamil Nadu'},
    {key:'gstStateCode',  value:'33'},
    {key:'currency',      value:'INR (₹)'},
    {key:'gstRate',       value:'18%'},
    {key:'paymentTerms',  value:'50% advance'},
    {key:'sacCode',       value:'998314'},
    {key:'invoicePrefix', value:'ARV/26-27/'},
    {key:'nextInvoiceNo', value:'001'}
  ]);

  appendRows('Projects', [
    {id:'P001',client:'TechCorp Solutions',name:'Corporate Website Revamp',value:150000,received:75000,status:'Ongoing',  start:'2026-06-01',due:'2026-08-15',split:{manoj:20,aravind:50,vinitha:30},health:82},
    {id:'P002',client:'StartupXYZ',        name:'Mobile App MVP',          value:200000,received:0,    status:'Upcoming', start:'2026-08-05',due:'2026-10-30',split:{manoj:15,aravind:45,vinitha:40},health:70},
    {id:'P003',client:'Kovai Cafe',        name:'Brand Identity + Site',   value:45000, received:45000,status:'Completed',start:'2026-04-10',due:'2026-05-20',split:{manoj:25,aravind:55,vinitha:20},health:100},
    {id:'P004',client:'MedPlus Clinic',    name:'Appointment Dashboard',   value:85000, received:40000,status:'Ongoing',  start:'2026-06-20',due:'2026-08-05',split:{manoj:20,aravind:40,vinitha:40},health:54},
    {id:'P005',client:'Anand Textiles',    name:'E-commerce Storefront',   value:120000,received:0,    status:'Upcoming', start:'2026-09-01',due:'2026-11-15',split:{manoj:20,aravind:45,vinitha:35},health:65}
  ]);

  appendRows('Expenses', [
    {id:1,date:'2026-07-24',title:'Team dinner — Kovai Grill',    amt:3200, cat:'Team & Culture',   by:'manoj',  split:'equal',  em:'🍽️'},
    {id:2,date:'2026-07-22',title:'Claude Max subscription',      amt:8500, cat:'Tools & Software', by:'aravind',split:'equal',  em:'🤖'},
    {id:3,date:'2026-07-20',title:'Figma Professional (3 seats)', amt:3800, cat:'Tools & Software', by:'aravind',split:'equal',  em:'🎨'},
    {id:4,date:'2026-07-18',title:'Instagram + Meta ads',         amt:12000,cat:'Marketing',        by:'manoj',  split:'company',em:'📣'},
    {id:5,date:'2026-07-14',title:'Team outing — Ooty trip',      amt:14500,cat:'Team & Culture',   by:'manoj',  split:'equal',  em:'🏔️'},
    {id:6,date:'2026-07-10',title:'AWS hosting — TechCorp',       amt:4200, cat:'Infrastructure',   by:'vinitha',split:'project',em:'☁️', proj:'P001'},
    {id:7,date:'2026-07-05',title:'Domain renewals (6)',          amt:5400, cat:'Infrastructure',   by:'vinitha',split:'company',em:'🌐'},
    {id:8,date:'2026-07-02',title:'Digital marketing course',     amt:6900, cat:'Learning',         by:'manoj',  split:'company',em:'📚'}
  ]);

  appendRows('Tasks', [
    {id:1, title:'Design TechCorp homepage hero',  who:'aravind',proj:'P001',status:'done', due:'2026-07-20',pri:'high',done:'2026-07-19'},
    {id:2, title:'Build auth + roles API',         who:'vinitha',proj:'P001',status:'doing',due:'2026-07-30',pri:'high'},
    {id:3, title:'Instagram content calendar — Aug',who:'manoj', proj:'',    status:'doing',due:'2026-07-29',pri:'med'},
    {id:4, title:'MedPlus dashboard wireframes',   who:'aravind',proj:'P004',status:'todo', due:'2026-08-01',pri:'high'},
    {id:5, title:'Appointment booking endpoints',  who:'vinitha',proj:'P004',status:'todo', due:'2026-08-03',pri:'high'},
    {id:6, title:'StartupXYZ proposal + pricing',  who:'manoj',  proj:'P002',status:'doing',due:'2026-07-28',pri:'high'},
    {id:7, title:'Kovai Cafe case study writeup',  who:'manoj',  proj:'P003',status:'done', due:'2026-07-15',pri:'low', done:'2026-07-14'},
    {id:8, title:'Set up CI/CD pipeline',          who:'vinitha',proj:'',    status:'todo', due:'2026-08-10',pri:'med'},
    {id:9, title:'Portfolio site — motion pass',   who:'aravind',proj:'',    status:'done', due:'2026-07-12',pri:'med', done:'2026-07-11'},
    {id:10,title:'Anand Textiles requirement call',who:'manoj',  proj:'P005',status:'todo', due:'2026-08-04',pri:'med'}
  ]);

  appendRows('Rewards', [
    {id:1,to:'aravind',from:'vinitha',kind:'star',date:'2026-07-19',msg:'That hero section is FIRE 🔥 client loved it instantly'},
    {id:2,to:'vinitha',from:'aravind',kind:'choc',date:'2026-07-18',msg:'Fixed the auth bug at 11pm. Legend.'},
    {id:3,to:'manoj',  from:'aravind',kind:'star',date:'2026-07-16',msg:'Closed TechCorp deal — big one for us!'},
    {id:4,to:'aravind',from:'manoj',  kind:'star',date:'2026-07-14',msg:'Portfolio animations are Linear-level smooth'},
    {id:5,to:'vinitha',from:'manoj',  kind:'star',date:'2026-07-11',msg:'API docs were so clean, zero questions asked'},
    {id:6,to:'aravind',from:'vinitha',kind:'choc',date:'2026-07-08',msg:'Helped me debug CORS for 2 hours 🍫'},
    {id:7,to:'manoj',  from:'vinitha',kind:'star',date:'2026-07-05',msg:'Instagram reach doubled this month!'}
  ]);

  appendRows('Moments', [
    {id:1,em:'🍽️',bg:'linear-gradient(150deg,#FF8A50,#FFD60A)',title:'Team dinner at Kovai Grill',date:'24 Jul 2026',note:"Celebrated the TechCorp milestone. Vinitha's biryani review: 9/10.",vibe:'🎉'},
    {id:2,em:'🏔️',bg:'linear-gradient(150deg,#40C8E0,#BF5AF2)',title:'Ooty weekend trip',        date:'14 Jul 2026',note:'Two days offline. Came back with the ArviHub idea, actually.',vibe:'🌿'},
    {id:3,em:'🏆',bg:'linear-gradient(150deg,#30D158,#40C8E0)',title:'First ₹1L+ project signed',date:'01 Jun 2026',note:'TechCorp said yes. Ordered cake. No regrets.',vibe:'🥳'},
    {id:4,em:'🚀',bg:'linear-gradient(150deg,#BF5AF2,#FF375F)',title:'Arvi turns 6 months',      date:'01 Jul 2026',note:'5 clients, 3 people, zero burnout. Onwards.',vibe:'✨'}
  ]);
}


/* ═══════════════════════════════════════════════════
   WEB APP ENDPOINTS
   ═══════════════════════════════════════════════════ */

/** GET — read everything */
function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'getAll';
    if (action === 'getAll') return json({ ok:true, data:readAll() });
    if (action === 'ping')   return json({ ok:true, msg:'ArviHub backend alive', time:new Date().toISOString() });
    return json({ ok:false, error:'Unknown action: ' + action });
  } catch (err) {
    return json({ ok:false, error:String(err) });
  }
}

/** POST — write. Body: {action, payload} as text/plain JSON */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var req     = JSON.parse(e.postData.contents);
    var action  = req.action;
    var p       = req.payload || {};

    switch (action) {
      case 'addProject':   appendRows('Projects', [p]);                         break;
      case 'addExpense':   appendRows('Expenses', [p]);                         break;
      case 'addTask':      appendRows('Tasks',    [p]);                         break;
      case 'addReward':    appendRows('Rewards',  [p]);                         break;
      case 'addMoment':    appendRows('Moments',  [p]);                         break;
      case 'completeTask': updateRow('Tasks', p.id, {status:'done', done:today()}); break;
      case 'moveTask':     updateRow('Tasks', p.id, {status:p.status});         break;
      case 'updateProject':updateRow('Projects', p.id, p.changes || {});        break;
      case 'saveSettings': saveSettings(p);                                     break;
      case 'deleteRow':    deleteRow(p.sheet, p.id);                            break;
      default: return json({ ok:false, error:'Unknown action: ' + action });
    }
    return json({ ok:true, action:action });

  } catch (err) {
    return json({ ok:false, error:String(err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}


/* ═══════════════════════════════════════════════════
   DATA HELPERS
   ═══════════════════════════════════════════════════ */

function readAll() {
  return {
    team:     readSheet('Team'),
    projects: readSheet('Projects'),
    expenses: readSheet('Expenses'),
    tasks:    readSheet('Tasks'),
    rewards:  readSheet('Rewards').reverse(),   // newest first
    moments:  readSheet('Moments'),
    settings: readSettings()
  };
}

/** Settings tab is key/value — return it as a flat object. */
function readSettings() {
  var sh = SS.getSheetByName('Settings');
  if (!sh || sh.getLastRow() < 2) return {};
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
  var o = {};
  rows.forEach(function(r){
    var k = String(r[0]).trim();
    if (k) o[k] = r[1] === null || r[1] === undefined ? '' : String(r[1]);
  });
  return o;
}

/** Upsert: update existing keys in place, append new ones. */
function saveSettings(vals) {
  var sh = SS.getSheetByName('Settings');
  if (!sh) sh = SS.insertSheet('Settings');
  if (sh.getLastRow() < 1) {
    sh.getRange(1, 1, 1, 2).setValues([['key','value']])
      .setFontWeight('bold').setBackground('#F93C10').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }

  var last = sh.getLastRow();
  var existing = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues() : [];
  var index = {};
  existing.forEach(function(r, i){ index[String(r[0]).trim()] = i + 2; });

  var toAppend = [];
  Object.keys(vals).forEach(function(k){
    var v = vals[k] === null || vals[k] === undefined ? '' : String(vals[k]);
    if (index[k]) sh.getRange(index[k], 2).setValue(v);
    else toAppend.push([k, v]);
  });
  if (toAppend.length) {
    sh.getRange(sh.getLastRow() + 1, 1, toAppend.length, 2).setValues(toAppend);
  }
  return true;
}

function readSheet(name) {
  var sh = SS.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];

  var vals = sh.getRange(1, 1, sh.getLastRow(), SCHEMA[name].length).getValues();
  var head = vals.shift();
  var jsonCols = JSON_COLS[name] || [];
  var numCols  = NUM_COLS[name]  || [];

  return vals
    .filter(function(r){ return String(r[0]).trim() !== ''; })
    .map(function(r){
      var o = {};
      head.forEach(function(h, i){
        var v = r[i];
        if (v instanceof Date) v = Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
        if (jsonCols.indexOf(h) > -1) {
          try { v = JSON.parse(v || '{}'); } catch (err) { v = {}; }
        } else if (numCols.indexOf(h) > -1) {
          v = Number(v) || 0;
        } else if (v === '') {
          v = null;
        }
        o[h] = v;
      });
      return o;
    });
}

function appendRows(name, objs) {
  var sh   = SS.getSheetByName(name);
  var head = SCHEMA[name];
  var rows = objs.map(function(o){
    return head.map(function(h){
      var v = o[h];
      if (v === undefined || v === null) return '';
      if (typeof v === 'object') return JSON.stringify(v);
      return v;
    });
  });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, head.length).setValues(rows);
}

function updateRow(name, id, changes) {
  var sh   = SS.getSheetByName(name);
  var head = SCHEMA[name];
  var ids  = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues();

  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      Object.keys(changes).forEach(function(k){
        var col = head.indexOf(k);
        if (col > -1) {
          var v = changes[k];
          sh.getRange(i + 2, col + 1).setValue(typeof v === 'object' ? JSON.stringify(v) : v);
        }
      });
      return true;
    }
  }
  return false;
}

function deleteRow(name, id) {
  var sh  = SS.getSheetByName(name);
  var ids = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) { sh.deleteRow(i + 2); return true; }
  }
  return false;
}

function today() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


/* ═══════════════════════════════════════════════════
   UTILITIES — run these manually from the editor
   ═══════════════════════════════════════════════════ */

/** Check the backend is reading correctly. View → Logs after running. */
function testRead() {
  var d = readAll();
  Logger.log('Team:     ' + d.team.length);
  Logger.log('Projects: ' + d.projects.length);
  Logger.log('Expenses: ' + d.expenses.length);
  Logger.log('Tasks:    ' + d.tasks.length);
  Logger.log('Rewards:  ' + d.rewards.length);
  Logger.log('Moments:  ' + d.moments.length);
  Logger.log('Settings: ' + Object.keys(d.settings).length + ' keys');
  Logger.log('Sample project: ' + JSON.stringify(d.projects[0]));
  Logger.log('Settings: ' + JSON.stringify(d.settings));
}

/**
 * Run this ONCE if you already ran setupSheets with the earlier version.
 * Adds the Settings tab and the Team "admin" column WITHOUT touching
 * your existing project, expense, task or reward data.
 */
function migrateAddSettings() {
  // 1 — Settings tab
  if (!SS.getSheetByName('Settings')) {
    var sh = SS.insertSheet('Settings');
    sh.getRange(1, 1, 1, 2).setValues([['key','value']])
      .setFontWeight('bold').setBackground('#F93C10').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
    saveSettings({
      legalName:'Arvi Interactive', brandName:'Arvi Interactive',
      tagline:'Design × Engineering studio', domain:'arviinteractive.in',
      email:'aravind@arviinteractive.in', city:'Coimbatore', state:'Tamil Nadu',
      gstStateCode:'33', currency:'INR (₹)', gstRate:'18%', sacCode:'998314',
      paymentTerms:'50% advance', invoicePrefix:'ARV/26-27/', nextInvoiceNo:'001'
    });
  }

  // 2 — Team.admin column
  var team = SS.getSheetByName('Team');
  var head = team.getRange(1, 1, 1, team.getLastColumn()).getValues()[0];
  if (head.indexOf('admin') === -1) {
    var pinCol = head.indexOf('pin');            // insert immediately after "pin"
    var at = (pinCol === -1 ? head.length : pinCol + 1) + 1;
    team.insertColumnBefore(at);
    team.getRange(1, at).setValue('admin')
      .setFontWeight('bold').setBackground('#F93C10').setFontColor('#FFFFFF');
    if (team.getLastRow() > 1) team.getRange(2, at).setValue('yes'); // never lock yourself out
  }

  SpreadsheetApp.getUi().alert(
    '✅ Migration complete\n\n' +
    'Settings tab created and Team.admin column added.\n' +
    'Existing data was not touched.\n\n' +
    'Now redeploy:\n' +
    'Deploy → Manage deployments → pencil icon → Version: New version → Deploy'
  );
}

/** Add a new team member without touching the sheet by hand. */
function addTeamMember() {
  appendRows('Team', [{
    id:'newperson',
    name:'New Person',
    role:'Designer',
    em:'🌟',
    pin:'4444',
    admin:'',                       // set to 'yes' to grant Admin Settings access
    bg:'linear-gradient(155deg,#FF6033,#F93C10)',
    skills:['Design','Illustration'],
    joined:'Jul 2026',
    port:'newperson.dev'
  }]);
  Logger.log('Added. Change the details in the Team tab, then set a new PIN.');
}

/** Wipe everything and re-seed. Destructive — asks first. */
function resetDatabase() {
  var ui = SpreadsheetApp.getUi();
  var r  = ui.alert('Reset ArviHub?', 'This deletes ALL rows and restores seed data. Continue?', ui.ButtonSet.YES_NO);
  if (r === ui.Button.YES) setupSheets();
}
