const SUPABASE_URL = "https://fliwtceujqzprrncjpax.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsaXd0Y2V1anF6cHJybmNqcGF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxOTMxNTUsImV4cCI6MjExMjc2OTE1NX0.1gtaj0b8qSuLExEbIOFSl4oDIIwdt5cQTpbvOaa9Vnc";
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/creer-commande`;
const tastes = ["Fraise","Pastèque","Mangue","Pêche","Raisin","Menthe"];
const quantities = Object.fromEntries(tastes.map(t => [t, 0]));
const flavors = document.querySelector("#flavors");
const form = document.querySelector("#order-form");
const feedback = document.querySelector("#feedback");
const submit = document.querySelector("#submit");

function renderFlavors(){
  flavors.innerHTML = "";
  for (const taste of tastes) {
    const card = document.createElement("div");
    card.className = "flavor";
    const name = document.createElement("strong");
    name.textContent = taste;
    const controls = document.createElement("div");
    controls.className = "qty";
    const minus = document.createElement("button");
    minus.type = "button"; minus.textContent = "−"; minus.setAttribute("aria-label",`Retirer ${taste}`);
    const count = document.createElement("output"); count.textContent = quantities[taste];
    const plus = document.createElement("button");
    plus.type = "button"; plus.textContent = "+"; plus.setAttribute("aria-label",`Ajouter ${taste}`);
    minus.addEventListener("click",()=>{quantities[taste]=Math.max(0,quantities[taste]-1);count.textContent=quantities[taste]});
    plus.addEventListener("click",()=>{quantities[taste]=Math.min(99,quantities[taste]+1);count.textContent=quantities[taste]});
    controls.append(minus,count,plus); card.append(name,controls); flavors.append(card);
  }
}
renderFlavors();

const timeSelect = document.querySelector("#heure");
for(let hour=16;hour<=21;hour++){
  for(const minute of ["00","30"]){
    const value=`${String(hour).padStart(2,"0")}:${minute}`;
    const option=document.createElement("option");option.value=value;option.textContent=value;timeSelect.append(option);
  }
}

form.addEventListener("submit", async (event)=>{
  event.preventDefault();
  feedback.className="feedback"; feedback.textContent="";
  const items=tastes.filter(t=>quantities[t]>0).map(t=>({gout:t,quantite:quantities[t]}));
  if(!items.length){feedback.classList.add("error");feedback.textContent="Choisis au moins un goût.";return;}
  const values=Object.fromEntries(new FormData(form));
  submit.disabled=true;submit.textContent="Envoi en cours…";
  try{
    const response=await fetch(FUNCTION_URL,{
      method:"POST",
      headers:{"Content-Type":"application/json","apikey":SUPABASE_ANON_KEY,"Authorization":`Bearer ${SUPABASE_ANON_KEY}`},
      body:JSON.stringify({...values,items})
    });
    const result=await response.json();
    if(!response.ok) throw new Error(result.error||"La commande n'a pas pu être envoyée.");
    feedback.classList.add("success");
    feedback.textContent=`Commande envoyée ! Ton numéro de commande est : ${result.numero_commande}.`;
    form.reset();for(const t of tastes)quantities[t]=0;renderFlavors();
  }catch(error){feedback.classList.add("error");feedback.textContent=error.message||"Erreur de connexion. Réessaie."}
  finally{submit.disabled=false;submit.innerHTML='Envoyer ma commande <span>→</span>';}
});
