(() => {
  const pr=window.profiles;
  const dialog=document.getElementById('accountDialog');
  const btn=document.getElementById('accountBtn');
  const art=['bear','rabbit-face','cat-face','dog-face','fox','panda','tiger-face','frog','monkey-face','unicorn'];
  const node=(tag,cls,text)=>{
    const el=document.createElement(tag);
    el.className=cls;
    if(text!==undefined)el.textContent=text;
    return el;
  };
  function picture(icon){
    const img=node('img','ac-avatar');
    img.alt=icon;
    img.src='icons/pi26/'+(art[pr.AVATARS.indexOf(icon)]||'bear')+'.png';
    return img;
  }
  function button(cls,text,action){
    const b=node('button',cls,text);
    b.type='button';
    b.addEventListener('click',action);
    return b;
  }
  function renderBadge(){
    const p=pr.current();
    const label=node('span','ac-badge-text');
    label.append(node('small','','Bé Học Vui'),node('strong','',p?.protected?p.name:'Đăng nhập'));
    btn.replaceChildren(picture(p?.avatar),label,node('span','ac-arrow','⌄'));
    btn.title=p?.protected?'Đổi tài khoản hoặc đăng xuất':'Đăng nhập và lưu tiến độ';
  }
  const close=()=>{if(!pr.locked)dialog.close()};
  dialog.addEventListener('cancel',e=>{if(pr.locked)e.preventDefault()});
  dialog.addEventListener('close',()=>dialog.replaceChildren());
  function page(title,subtitle,back){
    dialog.replaceChildren();
    if(!pr.locked){
      const x=button('ac-close','×',close);
      x.setAttribute('aria-label','Đóng');
      dialog.appendChild(x);
    }
    if(back)dialog.appendChild(button('ac-back','‹ Quay lại',()=>open()));
    const headline=node('h2','ac-title',title);
    headline.id='acTitle';
    dialog.append(headline,node('p','ac-note',subtitle));
    dialog.scrollTop=0;
  }
  function open(id,mode){
    window.kidsAudio?.stopAll();
    if(!dialog.open)dialog.showModal();
    if(mode==='new')return form(null,'register');
    if(id){
      const p=pr.list.find(x=>x.id===id);
      if(p)return form(p,mode||(p.protected?'login':'register'));
    }
    const active=pr.current();
    page('Hôm nay ai học?', 'Chọn ảnh của con. Tiến độ được lưu riêng trên máy này.');
    const grid=node('div','ac-list');
    for(const p of pr.list){
      const here=active?.id===p.id && p.protected;
      const b=button('ac-profile'+(here?' here':''),'',()=>here?close():open(p.id));
      b.dataset.id=p.id;
      b.append(picture(p.avatar),node('strong','',p.name),node('small','',here?'Đang học':p.protected?'Nhập PIN':'Đặt PIN · Giữ tiến độ'));
      grid.appendChild(b);
    }
    const add=button('ac-profile ac-add','',()=>open(null,'new'));
    add.id='acAdd';
    add.append(node('span','ac-plus','+'),node('strong','','Thêm tài khoản'),node('small','','Bắt đầu từ đầu'));
    grid.appendChild(add);dialog.appendChild(grid);
    if(active?.protected){
      const actions=node('div','ac-actions');
      const logout=button('ac-action primary','Đăng xuất',()=>pr.logout());
      logout.id='acLogout';
      actions.append(button('ac-action','Đổi mã PIN',()=>form(active,'change')),logout);
      dialog.append(actions);
    }
  }
  function form(profile,mode){
    const creating=mode==='register',change=mode==='change',deleting=mode==='delete';
    page(creating?(profile?'Đặt mã PIN':'Tạo tài khoản'):change?'Đổi mã PIN':deleting?'Xóa tài khoản':'Chào '+profile.name+'!',
      creating?(profile?'Giữ nguyên bài đã học, sao và chìa khóa của bé.':'Tài khoản mới có tiến độ riêng trên máy này.'):
      change?'Nhập mã hiện tại rồi chọn 4 số mới.':deleting?'Nhập mã của '+profile.name+' để xóa hồ sơ và toàn bộ tiến độ.':'Nhập mã PIN của con để học tiếp.',true);
    const form=node('form','ac-form');
    let avatar=profile?.avatar||pr.AVATARS[pr.list.length%pr.AVATARS.length];
    if(creating){
      const avatars=node('div','ac-avatars');
      for(const icon of pr.AVATARS){
        const b=button('ac-face','',()=>{
          avatar=icon;
          for(const item of avatars.children)item.setAttribute('aria-pressed',String(item===b));
        });
        b.setAttribute('aria-pressed',String(avatar===icon));
        b.appendChild(picture(icon));avatars.appendChild(b);
      }
      form.append(avatars);
    }else form.appendChild(picture(avatar));
    const fields=node('div','ac-fields');
    function input(label,id,isPin=true){
      const l=node('label','',label),el=node('input','');
      el.name=id;el.id='ac-'+id;el.required=true;
      el.type=isPin?'password':'text';el.maxLength=isPin?4:20;
      el.autocomplete='off';
      if(isPin){
        el.inputMode='numeric';el.pattern='[0-9]{4}';el.placeholder='• • • •';
        el.addEventListener('input',()=>el.value=el.value.replace(/\D/g,'').slice(0,4));
      }
      l.appendChild(el);fields.appendChild(l);return el;
    }
    const name=creating?input('Tên bé','name',false):null;
    if(name)name.value=profile?.name||'';
    const current=change?input('PIN hiện tại','current'):null;
    const pin=input(change?'PIN mới':'Mã PIN · 4 số','pin');
    const confirm=creating||change?input('Nhập lại PIN','confirm'):null;
    const err=node('div','ac-error');
    err.setAttribute('role','alert');
    const submit=node('button','ac-action primary',deleting?'Xóa hồ sơ':change?'Lưu mã mới':creating?'Lưu và vào học':'Vào học');
    submit.type='submit';
    form.append(fields,err,submit);
    if(creating || change)form.appendChild(node('p','ac-note','Bố mẹ nhớ lưu mã PIN. Tài khoản chỉ dùng trên trình duyệt này.'));
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(submit.disabled)return;
      if(confirm && pin.value!==confirm.value){err.textContent='Hai mã PIN chưa khớp.';confirm.select();return}
      submit.disabled=true;err.textContent='';
      try{
        if(deleting){
          if(await pr.remove(profile.id,pin.value)){dialog.close();location.reload()}
        }else if(creating||change){
          await pr.register(profile?.id,name?.value||(!creating?profile.name:''),avatar,pin.value,current?.value);
        }else await pr.login(profile.id,pin.value);
      }catch(error){
        err.textContent=error instanceof DOMException?'Không lưu được. Hãy kiểm tra bộ nhớ của máy.':error.message;
        submit.disabled=false;
        (current||pin).select();
      }
    });
    dialog.appendChild(form);
    (name||current||pin).focus({preventScroll:true});
  }
  btn.addEventListener('click',()=>open());
  window.accounts={open,renderBadge};
  renderBadge();
  if(pr.locked) open();
})();
