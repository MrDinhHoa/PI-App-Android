// Giữ dữ liệu đang dùng ở beHocVui.*. Mỗi tài khoản khác có vùng lưu riêng trên máy.
// store.active là chủ của vùng dữ liệu cũ. Danh tính đang đăng nhập được giữ riêng từng thẻ.
(function () {
  const KEY='bhvProfiles.v1', SESSION='bhvSignIn.v1';
  const AVATARS=['🐻','🐰','🐱','🐶','🦊','🐼','🐯','🐸','🐵','🦄'];
  const read=()=>JSON.parse(localStorage.getItem(KEY));
  let store, session;
  try {store=read();session=JSON.parse(sessionStorage.getItem(SESSION))}catch{}
  if(!store?.list?.length){
    store={active:'p1',list:[{id:'p1',name:'Bé',avatar:AVATARS[0]}],snapshots:{}};
    try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}
  }
  store.snapshots ||= {};
  const hasAccounts=()=>store.list.some(p=>p.auth);
  const user=hasAccounts()
    ? store.list.find(p=>p.auth && p.id===session?.id && p.auth.salt===session?.version)
    : store.list.find(p=>p.id===store.active);
  const view=p=>p && ({id:p.id,name:p.name,avatar:p.avatar,protected:!!p.auth});
  const prefix=id=>id===store.active?'':'bhvData.'+id+':';
  const keys=id=>Object.keys(localStorage).filter(k=>k.startsWith(prefix(id)+'beHocVui.')).map(k=>k.slice(prefix(id).length));
  const snapshot=id=>Object.fromEntries(keys(id).map(k=>[k,localStorage.getItem(prefix(id)+k)]));
  function restore(id,items){
    for(const [k,v] of Object.entries(items||{})){
      if(k.startsWith('beHocVui.') && typeof v==='string')localStorage.setItem(prefix(id)+k,v);
    }
  }
  function commit(next){localStorage.setItem(KEY,JSON.stringify(next));store=next}
  const storage={
    keys:()=>user?keys(user.id):[],
    getItem:k=>user?localStorage.getItem(prefix(user.id)+k):null,
    setItem(k,v){if(user&&!api.switching)localStorage.setItem(prefix(user.id)+k,v)},
    removeItem(k){if(user&&!api.switching)localStorage.removeItem(prefix(user.id)+k)}
  };
  const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)));
  async function verifier(pin,salt){
    if(!/^\d{4}$/.test(pin))throw new Error('Nhập đủ 4 số nhé.');
    if(!window.crypto?.subtle)throw new Error('Hãy dùng trang HTTPS của Pi để đặt mã PIN.');
    const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
    return encode(await crypto.subtle.deriveBits({
      name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:Uint8Array.from(atob(salt),c=>c.charCodeAt(0))
    },key,256));
  }
  function reload(p){
    if(p)sessionStorage.setItem(SESSION,JSON.stringify({id:p.id,version:p.auth.salt}));
    else sessionStorage.removeItem(SESSION);
    api.switching=true;
    location.reload();
  }
  async function verify(id,pin){
    const p=read()?.list.find(x=>x.id===id);
    if(!p?.auth)throw new Error('Hồ sơ đã thay đổi. Hãy mở lại app.');
    const key='bhvWait.'+id;
    const fail=JSON.parse(localStorage.getItem(key))||{tries:0,until:0};
    if(Date.now()<fail.until)throw new Error('Hãy chờ '+Math.ceil((fail.until-Date.now())/1000)+' giây rồi thử lại.');
    if(await verifier(pin,p.auth.salt)!==p.auth.hash){
      fail.tries++;
      if(fail.tries>=5){fail.until=Date.now()+30000;fail.tries=0}
      localStorage.setItem(key,JSON.stringify(fail));
      throw new Error(fail.tries?'Mã PIN chưa đúng. Con thử lại nhé!':'Hãy chờ 30 giây rồi thử lại.');
    }
    localStorage.removeItem(key);
    return p;
  }
  const api={
    AVATARS,storage,switching:false,locked:!user,
    get list(){return store.list.map(view)},
    get activeId(){return user?.id},
    current(){return view(store.list.find(p=>p.id===user?.id))},
    async login(id,pin){reload(await verify(id,pin))},
    logout(){reload(null)},
    async register(id,name,avatar,pin,oldPin){
      name=name.trim().normalize('NFC');
      if(!name||name.length>20)throw new Error('Nhập tên từ 1 đến 20 ký tự.');
      if(oldPin!==undefined)await verify(id,oldPin);
      const salt=encode(crypto.getRandomValues(new Uint8Array(16)));
      const hash=await verifier(pin,salt);
      const next=read()||store;
      if(next.list.some(p=>p.id!==id&&p.name.toLowerCase()===name.toLowerCase()))
        throw new Error('Tên này đã có rồi. Hãy chọn tên khác nhé.');
      let p=next.list.find(x=>x.id===id);
      if(id&&(!p||(p.auth&&(oldPin===undefined||p.id!==user?.id||p.auth.salt!==session?.version))))
        throw new Error('Hồ sơ đã thay đổi. Hãy mở lại app.');
      if(!id){p={id:'p'+encode(crypto.getRandomValues(new Uint8Array(15))).replace(/[^a-zA-Z0-9]/g,'')};next.list.push(p)}
      Object.assign(p,{name,avatar,auth:{salt,hash}});
      if(next.snapshots?.[p.id]){
        restore(p.id,next.snapshots[p.id]);
        delete next.snapshots[p.id];
      }
      commit(next);
      reload(p);
    },
    switchTo(id){window.accounts.open(id)},
    update(id,changes){
      const next=read(),p=next.list.find(x=>x.id===id);
      if(!p||id!==user?.id)return;
      const name=changes.name?.trim().slice(0,20);
      if(name&&next.list.some(x=>x.id!==id&&x.name.toLowerCase()===name.toLowerCase())){
        alert('Tên này đã có rồi. Hãy chọn tên khác nhé.');return;
      }
      if(name)p.name=name;
      if(changes.avatar)p.avatar=changes.avatar;
      commit(next);api.renderBadge();
    },
    async remove(id,pin){
      if(id===user?.id||!user)return false;
      if(store.list.find(p=>p.id===id)?.auth)await verify(id,pin);
      const next=read(),data=keys(id).map(k=>prefix(id)+k);
      next.list=next.list.filter(p=>p.id!==id);
      delete next.snapshots[id];
      commit(next);
      data.forEach(k=>localStorage.removeItem(k));
      return true;
    },
    exportAll(){
      const list=(hasAccounts()?[api.current()]:api.list).map(({id,name,avatar})=>({id,name,avatar}));
      return {app:'beHocVui',format:1,exportedAt:new Date().toISOString(),active:user.id,list,
        data:Object.fromEntries(list.map(p=>[p.id,store.snapshots[p.id]||snapshot(p.id)]))};
    },
    importAll(obj){
      if(!user||obj?.app!=='beHocVui'||!Array.isArray(obj.list)||!obj.list.length||!obj.data)
        throw new Error('File không phải bản sao lưu của Bé Học Vui.');
      const list=obj.list.map(p=>({id:String(p.id),name:String(p.name||'Bé').slice(0,20),avatar:String(p.avatar||'🐻')}));
      if(list.some(p=>!/^p[a-z0-9]+$/i.test(p.id)||!Object.hasOwn(obj.data,p.id))||new Set(list.map(p=>p.id)).size!==list.length)
        throw new Error('Hồ sơ trong bản sao không hợp lệ.');
      const from=list.find(p=>p.id===(hasAccounts()?user.id:obj.active))||list[0];
      if(hasAccounts()&&list.length>1&&from.id!==user.id)throw new Error('Hãy dùng bản sao riêng của bé này.');
      const prev=snapshot(user.id);
      api.switching=true;
      try{
        keys(user.id).forEach(k=>localStorage.removeItem(prefix(user.id)+k));
        restore(user.id,obj.data[from.id]);
        if(!hasAccounts()){
          const snapshots=Object.fromEntries(list.filter(p=>p!==from).map(p=>[p.id,obj.data[p.id]]));
          commit({active:from.id,list,snapshots});
        }
      }catch(e){
        keys(user.id).forEach(k=>localStorage.removeItem(prefix(user.id)+k));
        restore(user.id,prev);api.switching=false;throw e;
      }
      location.reload();
    },
    renderBadge(){window.accounts?.renderBadge()}
  };
  window.profiles=api;
  if(!user)document.body.classList.add('account-locked');
  window.addEventListener('storage',e=>{
    if(e.key!==KEY)return;
    const next=read();
    if(!next||(user&&(!next.list.some(p=>p.id===user.id&&p.auth?.salt===user.auth?.salt)||
        (!user.auth&&next.list.some(p=>p.auth))))){reload(null);return}
    store=next;
    if(!user)window.accounts?.open();
  });
})();
