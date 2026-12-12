import { chromium } from '@playwright/test'
const S='/private/tmp/claude-501/s/693432196452/scratchpad/'
const b=await chromium.launch()
for (const [n,w] of [['d',1200],['t',768],['p',390],['s',320]]) {
  const p=await (await b.newContext({viewport:{width:w,height:800}})).newPage()
  for (const [k,u] of [['home','/'],['kids','/?category=children']]) { await p.goto('http://localhost:4555'+u); await p.waitForTimeout(2200); await p.screenshot({path:S+n+'-'+k+'.png'}); console.log(n,k,await p.evaluate(()=>document.body.scrollHeight)) }
}
await b.close()
