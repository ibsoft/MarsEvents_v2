import json,time,subprocess,urllib.request,websocket
from pathlib import Path
adb=['/home/ioannisb/Android/Sdk/platform-tools/adb','-s','emulator-5580']
def shell(*a):return subprocess.check_output(adb+list(a),text=True).strip()
def connect():
 for _ in range(40):
  try:
   pid=shell('shell','pidof','org.marsevents.v2');shell('forward','tcp:9230','localabstract:webview_devtools_remote_'+pid)
   pages=json.load(urllib.request.urlopen('http://127.0.0.1:9230/json',timeout=2))
   page=next(x for x in pages if 'marseventsv2.local' in x.get('url',''))
   return websocket.create_connection(page['webSocketDebuggerUrl'],suppress_origin=True,timeout=10)
  except Exception:time.sleep(.5)
 raise RuntimeError('WebView not ready')
w=connect()
def js(e):
 w.send(json.dumps({'id':1,'method':'Runtime.evaluate','params':{'expression':e,'returnByValue':True}}))
 while True:
  r=json.loads(w.recv())
  if r.get('id')==1:
   assert 'exceptionDetails' not in r.get('result',{}),r
   return r['result']['result'].get('value')
def ready():
 for _ in range(100):
  if js("document.readyState==='complete' && typeof marsCampaignValid==='function' && !!document.getElementById('campaignRefresh')"):return
  time.sleep(.5)
 raise RuntimeError('Page did not initialize')
ready()
assert js("!COMEA && !localStorage.getItem('marsCampaignV1')"),'Expected fresh campaign cache'
assert js("getComputedStyle(document.getElementById('campPanel')).display!=='none'")
assert js("!performance.getEntriesByType('resource').some(r=>r.name.endsWith('/campaign'))")
js("document.getElementById('campaignRefresh').click()")
for _ in range(100):
 if js("!!localStorage.getItem('marsCampaignV1')"):break
 time.sleep(.5)
assert js("!!COMEA && marsCampaignValid(COMEA)"),'Live refresh did not produce valid data'
js("document.getElementById('campPanel').scrollIntoView({block:'start'})")
count=js("document.querySelectorAll('#bullBox li[data-k]').length")
assert count>0
js("document.querySelectorAll('#bullBox li[data-k]')[1].click()")
assert js("bullSel===document.querySelectorAll('#bullBox li[data-k]')[1].dataset.k")
assert js("document.getElementById('bullCv').width>0 && getComputedStyle(document.getElementById('bullCv')).display!=='none'")
js("document.querySelectorAll('#bullBox .cmGo')[1].click()")
assert js("document.getElementById('mnDate').value===document.querySelectorAll('#bullBox li[data-k]')[1].dataset.k")
cache=js("localStorage.getItem('marsCampaignV1')")
w.close()
try:
 shell('shell','svc','wifi','disable');shell('shell','svc','data','disable')
 shell('shell','am','force-stop','org.marsevents.v2');shell('shell','am','start','-n','org.marsevents.v2/org.marsevents.MainActivity')
 time.sleep(8);w=connect();ready()
 assert js("localStorage.getItem('marsCampaignV1')")==cache
 assert js("document.querySelectorAll('#bullBox li[data-k]').length")==count
 assert js("document.getElementById('bullCv').width>0")
 js("document.getElementById('campaignRefresh').click()")
 time.sleep(1)
 assert js("localStorage.getItem('marsCampaignV1')")==cache
 assert js("__localErrors.length===0")
 result={'calendar_days':count,'live_refresh':True,'day_selection_and_open_night':True,'offline_restart_calendar_and_map':True,'failed_offline_refresh_keeps_cache':True,'automatic_campaign_requests':False,'errors':js('__localErrors')}
 Path('docs/test-results/campaign/emulator.json').write_text(json.dumps(result,indent=2)+'\n');print(result)
finally:
 shell('shell','svc','wifi','enable');shell('shell','svc','data','enable')
 w.close()
