package org.marsevents

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Rule
import org.junit.Test
import org.junit.Assert.*
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

class OfflineV2Test {
 @get:Rule val ui=createAndroidComposeRule<MainActivity>()
 private val activity:MainActivity get(){var a:MainActivity?=null;ui.activityRule.scenario.onActivity{a=it};return checkNotNull(a)}
 private fun js(code:String):String{var r="";val l=CountDownLatch(1);InstrumentationRegistry.getInstrumentation().runOnMainSync{activity.web.evaluateJavascript(code){r=it;l.countDown()}};assertTrue("JavaScript callback timed out",l.await(30,TimeUnit.SECONDS));return r}
 private fun ready(){ui.waitUntil(120000){activity.toolReady};ui.waitUntil(120000){runCatching{js("typeof MARS!=='undefined' && MARS && typeof mnRedraw==='function' && document.readyState==='complete'")}.getOrDefault("false")=="true"}}
 @Test fun offlineMarsNavigationPlaybackAndWeather(){
  ready()
  assertEquals("[]",js("window.__localErrors"))
  assertEquals("true",js("location.host==='marseventsv2.local' && MARS && !!TEX.m && EV.some(e=>e.f==='SYR')"))
  assertEquals("true",js("document.getElementById('mnCv').width>0 && Number.isFinite(mGeo(Date.now()).CM)"))
  js("document.getElementById('mnSl').value=350;document.getElementById('mnSl').dispatchEvent(new Event('input',{bubbles:true}));window.beforePlay=document.getElementById('mnSl').value;document.getElementById('mnPlay').click()")
  Thread.sleep(2200)
  assertEquals("true",js("document.getElementById('mnSl').value!==beforePlay"))
  js("document.getElementById('mnStop').click();document.getElementById('mnMag').click()")
  assertEquals("true",js("MMAG"))
  ui.onNodeWithText("Events",useUnmergedTree=true).performClick()
  ui.waitUntil(30000){js("window.jupiterSection==='calendar'")=="true"}
  assertEquals("true",js("getComputedStyle(document.getElementById('sec-ce-soir')).display==='none' && shown.length>0"))
  ui.onNodeWithText("Event list",useUnmergedTree=true).performClick()
  ui.waitUntil(30000){js("window.jupiterSection==='list'")=="true"}
  ui.onNodeWithText("Weather",useUnmergedTree=true).performClick()
  ui.waitUntil(30000){js("window.jupiterSection==='forecast'")=="true"}
  assertEquals("true",js("document.querySelector('#jupiterForecastDashboard .jd-empty')!==null"))
  // Synthetic forecast exists only in this dedicated emulator process, never on a real phone.
  js("WXM={};WXM[WXMOD]={k:wxKey(),ft:Date.now(),id:'ecmwf_ifs025',h:Array.from({length:48},(_,i)=>[Math.floor(Date.now()/3600000)*3600000+i*3600000,40,20,30,40,25,10,0,85,3,5,12+i/10,10])};renderWx()")
  ui.waitUntil(30000){js("document.querySelectorAll('#jupiterForecastDashboard canvas').length===5")=="true"}
  assertEquals("true",js("Array.from(document.querySelectorAll('#jupiterForecastDashboard canvas')).every(c=>+c.dataset.points>0&&c.width>0)"))
  assertEquals("true",js("document.querySelectorAll('.jd-hour-row').length>1"))
  ui.onNodeWithText("Settings",useUnmergedTree=true).performClick()
  ui.waitUntil(30000){js("window.jupiterSection==='controls'")=="true"}
  assertEquals("true",js("document.querySelector('#sec-reglages #sitePanel')!==null && document.querySelector('#sec-reglages #fltPanel')!==null"))
  js("SITE={name:'Emulator test site',lat:37.98,lon:23.72,tz:'Europe/Athens',cc:'GR'};saveSite()")
  ui.waitUntil(10000){activity.getSharedPreferences("mars_v2",0).getString("zone","")=="Europe/Athens"}
  ui.onNodeWithText("Atlas",useUnmergedTree=true).performClick()
  ui.waitUntil(30000){ui.onAllNodesWithText("Science library").fetchSemanticsNodes().isNotEmpty()}
  ui.onNodeWithText("Tonight",useUnmergedTree=true).performClick()
  ui.waitUntil(30000){js("window.jupiterSection==='tonight'")=="true"}
  assertEquals("[]",js("window.__localErrors"))
 }
}
