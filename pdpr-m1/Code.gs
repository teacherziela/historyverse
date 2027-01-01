// Google Apps Script; deploy as the teacher. No credentials or student roster in GitHub.
const SCHEDULE = {"2 Adil":["2027-01-04","2027-01-07"],"2 Bestari":["2027-01-04","2027-01-05","2027-01-07"],"2 Dedikasi":["2027-01-04","2027-01-05","2027-01-07"],"2 Progresif":["2027-01-04","2027-01-06","2027-01-07"],"2 Yakin":["2027-01-04","2027-01-05","2027-01-07"],"2 Harmoni":["2027-01-05","2027-01-06","2027-01-08"]};
const CLASSES = Object.keys(SCHEDULE);
const TZ='Asia/Kuala_Lumpur';
const HEADERS = ['Minggu','Nama','Kelas','Tarikh hantar','Cop penyertaan','Langkah eksplorasi','Bekalan','Tenaga digunakan','Saat','Resit'];
const GOALS=['Lebih berani bertanya','Rajin belajar','Bantu kawan','Jaga tanggungjawab'];
const INTERESTS=['Permainan','Cerita','Peta & gambar','Aktiviti kumpulan'];
const ORDER=['🌅 Bangun pagi','🍽️ Sarapan','📖 Belajar','🌙 Tidur malam'];
function doGet(){return HtmlService.createHtmlOutputFromFile('index').setTitle('HistoryVerse • Pasport Pengembara').addMetaTag('viewport','width=device-width, initial-scale=1');}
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
 const date=today_();
 if(!SCHEDULE[p.kelas].includes(date))throw Error('Misi belum dibuka untuk kelas anda pada hari ini.');
 const sh=getBook_().getSheetByName('Senarai Murid');if(!sh||sh.getLastRow()<2)throw Error('Senarai murid belum disediakan.');
 const rows=sh.getRange(2,1,sh.getLastRow()-1,2).getDisplayValues();
 const matches=rows.filter(r=>r[1]===p.kelas&&norm_(r[0])===norm_(p.name));
 if(matches.length!==1)throw Error('Nama tidak sepadan. Taip nama penuh mengikut daftar kelas.');
 return {name:matches[0][0],kelas:p.kelas};
}
function verifyStudent(p){authorize_(p);return true;}
const ISLAND="S..#..L.#...#...~#.....W..~.#.~.#....#..C....~..E";
const SUPPLY_IDS=['rope','flare','water'];
const CORRECT={L:1,W:1,C:2};
function validateAdventure_(p){
 if(!Number.isInteger(p.seed)||p.seed<100||p.seed>999||!Array.isArray(p.route)||p.route.length<2||p.route.length>300||p.route[0]!==0||p.route[p.route.length-1]!==48||!p.answers||!Array.isArray(p.kit)||p.kit.length!==3||new Set(p.kit).size!==3||!SUPPLY_IDS.every(k=>p.kit.includes(k))||String(p.signal)!==String(p.seed))throw Error('Misi tidak lengkap.');
 let energy=0,visited=new Set();for(let i=0;i<p.route.length;i++){let pos=p.route[i];if(!Number.isInteger(pos)||pos<0||pos>=ISLAND.length||ISLAND[pos]==='#')throw Error('Laluan tidak sah.');if(i){let prev=p.route[i-1];if(Math.abs(Math.floor(pos/7)-Math.floor(prev/7))+Math.abs(pos%7-prev%7)!==1)throw Error('Laluan tidak sah.');energy+=ISLAND[pos]==='~'?2:1;}if('LWC'.includes(ISLAND[pos]))visited.add(ISLAND[pos]);}
 if(!Object.keys(CORRECT).every(k=>visited.has(k)&&p.answers[k]===CORRECT[k]))throw Error('Petunjuk belum lengkap.');return energy;
}
function submitMission(p){
 const lock=LockService.getScriptLock();lock.waitLock(10000);try{
 const student=authorize_(p);
 if(p.week!=='M1'||!Number.isInteger(p.elapsed)||p.elapsed<0||p.elapsed>604800)throw Error('Misi belum lengkap.');
 const energy=validateAdventure_(p);
 const sh=getBook_().getSheetByName(student.kelas);
 if(sh.getLastRow()>1){const ex=sh.getRange(2,1,sh.getLastRow()-1,10).getValues().find(r=>r[0]==='M1'&&norm_(r[1])===norm_(student.name));if(ex)return {receipt:String(ex[9]),duplicate:true};}
 const receipt=Utilities.getUuid().slice(0,12);const safeName=String(student.name).replace(/^[=+@-]/,"'$&");
 sh.appendRow(['M1',safeName,student.kelas,new Date(),3,p.route.length-1,'Tali, lampu isyarat, air',String(energy),p.elapsed,receipt]);SpreadsheetApp.flush();return {receipt};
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
