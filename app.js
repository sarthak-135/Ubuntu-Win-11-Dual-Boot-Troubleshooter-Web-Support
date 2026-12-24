const $=s=>document.querySelector(s),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
terminal:'M5 6l6 6-6 6M13 18h7',pulse:'M2 12h5l3-8 4 16 3-8h5',tool:'M14 6a5 5 0 0 0-3 6l-8 8 2 2 8-8a5 5 0 0 0 7-6l-4 3-3-3 3-4z',doc:'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h5',monitor:'M3 4h18v13H3zM8 21h8M12 17v4',chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',folder:'M2 6V4h8l3 3h9v13H2zM2 10h20',photo:'M3 3h18v18H3zM3 17l5-5 4 4 4-5 5 6M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8.5 12l2.5 2.5 5-5',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2L12 13v1m0 3v.1',check:'M4 12l5 5L20 6',cloud:'M7 18a5 5 0 1 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8M9 14l3 3 5-6',error:'M12 3L2 21h20zM12 9v5m0 3v.2',loop:'M20 9a8 8 0 1 0 0 6M20 3v6h-6',more:'M5 12h.3m6.5 0h.3m6.5 0h.3',copy:'M9 9h11v12H9zM5 15H3V3h11v2',list:'M3 6l2 2 3-4M11 6h10M3 13l2 2 3-4M11 13h10M4 20h2m5 0h10',disk:'M3 4h18v16H3zM3 14h18M7 17h1m3 0h1',off:'M3 4h18v13H3zM8 21h8M12 17v4M8 10h8',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'}
function ic(k){return k==='win'?'<svg viewBox="0 0 20 20" fill="#2695fa"><path d="M1 1h8.4v8.4H1zM10.6 1H19v8.4h-8.4zM1 10.6h8.4V19H1zM10.6 10.6H19V19h-8.4z"/></svg>':'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
$('#logo').innerHTML=ic('terminal');$('#win').innerHTML=ic('win');$('#help').innerHTML=ic('help');$('#help').onclick=()=>$('dialog').showModal()
let d={images:[],done:[]},tab=0,page=0
const version=2
let storageLocked=false
function validImage(v){
 return typeof v==='string'&&/^data:image\/(?:png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/|webp;base64,UklGR)[a-zA-Z0-9+/]*={0,2}$/.test(v)
}
function restore(){
 try{
  const raw=localStorage.getItem('bootpath')
  if(raw===null){$('#saved').textContent='No saved session';return}
  const record=JSON.parse(raw)
  if(!record||typeof record!=='object'||Array.isArray(record))throw Error()
  if(Object.hasOwn(record,'version')&&![1,version].includes(record.version))throw Error()
  const clean={images:[],done:[]}
  for(const [key,value] of Object.entries(record)){
   if(key==='snapshots'){
    if(!Array.isArray(value)||!value.every(x=>x&&typeof x.at==='string'&&new Date(x.at).toISOString()===x.at&&typeof x.efi==='string'&&typeof x.order==='string'))throw Error()
    clean.snapshots=value.map(({at,efi,order})=>({at,efi,order}))
   }else if(key==='images'){
    if(!Array.isArray(value)||!value.every(validImage)||value.join('').length>2700000)throw Error()
    clean.images=value
   }else if(key==='done'){
    if(!Array.isArray(value)||!value.every(i=>Number.isInteger(i)&&i>=0&&i<6))throw Error()
    clean.done=[...new Set(value)]
   }else if(Object.hasOwn(names,key)||key==='changes'||/^r[0-3]_\d$/.test(key)){
    if(typeof value!=='string')throw Error()
    clean[key]=value
   }else if(/^o[0-3]_\d$/.test(key)){
    if(!outcomes.includes(value))throw Error()
    clean[key]=value
   }else if(/^c[0-3]_\d\d$/.test(key)&&typeof value==='boolean')clean[key]=value
  }
  d=clean
  $('#saved').textContent='Restored locally'
  if(record.version!==version)save()
 }catch{
  storageLocked=true
  $('#saved').textContent='Unreadable session • edits unsaved. Clear local session in Summary to retry.'
 }
}
function save(){
 if(storageLocked)return false
 try{
  localStorage.setItem('bootpath',JSON.stringify({...d,version,readyV2:false,keyVerified:false}))
  $('#saved').innerHTML=ic('cloud')+'Saved locally'
  return true
 }catch{$('#saved').textContent='Unsaved • storage full or blocked';return false}
}
function resetData(){
 if(!confirm('Delete this local session, including unreadable data, notes, firmware history and screenshots? Export your text report first.'))return
 try{
  localStorage.removeItem('bootpath')
  if(localStorage.getItem('bootpath')!==null)throw Error()
 }catch{$('#saved').textContent='Clear failed • local data may remain';return}
 storageLocked=false
 d={images:[],done:[]}
 $('#saved').textContent='Local session cleared'
 go(0)
}
const symptoms=['Boots straight to Windows','Ubuntu missing from boot menu','GRUB error or rescue prompt','Black screen after GRUB','Boot order keeps resetting','Other boot issue']
const accessOptions=['Windows desktop','Installed Ubuntu desktop','Installed Ubuntu TTY','Both installed systems accessible','GRUB only','Ubuntu live USB only','Neither system accessible']
function hasWindows(){return ['Windows desktop','Both installed systems accessible'].includes(d.access)}
function hasInstalledUbuntu(){return ['Installed Ubuntu desktop','Installed Ubuntu TTY','Both installed systems accessible'].includes(d.access)}
function accessField(){return select('access',...accessOptions)}
function ubuntuCommands(html){return hasInstalledUbuntu()?html:note('Installed Ubuntu terminal access is not confirmed. Do not run these checks from a live USB or another OS. You can keep previously recorded output for reference; update access when the installed system is available.',true)}
function availableGroup(p){return p===0?hasWindows():p===1?hasInstalledUbuntu():p===2?hasWindows()||hasInstalledUbuntu():p===3?!hasWindows()&&!hasInstalledUbuntu():false}
const sections=['Boot symptoms','BIOS / UEFI','Boot entries','GRUB & EFI files','Kernel & NVIDIA','Screenshots'],icons=['monitor','chip','terminal','folder','disk','photo']
const names={desired:'Intended default OS',access:'Currently accessible system',sym:'Boot symptom',notes:'Additional details',mode:'Boot mode',secure:'Secure Boot',f9:'Ubuntu in F9',order:'UEFI boot order',lock:'BitLocker protection',efi:'efibootmgr -v',grub:'GRUB status',files:'Ubuntu EFI files',listing:'File checks',kernel:'Running kernel',gpu:'NVIDIA driver and logs',caption:'Screenshot notes'}
function field(k,h='',opts){return '<label class=field>'+names[k]+(!opts?' <span class=muted>(optional)</span>':'')+(opts?'<select data-key="'+k+'">'+['Unknown',...opts].map(o=>'<option '+(d[k]===o?'selected':'')+'>'+o+'</option>').join('')+'</select>':'<textarea data-key="'+k+'" placeholder="'+esc(h)+'">'+esc(d[k])+'</textarea>')+'</label>'}
const select=(k,...opts)=>field(k,'',opts),note=(t,w=false)=>'<div class="'+(w?'warn':'note')+'">'+esc(t)+'</div>'
function cmd(c){return '<div class="cmd row"><code>'+esc(c)+'</code><button onclick="copyCmd(this)" aria-label="Copy command">'+ic('copy')+' Copy</button></div>'}
async function copyCmd(b){let el=b.previousElementSibling;try{await navigator.clipboard.writeText(el.textContent);b.textContent='Copied'}catch{let r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Press Ctrl+C'}}
const EFI_PATHS={ubuntu:'\u005cefi\u005cubuntu\u005cshimx64.efi',windows:'\u005cefi\u005cmicrosoft\u005cboot\u005cbootmgfw.efi'}
const EFI_LABELS={ubuntu:'ubuntu',windows:'windows boot manager'}
function parseEFI(raw){
 const text=typeof raw==='string'?raw:'',provided=!!text.trim(),issues=[],entries=[],headers=Object.create(null),byId=new Map()
 const idPattern=/^[0-9a-f]{4}$/i,guidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
 for(const line of text.split(/\r?\n/).map(v=>v.trim())){
  if(!line)continue
  const header=line.match(/^Boot(Current|Order|Next)\b/i)
  if(header){
   const key=header[1].toLowerCase()
   if(Object.hasOwn(headers,key)){issues.push('Repeated Boot'+header[1]+' header: paste only one complete snapshot.');continue}
   const value=line.match(/^Boot(?:Current|Order|Next):[ \t]*(.*)$/i)?.[1]?.trim()??''
   const ids=value.split(',').map(v=>v.trim().toUpperCase())
   if(!ids.every(v=>idPattern.test(v))||(key!=='order'&&ids.length!==1)){issues.push('Malformed Boot'+header[1]+' value.');headers[key]=null;continue}
   if(new Set(ids).size!==ids.length){issues.push('Duplicate IDs in BootOrder.');headers[key]=null;continue}
   headers[key]=key==='order'?ids:ids[0]
   continue
  }
  if(!/^Boot[0-9a-f]{4}\b/i.test(line))continue
  const match=line.match(/^Boot([0-9a-f]{4})(\*?)[ \t]+(.+)$/i)
  if(!match){issues.push('Malformed Boot#### entry.');continue}
  const [,idRaw,active,body]=match,id=idRaw.toUpperCase()
  const split=body.search(/[ \t]+(?=[a-z][a-z0-9]*\()/i)
  const label=(split<0?body:body.slice(0,split)).trim()
  const device=split<0?'':body.slice(split).trim()
  const files=[...device.matchAll(/(?:^|\/)File\(([^)\r\n]+)\)/gi)]
  const disks=[...device.matchAll(/(?:^|\/)HD\(\d+,GPT,([^,)]+),[^,)]+,[^,)]+\)(?=\/|$)/gi)]
  const path=files.length===1?files[0][1].replaceAll('/','\\').toLowerCase():null
  const partuuid=disks.length===1&&guidPattern.test(disks[0][1])?disks[0][1].toLowerCase():null
  const entry={id,active:active==='*',label,path,partuuid}
  if(byId.has(id))issues.push('Duplicate Boot'+id+' entry; do not guess which record is current.')
  else byId.set(id,entry)
  entries.push(entry)
 }
 if(provided){
  if(/EFI variables are not supported|EFI variables are unavailable|efibootmgr:|permission denied|command not found|could not (?:read|prepare|set)|operation not permitted/i.test(text))issues.push('EFI command failed or variables are unavailable. Obtain a fresh UEFI snapshot.')
  if(!entries.length)issues.push('No readable Boot#### entries. Paste the full verbose output from a UEFI session.')
  if(!headers.order)issues.push('A complete, valid BootOrder is required.')
  if(!headers.current)issues.push('A complete, valid BootCurrent is required.')
  for(const id of headers.order||[])if(!byId.has(id))issues.push('BootOrder references missing Boot'+id+'.')
  for(const key of ['current','next'])if(headers[key]&&!byId.has(headers[key]))issues.push('Boot'+(key==='current'?'Current':'Next')+' references missing Boot'+headers[key]+'.')
 }
 const role=name=>entries.filter(entry=>entry.label.toLowerCase()===EFI_LABELS[name]||entry.path===EFI_PATHS[name])
 return {provided,issues,entries,byId,order:headers.order||[],current:headers.current||null,hasNext:Object.hasOwn(headers,'next'),ubuntu:role('ubuntu'),windows:role('windows')}
}
function entryMatches(entry,role){return !!entry&&entry.label.toLowerCase()===EFI_LABELS[role]&&entry.path===EFI_PATHS[role]&&!!entry.partuuid}
const protection=['Fully decrypted','Encrypted — protection on','Encrypted — protection suspended']
function recoveryReady(){
 return d.lock===protection[0] || (protection.slice(1).includes(d.lock) && d.keyVerified===true)
}
function recoveryWarning(){
 return 'Pause boot tests. In Diagnose → BIOS / UEFI, check Windows encryption and confirm recovery access. If uncertain, stop and seek help. Never enter a key here.'
}
function diagnose(){
 let out=[],efi=parseEFI(d.efi),{ubuntu,windows,order}=efi
 if(!hasInstalledUbuntu()&&efi.provided)out.push('Saved EFI snapshot is historical until installed Ubuntu access is confirmed. Do not use it for boot-order changes.')
 if(d.mode==='Legacy')out.push('Legacy mode reported. Confirm UEFI access before interpreting any EFI entries. Do not switch modes.')
 out.push(...efi.issues)
 if(efi.entries.length){
  for(const [role,list,label] of [['ubuntu',ubuntu,'Ubuntu'],['windows',windows,'Windows Boot Manager']]){
   if(!list.length)out.push(label+' is absent from the snapshot. Check the installed EFI partition before considering repair.')
   else if(list.length!==1)out.push('Multiple '+label+' candidates found. Do not remove duplicates or guess which one works.')
   else{
    const entry=list[0]
    if(!entryMatches(entry,role))out.push(label+' has an unverified label, GPT partition or loader path. Stop before changing firmware.')
    if(!entry.active)out.push(label+' entry is inactive. Do not change it without a reviewed plan.')
    if(!order.includes(entry.id))out.push(label+' is not in BootOrder.')
   }
  }
  if(ubuntu.length===1&&windows.length===1&&order.includes(ubuntu[0].id)&&order.includes(windows[0].id)){
   out.push(order.indexOf(windows[0].id)<order.indexOf(ubuntu[0].id)?'Windows precedes Ubuntu in this snapshot. Verify both loaders independently before considering any change.':'Ubuntu already precedes Windows in this snapshot. Do not assume changing the order will fix startup.')
  }
  if(efi.current)out.push('BootCurrent: '+efi.current+' (the entry reported for the running session).')
  if(efi.hasNext)out.push('BootNext is present and may override BootOrder once. Obtain a fresh snapshot after it clears naturally; do not delete it.')
 }
 if(recoveryReady()&&d.f9==='Missing')out.push('Ubuntu is missing in F9. Check the firmware boot menu; use an EFI file option only if firmware offers it and the installed partition is identified.')
 if(d.files==='Missing files'||d.files==='EFI partition not mounted')out.push('Confirm the correct EFI partition is mounted. Missing or unverified files need a reviewed repair plan.')
 if(/failed to communicate|couldn.t communicate|driver.library version mismatch|no devices were found/i.test(d.gpu||''))out.push('NVIDIA reported a driver or device problem. Compare the running kernel with an older working kernel. This does not explain an absent firmware entry.')
 if(late())out.push('GRUB was reached. Check the kernel and graphics driver before changing firmware.')
 else if(d.sym===symptoms[4])out.push('Compare BootOrder before and after power-off. A reset can occur even when Ubuntu files are intact.')
 else if(d.sym===symptoms[2])out.push('GRUB starts but cannot load normally. Record the exact error and inspect the files.')
 else if(recoveryReady()&&!out.length)out.push('Check whether Ubuntu appears in HP’s F9 menu. A Windows startup alone cannot identify the cause.')
 if(!recoveryReady())out.unshift(recoveryWarning())
 return out.join('\n\n')
}
function late(){return d.sym===symptoms[3]||d.grub==='Menu then black screen'}
function diagnosis(){
let head=['Boot symptoms','BIOS / UEFI settings','Firmware boot entries','GRUB & EFI files','Kernel & NVIDIA','Screenshots'][page],desc=['What happens when you turn on your laptop?','Record your current settings without changing them.','Collect output only from the installed Ubuntu terminal when accessible.','Use installed Ubuntu if accessible. Never use a live USB mount as installed-system evidence.','Check the running kernel and graphics driver only in installed Ubuntu.','Attach photos of boot errors, firmware screens or command output.'][page]
let body=[
'<div class=tiles>'+symptoms.map((s,i)=>'<label class=tile><i>'+ic(['win','list','terminal','off','loop','more'][i])+'</i>'+s+'<input type=radio name=sym data-key=sym value="'+s+'" '+(d.sym===s?'checked':'')+'></label>').join('')+'</div>'+accessField()+select('desired','Ubuntu','Windows')+field('notes','Describe what you see, including any error messages…'),
note('Before restarting, back up files and confirm encryption and recovery access below. At startup, tap Esc repeatedly. F10 opens setup. Take a photo and exit without saving. Esc then F9 shows boot choices.')+select('mode','UEFI','Legacy')+select('secure','Enabled','Disabled')+select('f9','Listed and boots Ubuntu','Listed but fails','Missing')+note('In Windows, check manage-bde -status C: for the OS volume. Select Fully decrypted only when Conversion Status says Fully Decrypted. Protection Off alone can mean suspended encryption. For a pending conversion or uncertain status, leave Unknown.')+select('lock',...protection)+(protection.slice(1).includes(d.lock)?check('keyVerified','I can access the matching recovery key privately on another device, including while protection is suspended. Never paste it here.'):'')+field('order','List all options in order, including OS Boot Manager.'),
ubuntuCommands(cmd('sudo efibootmgr -v'))+field('efi','BootCurrent, BootOrder and all Boot entries…')+'<div class=note id=analysis>'+esc(diagnose())+'</div>'+historyPanel(),
ubuntuCommands(cmd('findmnt -rn --mountpoint /boot/efi -o TARGET,SOURCE,FSTYPE')+cmd('lsblk -nrpo PATH,PARTUUID')+cmd('sudo ls -l /boot/efi/EFI/ubuntu/shimx64.efi /boot/efi/EFI/ubuntu/grubx64.efi /boot/efi/EFI/Microsoft/Boot/bootmgfw.efi')+cmd('ls -l /boot/grub/grub.cfg'))+select('grub','No menu','Menu appears','Rescue prompt','Menu then black screen')+select('files','shimx64.efi and grubx64.efi present','Missing files','EFI partition not mounted')+field('listing','Paste the output or errors…'),
ubuntuCommands(cmd('uname -r')+cmd('nvidia-smi')+cmd('mokutil --sb-state')+cmd('journalctl -b -k --no-pager | grep -Ei "nvidia|nouveau|drm|secure boot" | tail -60')+cmd('journalctl --list-boots')+cmd('journalctl -b -1 -k --no-pager | grep -Ei "nvidia|nouveau|drm|secure boot" | tail -60')+note('Use -1 only if the immediately previous boot is the affected boot. Missing tools, permissions or logs leave the diagnosis unresolved. Record errors and stop before making changes.'))+field('kernel','Kernel version…')+field('gpu','Driver version, Secure Boot status and relevant errors…'),
note('Images stay in this browser and are for your reference. Redact recovery keys and personal details first. PNG, JPEG or WebP, up to 2 MB total.')+'<input type=file multiple accept="image/png,image/jpeg,image/webp" aria-label="Add screenshots" onchange="addPics(this)">'+d.images.map((v,i)=>'<figure><img alt="Boot screenshot '+(i+1)+'" src="'+esc(v)+'"><button onclick="removePic('+i+')">Remove screenshot</button></figure>').join('')+field('caption','Describe the important text in your images…')
][page]
return '<small>Step '+(page+1)+' of 6</small><h2>'+head+'</h2><p>'+desc+'</p>'+body+'<footer class=row><button class=btn onclick="go(0,'+(page-1)+')" '+(!page?'disabled':'')+'>Back</button><button class=primary onclick="advance()">'+(page===5?'View recovery plan':'Continue')+'</button></footer>'}
function snapshotText(){
 return (d.snapshots||[]).map(({at,efi,order},i)=>(i?'Follow-up':'Baseline')+' • '+at+'\nFirmware order: '+order+'\n'+efi).join('\n\n')
}
function historyPanel(){
 return '<h3>Firmware history</h3>'+note('Save the first observation before making changes. History is for comparison only. Only the current fields are evaluated. Never paste recovery keys.')+
 '<button class=btn onclick="capture()">Save current snapshot</button>'+
 (d.snapshots?.length?'<details><summary>Compare saved snapshots ('+d.snapshots.length+')</summary><pre>'+esc(snapshotText())+'</pre></details><button class=btn onclick="clearHistory()">Clear history</button>':'')
}
function capture(){
 const efi=(d.efi||'').trim(),order=(d.order||'').trim()
 const old=d.snapshots||[],last=old.at(-1)
 if(!efi&&!order)return alert('Enter EFI output or firmware order first.')
 if(last&&last.efi===efi&&last.order===order)return alert('Unchanged since the last snapshot.')
 d.snapshots=[...old,{at:new Date().toISOString(),efi,order}]
 if(!save()){d.snapshots=old;return alert('Snapshot could not be saved.')}
 render()
}
function clearHistory(){
 if(!confirm('Delete all saved snapshots? Current fields will remain.'))return
 const old=d.snapshots
 d.snapshots=[]
 if(!save()){d.snapshots=old;return alert('History could not be cleared.')}
 render()
}
async function addPics(el){
 const session=d
 for(const f of Array.from(el.files)){
  try{
   if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>2000000)throw Error()
   const v=await new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onerror=reader.onabort=reject
    reader.onload=()=>resolve(reader.result)
    reader.readAsDataURL(f)
   })
   if(!validImage(v))throw Error()
   const img=new Image()
   img.src=v
   await img.decode()
   if(session!==d)return
   if(img.naturalWidth*img.naturalHeight>20000000||(d.images.join('').length+v.length)*.75>2000000)throw Error()
   d.images.push(v)
   if(!save()){d.images.pop();alert('Image could not be saved.')}
  }catch{alert('Unreadable or oversized image. Use a smaller PNG, JPEG or WebP crop under the 2 MB total.')}
 }
 render()
}
function limitedReport(){
 return 'Bootpath • limited report (no notes, identifiers, logs or images)\n'+steps.flatMap((g,p)=>g.map(([title],i)=>title+' — '+outcome(p+'_'+i))).join('\n')
}
function removePic(i){if(confirm('Remove this screenshot from the local record?')){d.images.splice(i,1);save();render()}}
function advance(){if(!d.done.includes(page))d.done.push(page);save();page===5?go(1,preferred()):go(0,page+1)}
function preferred(){return hasInstalledUbuntu()?1:hasWindows()?0:3}
const groups=['Windows recovery','Ubuntu recovery','Verify both systems','Limited access'],steps=[
[
['Protect Windows access','Back up important files from both systems. In Windows, open Command Prompt as administrator. Check protection status. If protected or unsure, locate your recovery key on another device before boot tests. Never paste it here.','manage-bde -status C:'],
['Inspect the firmware list','In the same elevated Command Prompt, compare the firmware entries with F9. Keep the Microsoft path intact. Run msinfo32 from Start and record BIOS Mode and Secure Boot State.','bcdedit /enum firmware'],
['Try a one-time Ubuntu boot','After confirming recovery access, restart and tap Esc, then F9. Choose Ubuntu if listed. If absent, use the firmware F9 option Boot from EFI File only if offered and you can identify the installed EFI partition. Select EFI › ubuntu › shimx64.efi. Stop on a security error. If Ubuntu starts, continue in Ubuntu recovery.'],
['If Windows also fails','Try Esc then F9 and the original Windows Boot Manager. If it fails, record the error. Use Windows Recovery Environment to locate Troubleshoot › Advanced options. Startup Repair can rewrite boot settings. Stop for a backup and a dual-boot repair review before running it. Do not reset Windows.']
],[
['Confirm a UEFI session','In installed Ubuntu, check for EFI support and identify the disk layout. If using a live USB, choose Try Ubuntu only. Its mount paths and running kernel belong to the live system. Stop before installed-system checks.','test -d /sys/firmware/efi && echo UEFI || echo "UEFI unavailable"','lsblk -o NAME,FSTYPE,SIZE,MOUNTPOINTS'],
['Compare entries and files','Record the output under Diagnose. Check for an active Ubuntu entry pointing to shimx64.efi and Windows pointing to bootmgfw.efi. If findmnt returns nothing, stop before checking files. Compare the mounted source and its PARTUUID with the GPT IDs from efibootmgr. A multi-ESP layout needs a separate reviewed plan. Never infer a partition number.','sudo efibootmgr -v','findmnt -rn --mountpoint /boot/efi -o TARGET,SOURCE,FSTYPE','lsblk -nrpo PATH,PARTUUID','sudo ls -l /boot/efi/EFI/ubuntu/shimx64.efi /boot/efi/EFI/ubuntu/grubx64.efi /boot/efi/EFI/Microsoft/Boot/bootmgfw.efi','ls -l /boot/grub/grub.cfg'],
['Test GRUB and graphics','If the menu is hidden, tap Esc just after firmware hands control to Ubuntu. If the menu or older kernel is unavailable, stop and record that limitation. For a black screen after GRUB, try Advanced options for Ubuntu and an older installed kernel once. If it works, keep both kernels and compare driver logs in Diagnose. At grub rescue, photograph the error and stop. Do not reinstall GRUB blindly.','uname -r','nvidia-smi','mokutil --sb-state'],
['Optional boot-order change','Only for a confirmed working Ubuntu entry behind Windows when the default startup goes straight to Windows. Skip if the default already reaches GRUB, if the order resets, or if any evidence is uncertain.']
],[
['Verify installed Ubuntu access','After backup and verifying recovery access, boot the intended installed Ubuntu using a verified route (F9 if needed). Confirm a usable installed Ubuntu desktop or TTY; a GRUB menu or live USB is not a successful installed boot. Record the route and actual result. Compare BootOrder only from installed Ubuntu.','sudo efibootmgr -v'],
['Check Windows access','Select Windows Boot Manager from GRUB if present, or Esc then F9. Verify the intended installed Windows reaches sign-in or desktop and record the actual route and observation. If prompted for BitLocker, stop and use the verified private recovery method. Never clear the TPM.'],
['Confirm the default again','Set your intended default in Boot symptoms before verification. Remove external boot media while powered off. Compare two cold starts and one normal restart without F9 against that goal. Save before and after snapshots separately. If the order reverts, stop repeated changes and use a verified one-time route. If access fails after a change, restore only the photographed original order if clearly identifiable. Otherwise exit without saving and contact support.']
],[
['Record the observable failure','If only GRUB is accessible, photograph the exact menu or error and stop before repair. If using a live USB, choose Try Ubuntu only; do not install, mount unknown disks or treat its kernel or files as the installed system. If neither OS is accessible, record the firmware boot menu and seek a reviewed recovery plan. Do not change firmware or partitions. If an installed OS becomes accessible, update the access selector.']
]]
const outcomes=['Not attempted','Passed','Failed','Not applicable','Blocked']
function outcome(id){return outcomes.includes(d['o'+id])?d['o'+id]:'Not attempted'}
function outcomeField(id){return '<label class=field>Outcome<select data-key="o'+id+'">'+outcomes.map(v=>'<option '+(outcome(id)===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'}
function verifiedBoots(){return ['2_0','2_1'].every(id=>outcome(id)==='Passed'&&typeof d['r'+id]==='string'&&d['r'+id].trim().length>0)}
function bootResult(){return verifiedBoots()?'Both installed OS boots are recorded as passed by you (not independently tested by Bootpath).':'Both installed OS boots are not yet verified. Record an actual separate successful boot and result for each OS.'}
function invalidateBootResults(){d.o2_2='Not attempted';d.o2_0='Not attempted';d.o2_1='Not attempted'}
function check(k,t){return '<label class="flex check"><input data-key="'+k+'" type=checkbox '+(d[k]?'checked':'')+'>'+esc(t)+'</label>'}
function espEvidence(raw,uuid){
 const lines=typeof raw==='string'?raw.split(/\r?\n/).map(v=>v.trim()):[]
 const errors=[]
 if(!lines.length||lines.every(v=>!v))return ['Paste the complete output of the EFI mount, partition and loader file checks.']
 if(/no such file|not mounted|not a mountpoint|permission denied|cannot access|command not found|not a directory|input\/output error|operation not permitted|failed/i.test(raw))errors.push('File checks include an error or failed operation.')
 const mounts=lines.map(line=>line.match(/^\/boot\/efi[ \t]+(\/dev\/\S+)[ \t]+vfat$/i)).filter(Boolean)
 if(mounts.length!==1)errors.push('The output must identify exactly one mounted vfat filesystem at /boot/efi.')
 else{
  const device=mounts[0][1]
  const partitions=lines.map(line=>line.match(/^(\/dev\/\S+)[ \t]+([0-9a-f-]+)$/i)).filter(match=>match&&match[1]===device)
  if(partitions.length!==1||!uuid||partitions[0][2].toLowerCase()!==uuid)errors.push('The mounted partition PARTUUID must match the GPT partition in both firmware loader entries.')
 }
 const files=['/boot/efi/EFI/ubuntu/shimx64.efi','/boot/efi/EFI/ubuntu/grubx64.efi','/boot/efi/EFI/Microsoft/Boot/bootmgfw.efi']
 for(const file of files){
  const matches=lines.filter(line=>/^-\S*\s+\d+\s+\S+\s+\S+\s+[1-9]\d*\s+/.test(line)&&line.split(/\s+/).at(-1)===file)
  if(matches.length!==1)errors.push('A single non-empty regular file listing is required for '+file+'.')
 }
 return errors
}
function gateReasons(){
 const efi=parseEFI(d.efi),{ubuntu,windows,order}=efi,reasons=[...efi.issues]
 if(!efi.provided)reasons.push('Paste one current, complete efibootmgr -v snapshot from installed Ubuntu.')
 if(!verifiedBoots())reasons.push('Record successful independent boots of both installed systems in Verify both systems, with actual results for each.')
 if(steps.some((g,p)=>g.some((_,i)=>['Failed','Blocked'].includes(outcome(p+'_'+i)))))reasons.push('A failed or blocked recovery outcome remains unresolved. Review the failure before changing firmware.')
 if(!hasInstalledUbuntu())reasons.push('Installed Ubuntu desktop or TTY access is required for current EFI evidence.')
 if(d.mode!=='UEFI')reasons.push('Confirm installed Ubuntu was started in UEFI mode.')
 if(!['Enabled','Disabled'].includes(d.secure))reasons.push('Record the current Secure Boot state without changing it.')
 if(!recoveryReady())reasons.push(recoveryWarning())
 if(d.desired!=='Ubuntu')reasons.push('Choose Ubuntu as your intended default in Boot symptoms only if that is your goal.')
 if(d.sym!==symptoms[0])reasons.push('This optional action applies only when normal startup goes directly to Windows. Other symptoms need diagnosis, not a boot-order change.')
 if(late()||d.grub==='Rescue prompt')reasons.push('Resolve the GRUB or post-GRUB failure before considering firmware changes.')
 if(d.f9!=='Listed and boots Ubuntu')reasons.push('Verify that F9 starts the intended installed Ubuntu.')
 if(d.files!=='shimx64.efi and grubx64.efi present')reasons.push('Confirm the installed Ubuntu EFI loader files are present.')
 if(efi.hasNext)reasons.push('BootNext is present; avoid order changes while a one-time override is scheduled.')
 const u=ubuntu.length===1?ubuntu[0]:null,w=windows.length===1?windows[0]:null
 if(!entryMatches(u,'ubuntu')||!u?.active)reasons.push('Exactly one active Ubuntu entry with the expected GPT partition and shim loader path is required.')
 if(!entryMatches(w,'windows')||!w?.active)reasons.push('Exactly one active Windows Boot Manager with the expected GPT partition and original Microsoft loader path is required.')
 if(u&&w){
  if(u.id===w.id)reasons.push('Ubuntu and Windows must have distinct entry IDs.')
  if(!order.includes(u.id)||!order.includes(w.id)||order[0]!==w.id||order.indexOf(w.id)>=order.indexOf(u.id))reasons.push('The saved order must start with the verified Windows entry and contain Ubuntu later in the same order.')
  if(efi.current!==u.id)reasons.push('BootCurrent must identify the verified Ubuntu entry in the current installed Ubuntu session.')
  if(!u.partuuid||u.partuuid!==w.partuuid)reasons.push('Different or unverified EFI partitions require a reviewed multi-ESP repair plan; do not use this optional change.')
 }
 reasons.push(...espEvidence(d.listing,u&&w&&u.partuuid===w.partuuid?u.partuuid:null))
 // Free-text errors can block, but cannot count as proof of a successful boot.
 const results=[d.r0_0,d.r0_1,d.r0_2,d.r0_3,d.r1_0,d.r1_1,d.r1_2,d.r2_0,d.r2_1,d.r2_2,d.changes].filter(v=>typeof v==='string').join('\n')
 if(/(?:windows|ubuntu|bitlocker|efi|boot)[^\n]{0,100}(?:fails?\b|failed|cannot boot|can't boot|not accessible|recovery key (?:missing|unavailable)|error)|(?:failed|cannot boot|can't boot)[^\n]{0,80}(?:windows|ubuntu)/i.test(results))reasons.push('Recorded recovery results contain a possible boot or recovery failure. Resolve it and record a fresh session before any order change.')
 return [...new Set(reasons)]
}
function blocked(){return gateReasons().length!==0}
function gate(){
 const reasons=gateReasons()
 return note('Changing the saved UEFI order can trigger BitLocker recovery or change access to Windows. Never delete an entry, replace EFI files, disable Secure Boot or format a partition.',true)
  +(reasons.length?note('Keep the current settings. Resolve these checks before changing any order:\n\n'+reasons.map(v=>'• '+v).join('\n'),true)
   :check('readyV2','I independently booted the intended installed Ubuntu and original Windows Boot Manager, photographed the original order, backed up important files, checked encryption status (including suspended protection), and verified access to the matching recovery key if encrypted.')
    +(d.readyV2?note('Only if F10 shows the same two distinct, verified entries, move Ubuntu immediately above Windows Boot Manager without changing any other entry or setting. Review the new order before saving. If the separate entries or exact order are unavailable, exit without saving. If either OS fails, restore the photographed original order, use a verified one-time boot route if available, and seek support. Do not repeat unsuccessful writes.',true):''))
}
function recovery(){
return '<small>Guided recovery</small><h2>'+groups[page]+'</h2><p>Choose the system you can actually open. Record only actual observations. Passing a command is not proof of a successful boot.</p>'+accessField()+note(diagnose())+note('Before boot tests, back up important data and confirm access to any BitLocker key. Stop if a disk is missing or a command gives an unexpected error.',true)+steps[page].map(([title,text,...cmds],i)=>{
if(recoveryReady()&&page===2&&i===2&&!['Windows','Ubuntu'].includes(d.desired))return note('Select the intended default in Diagnose → Boot symptoms before checking persistence.',true)
if(!recoveryReady()&&(page===2||['0_2','0_3','1_2','1_3'].includes(page+'_'+i)))return i===0||i===2&&page!==2?note(recoveryWarning(),true):''
let id=page+'_'+i;names['r'+id]='Results or changes'
return '<details '+(i===steps[page].findIndex((_,j)=>!['Passed','Not applicable'].includes(outcome(page+'_'+j)))?'open':'')+'><summary>'+('['+outcome(id)+'] ')+title+'</summary><br><p>'+text+'</p>'+(id==='1_3'?'<div id=boot-order-gate>'+gate()+'</div>':'')+(page===2&&!hasInstalledUbuntu()?(cmds.length?note('Run installed Ubuntu commands only after access is restored.'):'' ):cmds.map((c,j)=>cmd(c)+check('c'+id+j,'Command run')).join(''))+field('r'+id,'What happened? Include errors, changes or why you skipped this.')+outcomeField(id)+'</details>'}).join('')+'<footer class=row><button class=btn onclick="go(2)">View report</button>'+(page===0||page===1?'<button class=primary onclick="go(1,2)">Verify both systems</button>':'<button class=primary onclick="go(2)">Review results</button>')+'</footer>'}
function report(){
let text='HP OMEN 16 • Ubuntu 24.04 LTS / Windows 11\n\n'+Object.keys(names).filter(k=>!/^r\d/.test(k)&&d[k]).map(k=>names[k]+' — '+d[k]).join('\n')+'\nScreenshots stored separately — '+d.images.length+'\n\nAssessment\n'+diagnose()+'\n\nChanges recorded\n'+(d.changes||'No changes recorded.')+'\n\n'
steps.forEach((g,p)=>{text+=groups[p]+'\n';g.forEach(([t,desc,...cmds],i)=>{let id=p+'_'+i;text+='['+outcome(id)+'] '+t+'\n'+cmds.map((c,j)=>(d['c'+id+j]?'  [Run] ':'  [Unchecked] ')+c+'\n').join('')+(d['r'+id]?d['r'+id]+'\n':'')});text+='\n'})
return text+'Firmware history (historical only)\n'+(snapshotText()||'None')+'\n\nBoot verification\n'+bootResult()+'\n\nRemaining steps (where applicable)\n'+remaining()}
function remaining(){
 const pending=steps.flatMap((g,p)=>g.map(([t],i)=>{const id=p+'_'+i,status=outcome(id);return availableGroup(p)&&!['Passed','Not applicable'].includes(status)||['Failed','Blocked'].includes(status)?groups[p]+' • '+t+' ['+status+']':''})).filter(Boolean)
 if(outcome('2_2')!=='Passed'||!String(d.r2_2||'').trim()||!['Windows','Ubuntu'].includes(d.desired))pending.push('Confirm the intended default after cold starts and a restart. Record the results.')
 if(!verifiedBoots())pending.push('Verify both systems • record a separate successful boot and observation for each installed OS.')
 return pending.join('\n')||'No outstanding applicable steps are marked failed, blocked or unattempted; both boot results are user-recorded. Confirm intended default and persistence before concluding recovery.'
}
function download(full=false){
 if(full&&!confirm('Full text can contain private notes, device identifiers, logs and firmware history. Review and redact it before sharing. Continue?'))return
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([full?report():limitedReport()],{type:'text/plain'}));a.download='Bootpath-recovery.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function summaryStepResults(){return (steps.flatMap((g,p)=>g.map(([t],i)=>{let id=p+'_'+i;return outcome(id)!=='Not attempted'||d['r'+id]?'<b>'+esc(t)+' ['+outcome(id)+']</b><pre>'+esc(d['r'+id]||'No observation recorded')+'</pre>':''})).join('')||'<p>No results recorded yet.</p>')}
function summary(){return '<div class=row><h2>Recovery summary</h2><button class=primary onclick="download()">'+ic('down')+' Export outcomes only</button></div>'+note('Outcomes only omits free text and device details. Full text includes history and notes. Review for identifiers and secrets. Neither export includes images.',true)+'<button class=btn onclick="download(true)">Export full text</button>'+historyPanel()+note(diagnose())+'<label class=field>What changed<textarea data-key=changes placeholder="Record any changes you made and how to reverse them…">'+esc(d.changes)+'</textarea></label>'+'<div id=boot-status>'+note(bootResult(),!verifiedBoots())+'</div>'+'<h3>Step results</h3>'+ '<div id=step-results>'+summaryStepResults()+'</div>'+'<h3>Remaining steps</h3><p>Follow only the checks that apply to your situation.</p><pre id=remaining-status>'+esc(remaining())+'</pre><details><summary>Full text report</summary><pre id=report>'+esc(report())+'</pre></details><p class=muted>Review the report for identifiers before sharing. Images stay in this browser.</p><button class=btn onclick="resetData()">Clear local session</button>'}
function go(t,p=0){tab=t;page=t===1&&!availableGroup(p)?preferred():p;render();window.scrollTo(0,0)}
function render(){
$('nav').innerHTML=['Diagnose','Recovery','Summary'].map((v,i)=>'<button class="'+(tab===i?'on':'')+'" onclick="go('+i+','+(i===1?preferred():0)+')">'+ic(['pulse','tool','doc'][i])+v+'</button>').join('')
let list=tab?groups:sections,n=tab?steps.reduce((count,g,p)=>count+(availableGroup(p)?g.length:0),0):6,total=tab?steps.flatMap((g,p)=>availableGroup(p)?g.filter((_,i)=>outcome(p+'_'+i)==='Passed'):[]).length:d.done.length
$('aside').innerHTML='<div class="side box"><div class=row><strong>'+(tab?'Recovery steps':'Diagnostic steps')+'</strong><span class=muted>'+total+' of '+n+'</span></div><div class=bar><div style="width:'+total/n*100+'%"></div></div><div class=links>'+list.map((v,i)=>tab&&!availableGroup(i)?'':'<button class="'+(page===i&&tab!==2?'on':'')+'" onclick="go('+(tab?1:0)+','+i+')">'+ic(tab?['win','terminal','list','help'][i]:icons[i])+v+(!tab&&d.done.includes(i)?ic('check'):'')+'</button>').join('')+'</div></div><div class=safe><b class=flex>'+ic('shield')+'Safe mode</b><p>Bootpath never runs commands or changes your settings.</p></div>'
$('article').innerHTML=tab===0?diagnosis():tab===1?recovery():summary()
let active=$('.links .on');if(active) $('.links').scrollLeft=active.offsetLeft-30
}
document.addEventListener('input',e=>{let a=e.target,k=a.dataset.key;if(!k)return;const previous=d[k];d[k]=a.type==='checkbox'?a.checked:a.value;if(k!=='readyV2')d.readyV2=false;
if(k==='lock')d.keyVerified=false;
if(['desired','keyVerified','sym','mode','secure','lock','f9','grub','files','listing','efi','order','changes'].includes(k)&&a.value!==previous)invalidateBootResults();
if(['o2_0','o2_1','r2_0','r2_1'].includes(k))d.o2_2='Not attempted';
if(k==='r2_0'||k==='r2_1'||k==='r2_2'){const key='o'+k.slice(1);d[key]='Not attempted';const outcomeControl=$('[data-key="'+key+'"]');if(outcomeControl)outcomeControl.value='Not attempted'}
if(k==='access'&&['GRUB only','Neither system accessible'].includes(d.access))invalidateBootResults();
save();if(k==='lock'){render();return}if(k==='access'){if(tab===1)page=preferred();render();return}const safetyPanel=$('#boot-order-gate');if(safetyPanel)safetyPanel.innerHTML=gate();if($('#analysis'))$('#analysis').textContent=diagnose();if($('#report'))$('#report').textContent=report();if($('#boot-status'))$('#boot-status').innerHTML=note(bootResult(),!verifiedBoots());if($('#step-results'))$('#step-results').innerHTML=summaryStepResults();if($('#remaining-status'))$('#remaining-status').textContent=remaining();if(/^o\d/.test(k)){let open=[...document.querySelectorAll('details')].map(x=>x.open);render();document.querySelectorAll('details').forEach((x,i)=>x.open=open[i])}})
restore()
render()
