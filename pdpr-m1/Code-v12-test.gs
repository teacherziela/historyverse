// Google Apps Script; deploy as the teacher. No credentials or student roster in GitHub.
const SCHEDULE = {"2 Adil":["2027-01-04","2027-01-07"],"2 Bestari":["2027-01-04","2027-01-05","2027-01-07"],"2 Dedikasi":["2027-01-04","2027-01-05","2027-01-07"],"2 Progresif":["2027-01-04","2027-01-06","2027-01-07"],"2 Yakin":["2027-01-04","2027-01-05","2027-01-07"],"2 Harmoni":["2027-01-05","2027-01-06","2027-01-08"]};
const CLASSES = Object.keys(SCHEDULE);
const TZ='Asia/Kuala_Lumpur';
const HEADERS = ['Minggu','Nama','Kelas','Tarikh hantar','Cop penyertaan','Kerjaya','Usaha dan barter','History Coin','Saat','Resit'];
const GOALS=['Lebih berani bertanya','Rajin belajar','Bantu kawan','Jaga tanggungjawab'];
const INTERESTS=['Permainan','Cerita','Peta & gambar','Aktiviti kumpulan'];
const ORDER=['🌅 Bangun pagi','🍽️ Sarapan','📖 Belajar','🌙 Tidur malam'];
function doGet(){return HtmlService.createHtmlOutputFromFile('index').setTitle('HistoryVerse • Desa Barter').addMetaTag('viewport','width=device-width, initial-scale=1');}
function setup_(){
 const p=PropertiesService.getScriptProperties();
 if(p.getProperty('PDPR_SHEET_ID'))throw Error('Rekod sudah disediakan. Jangan jalankan lagi.');
 const folder=DriveApp.createFolder('PDPR SEJARAH TINGKATAN 2 – 2027');
 const ss=SpreadsheetApp.create('HistoryVerse – Rekod PDPR 2027');
 DriveApp.getFileById(ss.getId()).moveTo(folder);ss.setSpreadsheetTimeZone('Asia/Kuala_Lumpur');
 const dash=ss.getSheets()[0];dash.setName('Dashboard');
 dash.appendRow(['Kelas','Bilangan berdaftar','Hantar M1','Belum hantar']);
 const roster=ss.insertSheet('Senarai Murid');roster.appendRow(['Nama penuh','Kelas','Kod peribadi (tidak digunakan)']);roster.getRange('A:C').setNumberFormat('@');
 roster.getRange('B2:B1000').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(CLASSES,true).setAllowInvalid(false).build());
 CLASSES.forEach((c,i)=>{const sh=ss.insertSheet(c);sh.appendRow(HEADERS);sh.getRange('A:C').setNumberFormat('@');sh.getRange('D:D').setNumberFormat('dd/MM/yyyy HH:mm');sh.getRange('G:H').setNumberFormat('@');sh.getRange('J:J').setNumberFormat('@');const r=i+2;dash.getRange(r,1,1,4).setValues([[c,'=COUNTIF(\'Senarai Murid\'!B2:B,A'+r+')','=COUNTIF(\''+c+'\'!A2:A,"M1")','=MAX(0,B'+r+'-C'+r+')']]);});
 dash.appendRow(['Jumlah','=SUM(B2:B7)','=SUM(C2:C7)','=SUM(D2:D7)']);
 ss.getSheets().forEach(sh=>{sh.setFrozenRows(1);sh.getRange(1,1,1,sh.getLastColumn()).setBackground('#64429a').setFontColor('#ffffff').setFontWeight('bold');sh.autoResizeColumns(1,sh.getLastColumn());});roster.setColumnWidth(1,300);CLASSES.forEach(c=>ss.getSheetByName(c).setColumnWidth(2,300));
 p.setProperty('PDPR_SHEET_ID',ss.getId());Logger.log(ss.getUrl());
}
function getBook_(){const id=PropertiesService.getScriptProperties().getProperty('PDPR_SHEET_ID');if(!id)throw Error('Aplikasi belum disediakan.');return SpreadsheetApp.openById(id);}
function norm_(s){return String(s||'').trim().replace(/\s+/g,' ').toLocaleUpperCase('ms-MY')}
function today_(){return Utilities.formatDate(new Date(),TZ,'yyyy-MM-dd');}
function authorize_(p){
 if(!p||!CLASSES.includes(p.kelas)||typeof p.name!=='string'||p.name.length>100||p.name.trim().length<3)throw Error('Pilih kelas dan masukkan nama penuh.');
 const sh=getBook_().getSheetByName('Senarai Murid');if(!sh||sh.getLastRow()<2)throw Error('Senarai murid belum disediakan.');
 const rows=sh.getRange(2,1,sh.getLastRow()-1,2).getDisplayValues();
 const matches=rows.filter(r=>r[1]===p.kelas&&norm_(r[0])===norm_(p.name));
 if(matches.length!==1)throw Error('Nama tidak sepadan. Taip nama penuh mengikut daftar kelas.');
 return {name:matches[0][0],kelas:p.kelas};
}
function verifyStudent(p){authorize_(p);return true;}
const JOBS=['nelayan','hutan','pesawah'];
const GOODS={nelayan:'Ikan',hutan:'Kayu',pesawah:'Padi'};

