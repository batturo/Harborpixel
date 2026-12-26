const $=s=>document.querySelector(s)
const examples=[
['Financing question','Assign a callback to the financing lead. Verify available terms first.','Thanks for asking, Alex. I can have our team check which payment options are available for this installation. When would be a good time to call?'],
['Ready to book','Prioritize a call to confirm a site visit. Check the calendar before committing.','Absolutely, Alex. Which mornings or afternoons work best for you? We’ll check the schedule and confirm a time.'],
['Budget concern','Ask the estimator to review scope and alternatives.','Thanks for letting me know, Alex. Would it help to walk through what’s included and see whether a different setup might fit your budget?'],
['Follow-up stopped','Opt-out recorded in this demo. Pending reminders cancelled. No further reply will be sent.','']]
document.querySelectorAll('.chips button').forEach((b,i)=>b.onclick=()=>{
 const [intent,task,draft]=examples[i]
 $('#choices').hidden=$('#empty').hidden=true
 $('#response').hidden=$('#result').hidden=false
 $('#response').textContent=b.textContent
 $('#intent').textContent=intent
 $('#task').textContent=task
 $('#draft').hidden=!draft
 $('#msg').value=draft
 $('#approve').disabled=false
 if(innerWidth<760) $('.right').scrollIntoView({block:'nearest'})
})
$('#msg').oninput=e=>$('#approve').disabled=!e.target.value.trim()
$('#approve').onclick=()=>{
 const reply=document.createElement('div')
 reply.className='bubble'
 reply.textContent=$('#msg').value
 $('#response').append(reply)
 $('#draft').hidden=true
 $('#intent').textContent='Reply approved · Simulation'
 $('#task').textContent='Next step saved in the sample queue. '+$('#task').textContent
}
$('#reset').onclick=()=>{
 $('#response').hidden=$('#result').hidden=true
 $('#choices').hidden=$('#empty').hidden=false
 $('#response').textContent=''
}
const money=n=>n.toLocaleString('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:2,minimumFractionDigits:0})
function calc(){
 const inputs=[...document.querySelectorAll('#inputs input')]
 const [a,m,n]=inputs.map(x=>x.valueAsNumber)
 const valid=inputs.every(x=>x.value&&x.validity.valid)
 const unit=a*m/100
 $('#profit').textContent=valid?money(unit*n):'—'
 $('#net').textContent=valid?money(unit*n-6497):'—'
 $('#breakpoint').textContent=valid?'Extra jobs needed to break even at this margin: '+Math.ceil(6497/unit):'Enter a positive job value, a margin up to 100% and a whole number of jobs.'
}
$('#inputs').oninput=calc
calc()

const form=$('#request'),send=$('#submit'),statusLine=$('#status'),fallback=$('#fallback')
let source='Direct form'
document.querySelectorAll('.audit').forEach(a=>a.onclick=()=>source=a.closest('section')?.id||a.closest('section')?.className||'Navigation')
form.onsubmit=async e=>{
 e.preventDefault()
 if(send.disabled)return
 const data=new FormData(form)
 if(data.get('_honey')) return
 const subject='HarborPixel | HVAC audit request'
 const body='Please send me times for a free audit.\nBusiness: '+data.get('Business')+'\nEmail: '+data.get('email')+'\nEstimates per month: '+(data.get('Volume')||'Unspecified')
 fallback.href='mailto:info@harborpixel.ca?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
 data.set('_subject',subject)
 data.set('_captcha','false')
 data.set('Audit button',source)
 for(const key of ['utm_source','utm_medium','utm_campaign']){
 const value=new URLSearchParams(location.search).get(key)
 if(value&&/^[a-zA-Z0-9_ .-]{1,80}$/.test(value)) data.set(key,value)
 }
 send.disabled=true
 fallback.hidden=true
 statusLine.textContent='Sending your request…'
 const ctrl=new AbortController()
 const timer=setTimeout(()=>ctrl.abort(),10000)
 try{
 const res=await fetch('https://formsubmit.co/ajax/info@harborpixel.ca',{method:'POST',headers:{Accept:'application/json'},body:data,signal:ctrl.signal})
 const out=await res.json()
 if(!res.ok||String(out.success)!=='true'||/activat/i.test(out.message||''))throw Error()
 form.reset()
 form.hidden=true
 statusLine.textContent='Thank you. Your request was submitted. Watch your inbox for an email from Rohan to arrange your call.'
 }catch{
 statusLine.textContent='We couldn’t confirm delivery. Email your request or call 416-602-0478.'
 fallback.hidden=false
 }finally{clearTimeout(timer);send.disabled=false}
}
