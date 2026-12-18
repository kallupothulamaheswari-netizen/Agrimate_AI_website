const chat=document.getElementById('chatMessages'),input=document.getElementById('chatInput');function addMessage(text,who,spokenLang){let el=document.createElement('div');el.className='message '+(who==='user'?'user-message':'bot-message');let avatar=document.createElement('span');avatar.className='message-avatar';avatar.textContent=who==='user'?'You':'✳';let bubble=document.createElement('div');bubble.className='bubble';let p=document.createElement('p');p.textContent=text;bubble.appendChild(p);if(who!=='user'){el.dataset.spokenLang=spokenLang||'en';let speak=document.createElement('button');speak.type='button';speak.className='chat-speak-btn';speak.setAttribute('aria-label','Speak this chatbot response');speak.title='Speak this response';speak.textContent='🔊';bubble.appendChild(speak);}el.append(avatar,bubble);chat.appendChild(el);chat.scrollTop=chat.scrollHeight;}function answer(q){let s=q.toLowerCase();if(/weather|rain|forecast/.test(s))return 'Check the Weather page for a 7-day forecast. Use rainfall probability, wind and soil moisture together before deciding when to irrigate or spray.';if(/price|market|sell|mandi/.test(s))return 'Open Market Prices to compare the sample mandi snapshot. Please verify today’s official AGMARKNET or e-NAM rates and account for transport, grading and commission before selling.';if(/soil|fertil|compost|health/.test(s))return 'Start with a soil test. Add well-decomposed organic matter where appropriate, avoid unnecessary tillage, rotate crops and use nutrients based on soil-test recommendations.';if(/irrigat|water/.test(s))return 'Check soil moisture near the active root zone and consider crop stage, soil type and upcoming rainfall. Avoid over-irrigation and use locally recommended schedules or drip irrigation where suitable.';if(/pest|insect|disease|fung/.test(s))return 'Inspect the crop regularly and identify the pest or disease before acting. Use integrated pest management: field sanitation, monitoring, resistant varieties and biological controls where suitable. Follow local agriculture-department guidance for any pesticide.';if(/crop|plant|seed|sow/.test(s))return 'Try the Smart Crop Finder with your soil, season and water availability. Then confirm the variety and sowing window with your local agriculture extension officer.';if(/profit|cost|income|earning/.test(s))return 'Use the Profit Calculator on the Farm Tools page. Enter land area, expected yield, selling price and all costs — including labour, seed, fertilizer, irrigation, transport and rent.';if(/growth|stage|harvest/.test(s))return 'Use the Crop Growth Tracker to enter your sowing date and expected duration. It estimates a stage from elapsed days; it does not diagnose crop health from photos.';if(/hello|hi|namaste|hey/.test(s))return 'Namaste! What crop are you growing, and what would you like help with today?';return 'I can help with general questions about weather, market prices, crop selection, soil health, irrigation, pest management, profit estimates and crop growth. Tell me your crop and district for a more focused discussion.';}
const chatLanguage=document.getElementById('chatLanguage');
if(chatLanguage){
 const savedChatLanguage=localStorage.getItem('agrimate-chat-language')||'auto';
 chatLanguage.value=savedChatLanguage;
 chatLanguage.addEventListener('change',()=>localStorage.setItem('agrimate-chat-language',chatLanguage.value));
}
function selectedChatLanguage(){return chatLanguage?.value||localStorage.getItem('agrimate-chat-language')||'auto';}
async function translateText(text,target,source='auto'){
 if(!text||target==='auto'||target===source)return text;
 const params=new URLSearchParams({client:'gtx',sl:source,tl:target,dt:'t',q:text});
 const response=await fetch('https://translate.googleapis.com/translate_a/single?'+params.toString());
 if(!response.ok)throw new Error('Translation service unavailable');
 const data=await response.json();
 return (data[0]||[]).map(part=>part[0]||'').join('')||text;
}
async function getDetectedLanguage(text){
 try{
  const params=new URLSearchParams({client:'gtx',sl:'auto',tl:'en',dt:'t',q:text});
  const response=await fetch('https://translate.googleapis.com/translate_a/single?'+params.toString());
  if(!response.ok)return 'en';
  const data=await response.json();
  return data[2]||'en';
 }catch(e){return 'en';}
}
async function send(q){
 if(!q.trim())return;
 const original=q.trim(),selected=selectedChatLanguage();
 addMessage(original,'user');input.value='';
 let typing=document.createElement('div');typing.className='message bot-message';
 typing.innerHTML='<span class="message-avatar">✳</span><div class="bubble typing">Preparing your answer…</div>';
 chat.appendChild(typing);chat.scrollTop=chat.scrollHeight;
 try{
  let englishQuestion=original,replyLanguage=selected;
  if(selected==='auto'){
   const detected=await getDetectedLanguage(original);
   replyLanguage=detected||'en';
   if(replyLanguage!=='en')englishQuestion=await translateText(original,'en','auto');
  }else if(selected!=='en'){
   englishQuestion=await translateText(original,'en',selected);
  }
  let reply=answer(englishQuestion);
  if(replyLanguage!=='en')reply=await translateText(reply,replyLanguage,'en');
  typing.remove();addMessage(reply,'bot',replyLanguage);
 }catch(error){
  typing.remove();
  addMessage('I could not reach the translation service. Please check your internet connection, or choose English and try again.','bot','en');
 }
}
document.getElementById('chatForm').addEventListener('submit',e=>{e.preventDefault();send(input.value);});
document.querySelectorAll('[data-prompt]').forEach(b=>b.addEventListener('click',()=>send(b.dataset.prompt)));
document.getElementById('clearChat').addEventListener('click',()=>{
 chat.innerHTML='<div class="chat-date">TODAY</div>';
 addMessage('Namaste! 👋 I’m your Agrimate AI guide. What would you like help with today?','bot','en');
});
// Speak only the selected chatbot reply.
document.addEventListener('click',e=>{
 const btn=e.target.closest('.chat-speak-btn');if(!btn)return;
 if(!('speechSynthesis' in window)){alert('Speech playback is not supported in this browser.');return;}
 if(btn.dataset.active==='true'){speechSynthesis.cancel();btn.dataset.active='false';btn.textContent='🔊';btn.title='Speak this response';return;}
 speechSynthesis.cancel();document.querySelectorAll('.chat-speak-btn').forEach(b=>{b.dataset.active='false';b.textContent='🔊';b.title='Speak this response';});
 const p=btn.closest('.bubble')?.querySelector('p');if(!p)return;
 const langRaw=btn.closest('.message')?.dataset.spokenLang||selectedChatLanguage()||'en';const lang=langRaw==='auto'?'en':langRaw;
 const utterance=new SpeechSynthesisUtterance(p.innerText);utterance.lang=lang==='te'?'te-IN':lang==='hi'?'hi-IN':'en-IN';
 const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(lang));if(voice)utterance.voice=voice;
 btn.dataset.active='true';btn.textContent='⏹';btn.title='Stop speaking';
 utterance.onend=utterance.onerror=()=>{btn.dataset.active='false';btn.textContent='🔊';btn.title='Speak this response';};speechSynthesis.speak(utterance);
});


