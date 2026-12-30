let signedName='';
const bar=$('identity'),modal=$('accessBox'),accountForm=$('accountForm');
function identity(name){
 if(bar.hasChildNodes()&&name===signedName)return;
 signedName=name;
 bar.innerHTML=name?
 '<strong>Signed in as '+esc(name)+'</strong><div class="quick"><button data-auth="rotate">Recovery code</button><button data-auth="logout">Sign out</button></div>':
 '<div><strong>Guest play · Keep this tab open during your match</strong><small>The timer keeps running if you leave. Closing a private window or clearing browser data can cost you access to guest progress.</small></div><div class="quick"><button data-auth="login">Sign in</button><button class="primary" data-auth="register">Create account</button></div>'
}
function openAccount(mode){
 const create=mode==='register',reset=mode==='reset',rotate=mode==='rotate';
 accountForm.reset();
 accountForm.dataset.mode=mode;
 $('authTitle').textContent=$('authSubmit').textContent=({register:'Create account',login:'Sign in',reset:'Reset password',rotate:'Get a new recovery code'})[mode];
 $('authHelp').textContent={
  register:'Keep your guest progress. Pick a private username without your real name. You’ll receive a recovery code to save.',
  login:'Guest scores on this device stay separate. Sign out after using a shared device.',
  reset:'Enter your username and saved code. A reset signs you out everywhere and gives you a new code. Without your code or password, we cannot restore access.',
  rotate:'Enter your current password. Your previous recovery code will stop working immediately.'
 }[mode];
 $('authUser').readOnly=rotate;
 if(rotate)$('authUser').value=signedName;
 $('passwordTitle').textContent=reset?'New password':rotate?'Current password':'Password';
 $('authPass').autocomplete=create||reset?'new-password':'current-password';
 $('authConfirm').hidden=!(create||reset);
 $('repeatPass').required=create||reset;
 $('resetField').hidden=!reset;
 $('resetCode').required=reset;
 $('forgot').hidden=mode!=='login';
 $('authError').textContent='';
 $('authSwitch').hidden=rotate;
 $('authSwitch').textContent=mode==='login'?'New here? Create account':'Back to sign in';
 if(!modal.open)modal.showModal();
 $(rotate?'authPass':'authUser').focus()
}
function showSecret(data,action){
 accountForm.reset();
 accountForm.hidden=true;
 $('saveCode').hidden=false;
 $('accessBox').setAttribute('aria-labelledby','codeInfo');
 $('secretCode').textContent=data.code;
 $('codeInfo').textContent=(action==='reset'?'Password changed. Sign in again after saving this code. ':'')+'Username · '+data.username+'. This single-use code is shown only once.';
 $('copySecret').onclick=async()=>{
  try{await navigator.clipboard.writeText(data.code);$('copySecret').textContent='Copied'}
  catch{$('copySecret').textContent='Select the code above to copy it'}
 };
 $('savedSecret').onclick=()=>{
  $('secretCode').textContent='';
  location.replace(location.pathname+'#home');location.reload()
 };
 modal.oncancel=e=>e.preventDefault();
 if(!modal.open)modal.showModal();
 $('savedSecret').focus()
}
$('forgot').onclick=()=>openAccount('reset');
async function changeAccount(action){
 const button=action==='logout'?bar.querySelector('[data-auth=logout]'):$('authSubmit');
 button.disabled=true;
 try{
  const body={action,guest};
  if(action!=='logout'){
   body.username=$('authUser').value.trim();
   body.password=$('authPass').value;
   if(action==='reset')body.code=$('resetCode').value.trim();
   if(['register','reset'].includes(action)&&body.password!==$('repeatPass').value)throw Error('The passwords do not match.')
  }
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await res.json();
  if(!res.ok)throw Error(data.error||'Please retry.');
  if(action==='register')storage.setItem('scholarGuest',crypto.randomUUID());
  if(action==='rotate')return showSecret(data,action);
  storage.setItem('recent','');
  try{
   for(const key of Object.keys(localStorage))if(key.startsWith('room:'))localStorage.removeItem(key)
  }catch{}
  storage.setItem('scholarSwitch',crypto.randomUUID());
  if(data.code)return showSecret(data,action);
  location.replace(location.pathname+'#home');location.reload()
 }catch(e){
  button.disabled=false;
  if(action==='logout')toast(e.message);else $('authError').textContent=e.message
 }
}
bar.onclick=e=>{
 const action=e.target.dataset.auth;
 if(!action)return;
 if(action!=='rotate'&&state&&state.stage!=='results'&&!confirm('Changing profiles will remove the room key from this device. Leave this round?'))return;
 if(action==='logout')changeAccount(action);else openAccount(action)
};
$('authSwitch').onclick=()=>openAccount(accountForm.dataset.mode==='login'?'register':'login');
$('cancelAuth').onclick=()=>modal.close();
modal.onclose=()=>accountForm.reset();
accountForm.onsubmit=e=>{e.preventDefault();changeAccount(accountForm.dataset.mode)};
window.addEventListener('storage',e=>{if(e.key==='scholarSwitch')location.reload()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
