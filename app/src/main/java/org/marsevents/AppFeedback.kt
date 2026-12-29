package org.marsevents

import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.widget.Toast
import androidx.activity.ComponentActivity

/** One native toast channel for transient feedback in both the native and local-web screens. */
internal object AppFeedback {
 private val main=Handler(Looper.getMainLooper())
 private var current:Toast?=null
 @Volatile internal var lastMessage:String="";private set
 fun text(context:Context,en:String,el:String):String {
  val language=AppLanguage.selected(context).ifBlank{context.resources.configuration.locales[0].language}
  return if(language=="el")el else Languages.text(context,en,language)
 }
 fun show(context:Context,en:String,el:String=en){
  val app=context.applicationContext
  val message=text(app,en,el).take(240)
  main.post{lastMessage=message;current?.cancel();current=Toast.makeText(app,message,Toast.LENGTH_LONG);current!!.show()}
 }
 fun status(context:Context,message:String){show(context,message,message)}
 fun online(context:Context):Boolean{
  val cm=context.getSystemService(ConnectivityManager::class.java)
  val caps=cm.getNetworkCapabilities(cm.activeNetwork)
  return caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)==true && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
 }
 fun requireOnline(context:Context):Boolean{
  if(online(context))return true
  offline(context);return false
 }
 fun offline(context:Context)=show(context,"You’re offline. Astronomy and saved forecasts still work.","Είστε εκτός σύνδεσης. Αστρονομία και αποθηκευμένες προγνώσεις λειτουργούν.")
 fun openLink(context:Context,url:String){
  if(!requireOnline(context))return
  runCatching{context.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse(url)))}
   .onSuccess{show(context,"Opening browser…","Άνοιγμα προγράμματος περιήγησης…")}
   .onFailure{show(context,"No app can open this link.","Δεν υπάρχει εφαρμογή για αυτόν τον σύνδεσμο.")}
 }
}
internal class ConnectivityWatcher(private val context:Context){
 private val cm=context.getSystemService(ConnectivityManager::class.java)
 private val main=Handler(Looper.getMainLooper())
 private var active=false
 private var previous=true
 private val check=Runnable{if(active){val now=AppFeedback.online(context);if(now!=previous){previous=now;if(now)AppFeedback.show(context,"Connection restored.","Η σύνδεση αποκαταστάθηκε.")else AppFeedback.offline(context)}}}
 private fun changed(){main.removeCallbacks(check);main.postDelayed(check,600)}
 private val callback=object:ConnectivityManager.NetworkCallback(){
  override fun onAvailable(network:Network)=changed()
  override fun onLost(network:Network)=changed()
  override fun onCapabilitiesChanged(network:Network,caps:NetworkCapabilities)=changed()
 }
 fun start(){if(active)return;active=true;previous=AppFeedback.online(context);if(!previous)AppFeedback.offline(context);cm.registerDefaultNetworkCallback(callback)}
 fun stop(){if(!active)return;active=false;cm.unregisterNetworkCallback(callback);main.removeCallbacks(check)}
}
open class FeedbackActivity:ComponentActivity(){
 private val connectivity by lazy{ConnectivityWatcher(this)}
 override fun onStart(){super.onStart();connectivity.start()}
 override fun onStop(){connectivity.stop();super.onStop()}
}
internal object SupportLink {
 const val URL="https://www.paypal.com/paypalme/insbhrs/4EUR"
 fun open(context:Context)=AppFeedback.openLink(context,URL)
}