// Voice input: dictate a question into the chat box, then review and press Send.
(function setupVoiceInput(){
 const mic=document.getElementById('voiceInput');
 const field=document.getElementById('chatInput');
 if(!mic||!field)return;
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SpeechRecognition){
   mic.title='Voice input is not supported in this browser';
   mic.addEventListener('click',()=>alert('Voice input is not available in this browser. Try the latest Google Chrome or Microsoft Edge.'));
   return;
 }
 const recognition=new SpeechRecognition();
 recognition.continuous=false;
 recognition.interimResults=true;
 let finalText='';
 recognition.onstart=()=>{
   finalText='';
   mic.classList.add('recording');
   mic.textContent='⏹️';
   mic.title='Listening… click to stop';
   field.placeholder='Listening… speak your question';
 };
 recognition.onresult=(event)=>{
   let interim='';
   for(let i=event.resultIndex;i<event.results.length;i++){
     const transcript=event.results[i][0].transcript;
     if(event.results[i].isFinal)finalText+=transcript;
     else interim+=transcript;
   }
   field.value=(finalText+' '+interim).trim();
 };
 recognition.onerror=(event)=>{
   if(event.error!=='no-speech'&&event.error!=='aborted'){
     alert('Voice input error: '+event.error+'. Please check microphone permission and try again.');
   }
 };
 recognition.onend=()=>{
   mic.classList.remove('recording');
   mic.textContent='🎙️';
   mic.title='Speak your message';
   field.placeholder='Ask your farming question…';
   field.focus();
 };
 mic.addEventListener('click',()=>{
   if(mic.classList.contains('recording')){recognition.stop();return;}
   const selectedLanguage=selectedChatLanguage();
   const recognitionLocales={'te':'te-IN','hi':'hi-IN','ta':'ta-IN','kn':'kn-IN','ml':'ml-IN','mr':'mr-IN','bn':'bn-IN','gu':'gu-IN','pa':'pa-IN','ur':'ur-IN','or':'or-IN','as':'as-IN','en':'en-IN','es':'es-ES','fr':'fr-FR','de':'de-DE','it':'it-IT','pt':'pt-PT','ru':'ru-RU','ar':'ar-SA','zh-CN':'zh-CN','ja':'ja-JP','ko':'ko-KR','id':'id-ID','th':'th-TH','vi':'vi-VN','tr':'tr-TR','sw':'sw-KE','nl':'nl-NL','pl':'pl-PL','uk':'uk-UA'};
   recognition.lang=recognitionLocales[selectedLanguage]||'en-IN';
   try{recognition.start();}catch(err){/* Ignore repeated start while browser is still initializing. */}
 });
})();
