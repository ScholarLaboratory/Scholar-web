let signedName='';
const bar=$('identity'),modal=$('accessBox'),accountForm=$('accountForm');
function identity(name){
 if(bar.hasChildNodes()&&name===signedName)return;
 signedName=name;
 bar.innerHTML=name?
 '<strong>Signed in as '+esc(name)+'</strong><button data-auth="logout">Sign out</button>':
 '<span>Playing as a guest</span><div class="quick"><button data-auth="login">Sign in</button><button class="primary" data-auth="register">Create account</button></div>'
}
function openAccount(mode){
 const create=mode==='register';
 accountForm.reset();
 accountForm.dataset.mode=mode;
 $('authTitle').textContent=$('authSubmit').textContent=create?'Create account':'Sign in';
 $('authHelp').textContent=create?'Your guest scores and progress will stay with this account. Choose a private username without your real name. Save your password safely. Password resets are not available yet.':'Your saved progress will open here. Guest scores on this device stay separate. Sign out when you finish on a shared device.';
 $('authPass').autocomplete=create?'new-password':'current-password';
 $('authConfirm').hidden=!create;
 $('repeatPass').required=create;
 $('authError').textContent='';
 $('authSwitch').textContent=create?'Already registered? Sign in':'New here? Create account';
 if(!modal.open)modal.showModal();
 $('authUser').focus()
}
async function changeAccount(action){
 const button=action==='logout'?bar.querySelector('button'):$('authSubmit');
 button.disabled=true;
 try{
  const body={action,guest};
  if(action!=='logout'){
   body.username=$('authUser').value.trim();
   body.password=$('authPass').value;
   if(action==='register'&&body.password!==$('repeatPass').value)throw Error('The passwords do not match.')
  }
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await res.json();
  if(!res.ok)throw Error(data.error||'Please retry.');
  if(action==='register')storage.setItem('scholarGuest',crypto.randomUUID());
  storage.setItem('recent','');
  try{
   for(const key of Object.keys(localStorage))if(key.startsWith('room:'))localStorage.removeItem(key)
  }catch{}
  storage.setItem('scholarSwitch',crypto.randomUUID());
  location.replace(location.pathname+'#home');location.reload()
 }catch(e){
  button.disabled=false;
  if(action==='logout')toast(e.message);else $('authError').textContent=e.message
 }
}
bar.onclick=e=>{
 const action=e.target.dataset.auth;
 if(!action)return;
 if(state&&state.stage!=='results'&&!confirm('Changing profiles will remove the room key from this device. Leave this round?'))return;
 if(action==='logout')changeAccount(action);else openAccount(action)
};
$('authSwitch').onclick=()=>openAccount(accountForm.dataset.mode==='login'?'register':'login');
$('cancelAuth').onclick=()=>modal.close();
modal.onclose=()=>accountForm.reset();
accountForm.onsubmit=e=>{e.preventDefault();changeAccount(accountForm.dataset.mode)};
window.addEventListener('storage',e=>{if(e.key==='scholarSwitch')location.reload()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
