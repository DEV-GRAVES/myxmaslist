/**
 * Private checklist service for Chris' Xmas List for Mom.
 * Deploy as a web app, execute as me, access anyone. The secret link authorizes
 * requests; no credentials, email addresses or private status are in GitHub.
 */
const SITE_URL = 'https://dev-graves.github.io/myxmaslist/';
const HEADERS = ['Gift ID','Gift','Ordered','Delivered','Alternative URL','Mom note','Review status','Chris reply','Updated','Email sent'];
const TAB = 'Shopping updates';

function setup() {
  const p = PropertiesService.getScriptProperties();
  const email = p.getProperty('OWNER_EMAIL') || Session.getEffectiveUser().getEmail();
  if (!email) throw new Error('Set OWNER_EMAIL in Script properties before running setup.');
  p.setProperty('OWNER_EMAIL', email);
  if (!p.getProperty('MOM_TOKEN')) p.setProperty('MOM_TOKEN', (Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,''));
  if (!p.getProperty('SHEET_ID')) {
    const ss = SpreadsheetApp.create("Chris' Xmas List — Private Shopping Updates");
    const sh = ss.getSheets()[0]; sh.setName(TAB); sh.appendRow(HEADERS);
    sh.setFrozenRows(1); sh.getRange(1,1,1,HEADERS.length).setBackground('#173e32').setFontColor('#ffffff').setFontWeight('bold');
    sh.getRange('A:B').setNumberFormat('@'); sh.getRange('E:H').setNumberFormat('@');
    sh.setColumnWidth(2,220); sh.setColumnWidth(5,300); sh.setColumnWidth(6,320); sh.setColumnWidth(8,260);
    sh.getRange('F:H').setWrap(true); p.setProperty('SHEET_ID',ss.getId());
  }
  console.log('Private responses spreadsheet: '+SpreadsheetApp.openById(p.getProperty('SHEET_ID')).getUrl());
}

function printMomLink() {
  const p=PropertiesService.getScriptProperties(), token=p.getProperty('MOM_TOKEN'), endpoint=ScriptApp.getService().getUrl();
  if (!token||!endpoint) throw new Error('Run setup and deploy the web app first.');
  console.log(SITE_URL+'#mom='+encodeURIComponent(token)+'&endpoint='+encodeURIComponent(endpoint));
}

function rotateMomLink() {
  PropertiesService.getScriptProperties().setProperty('MOM_TOKEN',(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,''));
  printMomLink();
}

function doGet() { return output({ok:true,service:'Christmas checklist'}); }
function output(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
function equalSecret(a,b) { if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0; }
function cleanText(v,max) { if(typeof v!=='string'||v.length>max)throw new Error('Invalid text field.');return v.trim(); }
function safeLink(v) { if(typeof v!=='string'||v.length>2000||!/^https?:\/\/[^\s/]+/i.test(v)||/[\r\n]/.test(v)||/^https?:\/\/[^/]*@/i.test(v))throw new Error('Invalid product link.');return v; }
function cellText(v) { return /^[\s]*[=+\-@]/.test(v)?"'"+v:v; }
function rowState(row) {return {id:String(row[0]),ordered:row[2]===true,delivered:row[3]===true,alternativeUrl:String(row[4]||''),note:String(row[5]||''),review:String(row[6]||''),reply:String(row[7]||''),notified:row[9]===true};}
function getSheet(p){const id=p.getProperty('SHEET_ID');if(!id)throw new Error('Service not set up.');return SpreadsheetApp.openById(id).getSheetByName(TAB);}
function doPost(e) {
  const p=PropertiesService.getScriptProperties(), raw=e&&e.parameter&&e.parameter.payload;
  if(typeof raw!=='string'||raw.length>12000)return output({ok:false,error:'Invalid request.'});
  let req;try{req=JSON.parse(raw)}catch(err){return output({ok:false,error:'Invalid request.'})}
  if(!req||!equalSecret(req.token,p.getProperty('MOM_TOKEN')))return output({ok:false,error:'Invalid private link.'});
  const lock=LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sh=getSheet(p), rows=sh.getLastRow()>1?sh.getRange(2,1,sh.getLastRow()-1,HEADERS.length).getValues():[];
    if(req.action==='read')return output({ok:true,states:rows.map(rowState)});
    if(req.action!=='status'&&req.action!=='suggest')throw new Error('Invalid action.');
    const id=cleanText(req.id,2000), name=cleanText(req.name,250);if(!id||!name)throw new Error('Gift identifier required.');
    const i=rows.findIndex(r=>String(r[0])===id);
    if(i<0&&rows.length>=500)throw new Error('Checklist capacity reached.');
    const row=i<0?[id,name,false,false,'','','','',new Date(),false]:rows[i].slice();
    row[1]=name;row[8]=new Date();
    if(req.action==='status'){
      if(typeof req.ordered!=='boolean'||typeof req.delivered!=='boolean')throw new Error('Invalid checklist status.');
      row[2]=req.ordered||req.delivered;row[3]=req.delivered;
    }else{
      const url=safeLink(req.alternativeUrl), note=cleanText(req.note,2000), changed=row[4]!==url||row[5]!==note;
      if(changed){row[4]=url;row[5]=note;row[6]='Pending confirmation';row[7]='';row[9]=false;}
    }
    const rowNo=i<0?sh.getLastRow()+1:i+2;
    const toCells=()=>row.map(v=>typeof v==='string'?cellText(v):v);
    sh.getRange(rowNo,1,1,HEADERS.length).setValues([toCells()]);
    SpreadsheetApp.flush();
    if(req.action==='suggest'&&row[9]!==true){
      try{
        const recipient=p.getProperty('OWNER_EMAIL');
        if(!recipient)throw new Error('Owner email not configured.');
        MailApp.sendEmail(recipient,'Christmas gift alternative — confirmation requested','Mom suggested an alternative for '+name+'\n\nAlternative: '+row[4]+'\nNote: '+row[5]+'\n\nReview in your private spreadsheet: '+sh.getParent().getUrl()+'\n\nSet Review status to Confirmed or Declined and optionally add a reply. The original gift is not changed automatically.');
        row[9]=true;sh.getRange(rowNo,10).setValue(true);
      }catch(err){console.error('Alternative stored, notification failed: '+err.message);}
    }
    return output({ok:true,state:rowState(row)});
  }catch(err){console.error(err.message);return output({ok:false,error:'Could not process the update. Please retry or contact Chris.'});}
  finally{if(lock.hasLock())lock.releaseLock();}
}