// V8 economy: replayable ledger; each trade changes the market for every stall.
const E_IDS=['nelayan','hutan','pesawah'], E_NAMES={nelayan:'Ikan',hutan:'Kayu',pesawah:'Padi'};
const E_UP={alat:{label:'Peralatan kerja',cost:{nelayan:2,hutan:3,pesawah:2}},rumah:{label:'Rumah desa',cost:{nelayan:3,hutan:5,pesawah:4}}};
function eState(job){return {job,stock:Object.fromEntries(E_IDS.map(k=>[k,0])),received:Object.fromEntries(E_IDS.map(k=>[k,0])),harvest:0,effort:0,round:0,traded:0,up:{}}}
function eOffers(s,target){
 if(!E_IDS.includes(target))return [];
 const others=E_IDS.filter(k=>k!==target),phase=s.round%3, shift=(s.round+E_IDS.indexOf(target))%3;
 if(s.round===0&&target!==s.job)return [{label:'Tawaran pembukaan',cost:{[s.job]:1},out:1}];
 let primary={label:'Tawaran istimewa · perlu dua hasil',cost:{[others[0]]:1+shift,[others[1]]:1+(phase===2?1:0)},out:Math.min(2+phase,2+shift+(phase===2?1:0))};
 // Basic offer costs more: a safety route when the player lacks a second resource.
 let base=target===s.job?others[(s.round+E_IDS.indexOf(target))%2]:s.job;
 return [primary,{label:'Tawaran biasa · kos lebih tinggi',cost:{[base]:3+shift},out:1}];
}
function eCheck(s,cost,n){return Object.entries(cost).every(([k,v])=>Number.isSafeInteger(v*n)&&s.stock[k]>=v*n)}
function eSafe(n){if(!Number.isSafeInteger(n)||n<0)throw Error('Jumlah tidak sah');return n}

function saleCap(s,target,qty){return Math.max(1,Math.floor(qty*(2+(s.round+E_IDS.indexOf(target))%3)/3));}
function eApply(s,e){
 if(!Array.isArray(e))throw Error('Rekod tidak sah');
 const [kind,a,b,n]=e;
 if(kind==='h'){if(e.length!==2||!Number.isSafeInteger(a)||a<1)throw Error('Usaha tidak sah');let gain=eSafe(a*(s.up.alat?2:1));s.stock[s.job]=eSafe(s.stock[s.job]+gain);s.harvest=eSafe(s.harvest+gain);s.effort=eSafe(s.effort+a);return}
 if(kind==='t'){const o=eOffers(s,a)[b];if(e.length!==4||!o||!Number.isSafeInteger(n)||n<1||!eCheck(s,o.cost,n))throw Error('Stok tidak mencukupi');let gain=eSafe(o.out*n);for(const [k,v] of Object.entries(o.cost))s.stock[k]-=v*n;s.stock[a]=eSafe(s.stock[a]+gain);s.received[a]=eSafe(s.received[a]+gain);s.traded=eSafe(s.traded+gain);s.round=eSafe(s.round+1);return}
 if(kind==='s'){const [,target,give,ask]=e;if(e.length!==4||!E_IDS.includes(target)||target===s.job||!Number.isSafeInteger(give)||give<1||!Number.isSafeInteger(ask)||ask<1||s.stock[s.job]<give||ask>saleCap(s,target,give))throw Error('Tawaran tidak dipersetujui atau stok tidak cukup');s.stock[s.job]-=give;s.stock[target]=eSafe(s.stock[target]+ask);s.received[target]=eSafe(s.received[target]+ask);s.traded=eSafe(s.traded+ask);s.round=eSafe(s.round+1);return}
 if(kind==='u'){const u=E_UP[a];if(e.length!==2||!u||s.up[a]||!eCheck(s,u.cost,1))throw Error('Naik taraf belum layak');for(const [k,v] of Object.entries(u.cost))s.stock[k]-=v;s.up[a]=true;return}
 throw Error('Rekod tidak sah');
}
function eDone(s){return E_IDS.filter(k=>k!==s.job).every(k=>s.received[k]>0)}
function eCoins(s,done){return eSafe(s.effort*20+s.round*10+(done?30:0))}

