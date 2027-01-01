// Google Apps Script; deploy as the teacher. No credentials or student roster in GitHub.
const CLASSES = ['2 Adil','2 Gigih','2 Cendekia','2 Dedikasi','2 Progresif','2 Ehsan','2 Rasional','2 Murni'];
const HEADERS = ['Minggu','Nama','Kelas','Tarikh hantar','Cop penyertaan','Percubaan memori','Minat belajar','Azam','Saat','Resit'];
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
 const roster=ss.insertSheet('Senarai Murid');roster.appendRow(['Nama penuh','Kelas','Kod peribadi']);roster.getRange('A:C').setNumberFormat('@');
 roster.getRange('B2:B1000').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(CLASSES,true).setAllowInvalid(false).build());
 CLASSES.forEach((c,i)=>{const sh=ss.insertSheet(c);sh.appendRow(HEADERS);sh.getRange('A:C').setNumberFormat('@');sh.getRange('D:D').setNumberFormat('dd/MM/yyyy HH:mm');sh.getRange('G:H').setNumberFormat('@');sh.getRange('J:J').setNumberFormat('@');const r=i+2;dash.getRange(r,1,1,4).setValues([[c,'=COUNTIF(\'Senarai Murid\'!B2:B,A'+r+')','=COUNTIF(\''+c+'\'!A2:A,"M1")','=MAX(0,B'+r+'-C'+r+')']]);});
 dash.appendRow(['Jumlah','=SUM(B2:B9)','=SUM(C2:C9)','=SUM(D2:D9)']);
 ss.getSheets().forEach(sh=>{sh.setFrozenRows(1);sh.getRange(1,1,1,sh.getLastColumn()).setBackground('#64429a').setFontColor('#ffffff').setFontWeight('bold');sh.autoResizeColumns(1,sh.getLastColumn());});roster.setColumnWidth(1,300);CLASSES.forEach(c=>ss.getSheetByName(c).setColumnWidth(2,300));
 p.setProperty('PDPR_SHEET_ID',ss.getId());Logger.log(ss.getUrl());
}
// Run this privately in the script editor after filling names and classes.
function generateCodes_(){const sh=getBook_().getSheetByName('Senarai Murid');if(sh.getLastRow()<2)return;const rows=sh.getRange(2,1,sh.getLastRow()-1,3).getValues();const seen=new Set();rows.forEach(r=>{if(!r[0]&&!r[1])return;if(!r[0]||!CLASSES.includes(r[1]))throw Error('Nama atau kelas tidak sah.');const key=norm_(r[0])+'|'+r[1];if(seen.has(key))throw Error('Nama kelas berganda.');seen.add(key);if(!r[2])r[2]=Utilities.getUuid().replace(/-/g,'').slice(0,20)});sh.getRange(2,3,rows.length,1).setValues(rows.map(r=>[r[2]]));}
function getBook_(){const id=PropertiesService.getScriptProperties().getProperty('PDPR_SHEET_ID');if(!id)throw Error('Aplikasi belum disediakan.');return SpreadsheetApp.openById(id);}
function norm_(s){return String(s||'').trim().replace(/\s+/g,' ').toLocaleUpperCase('ms-MY')}
function authorize_(p){if(!p||typeof p.code!=='string'||!CLASSES.includes(p.kelas)||typeof p.name!=='string'||p.name.length>100||p.code.length>40||!p.code.trim())throw Error('Pasport tidak sah.');let sh=getBook_().getSheetByName('Senarai Murid');if(sh.getLastRow()<2)throw Error('Pasport tidak sah.');const matches=sh.getRange(2,1,sh.getLastRow()-1,3).getDisplayValues().filter(r=>r[1]===p.kelas&&norm_(r[0])===norm_(p.name)&&r[2]===p.code);if(matches.length!==1)throw Error('Pasport tidak sah.');return {name:matches[0][0],kelas:matches[0][1]};}
function verifyStudent(p){authorize_(p);return true;}
function submitMission(p){
 const lock=LockService.getScriptLock();lock.waitLock(10000);try{
 const student=authorize_(p);
 if(p.week!=='M1'||p.pairs!==6||JSON.stringify(p.order)!==JSON.stringify(ORDER)||!GOALS.includes(p.goal)||!INTERESTS.includes(p.interest)||!Number.isInteger(p.memoryMoves)||p.memoryMoves<6||p.memoryMoves>10000||!Number.isInteger(p.elapsed)||p.elapsed<0||p.elapsed>604800)throw Error('Misi belum lengkap.');
 const sh=getBook_().getSheetByName(student.kelas);
 if(sh.getLastRow()>1){const ex=sh.getRange(2,1,sh.getLastRow()-1,10).getValues().find(r=>r[0]==='M1'&&norm_(r[1])===norm_(student.name));if(ex)return {receipt:String(ex[9]),duplicate:true};}
 const receipt=Utilities.getUuid().slice(0,12);const safeName=String(student.name).replace(/^[=+@-]/,"'$&");
 sh.appendRow(['M1',safeName,student.kelas,new Date(),3,p.memoryMoves,p.interest,p.goal,p.elapsed,receipt]);SpreadsheetApp.flush();return {receipt};
 }finally{lock.releaseLock();}
}
