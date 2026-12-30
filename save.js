const Save={exists(){try{return!!localStorage.getItem(KEY)}catch(e){return false}},
save(manual){try{localStorage.setItem(KEY,JSON.stringify(S));if(manual){S.saves++;localStorage.setItem(KEY,JSON.stringify(S))}return true}catch(e){return false}},
load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(!s)return false;S=Object.assign(newState(),s);Prefs.apply();return true}catch(e){return false}},
reset(){S=newState();Prefs.apply();try{localStorage.removeItem(KEY)}catch(e){}}};