function validateAdventure_(p){
 if(p.version===8){
 if(!JOBS.includes(p.job)||!Array.isArray(p.ledger))throw Error('Rekod tidak sah.');
 const s=eState(p.job); for(const e of p.ledger)eApply(s,e);
 if(!eDone(s)||s.effort<1)throw Error('Barter belum lengkap.');
 return {coins:eCoins(s,true),trades:s.traded,summary:s.effort+' kali usaha; '+s.harvest+' '+E_NAMES[s.job]+' dikutip; '+s.round+' transaksi; '+s.traded+' barang diterima; Stok: '+E_IDS.map(k=>s.stock[k]+' '+E_NAMES[k]).join(', ')+'; Naik taraf: '+(Object.keys(s.up).map(k=>E_UP[k].label).join(', ')||'Tiada')};
 }

 if(!JOBS.includes(p.job)||!Number.isSafeInteger(p.harvested)||p.harvested<2||!p.trades||typeof p.trades!=='object')throw Error('Misi belum lengkap.');
 const other=JOBS.filter(j=>j!==p.job);
 if(!other.every(j=>Number.isSafeInteger(p.trades[j])&&p.trades[j]>0)||p.trades[p.job]!==0)throw Error('Barter belum lengkap.');
 const trades=other.reduce((sum,j)=>sum+p.trades[j],0);
 if(!Number.isSafeInteger(trades)||trades>p.harvested)throw Error('Stok tidak mencukupi.');
 const coins=p.harvested*20+trades*10+30;
 if(!Number.isSafeInteger(coins))throw Error('Rekod tidak sah.');
 return {coins,trades,summary:p.harvested+' '+GOODS[p.job]+' dikutip; '+other.map(j=>p.trades[j]+' '+GOODS[j]).join(', ')+' diterima'};
}
function submitMission(p){
 const lock=LockService.getScriptLock();lock.waitLock(10000);try{
 const student=authorize_(p);
 if(p.week!=='M1'||!Number.isInteger(p.elapsed)||p.elapsed<0||p.elapsed>604800)throw Error('Misi belum lengkap.');
 const result=validateAdventure_(p);
 const sh=getBook_().getSheetByName(student.kelas);
 if(sh.getLastRow()>1){const ex=sh.getRange(2,1,sh.getLastRow()-1,10).getValues().find(r=>r[0]==='M1'&&norm_(r[1])===norm_(student.name));if(ex)return {receipt:String(ex[9]),duplicate:true};}
 const receipt=Utilities.getUuid().slice(0,12);const safeName=String(student.name).replace(/^[=+@-]/,"'$&");
 sh.appendRow(['M1',safeName,student.kelas,new Date(),3,p.job,result.summary,String(result.coins),p.elapsed,receipt]);SpreadsheetApp.flush();return {receipt};
 }finally{lock.releaseLock();}
}

// Private migration: preserve old sheets and submission rows; create only missing class tabs.
function configureSchedule_(){
 const ss=getBook_();const roster=ss.getSheetByName('Senarai Murid');
 roster.getRange('B2:B'+roster.getMaxRows()).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(CLASSES,true).setAllowInvalid(false).build());
 CLASSES.forEach(c=>{if(!ss.getSheetByName(c)){const sh=ss.insertSheet(c);sh.appendRow(HEADERS);sh.getRange('A:C').setNumberFormat('@');sh.getRange('D:D').setNumberFormat('dd/MM/yyyy HH:mm');sh.getRange('G:H').setNumberFormat('@');sh.getRange('J:J').setNumberFormat('@');styleHeader_(sh);sh.setColumnWidth(2,300);}});
 let sch=ss.getSheetByName('Jadual PDPR M1');if(!sch){sch=ss.insertSheet('Jadual PDPR M1');sch.appendRow(['Tarikh','Hari','Akses','Kelas dalam jadual']);sch.getRange('A:A').setNumberFormat('@');sch.getRange('C:C').setNumberFormat('@');['Isnin','Selasa','Rabu','Khamis','Jumaat'].forEach((day,i)=>{let date='2027-01-0'+(i+4);sch.appendRow([date,day,'Tanpa kod',CLASSES.filter(c=>SCHEDULE[c].includes(date)).join(', ')]);});styleHeader_(sch);sch.setColumnWidth(4,520);}
 let dash=ss.getSheetByName('Dashboard M1');if(!dash){dash=ss.insertSheet('Dashboard M1',0);dash.appendRow(['Kelas','Nama berdaftar','Hantar M1','Belum hantar']);CLASSES.forEach((c,i)=>{let r=i+2;dash.appendRow([c,"=COUNTIF('Senarai Murid'!B2:B,A"+r+")","=COUNTIF('"+c+"'!A2:A,\"M1\")",'=IF(B'+r+'=0,"Senarai belum diisi",MAX(0,B'+r+'-C'+r+'))']);});styleHeader_(dash);}
 SpreadsheetApp.flush();
}
function styleHeader_(sh){sh.setFrozenRows(1);sh.getRange(1,1,1,sh.getLastColumn()).setBackground('#64429a').setFontColor('#ffffff').setFontWeight('bold');sh.autoResizeColumns(1,sh.getLastColumn());}
