package org.marsevents

import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView

class MainActivity:OriginalToolActivity(){
 override fun attachBaseContext(base:android.content.Context){super.attachBaseContext(AppLanguage.wrap(base))}
 override fun onCreate(savedInstanceState:Bundle?){installSplashScreen();super.onCreate(savedInstanceState);setContent{MarsV2App()}}
}
@Composable internal fun v2Text(en:String,el:String,fr:String,es:String):String=when(androidx.compose.ui.platform.LocalConfiguration.current.locales[0].language){"el"->el;"fr"->fr;"es"->es;else->en}
@Composable private fun MarsV2App(){
 val host=androidx.activity.compose.LocalActivity.current as MainActivity
 val p=remember{host.getSharedPreferences("mars_v2",0)}
 var red by rememberSaveable{mutableStateOf(p.getBoolean("red",false))}
 var tab by rememberSaveable{mutableIntStateOf(0)}
 var splash by rememberSaveable{mutableStateOf(true)}
 LaunchedEffect(Unit){kotlinx.coroutines.delay(5800);splash=false}
 val normal=darkColorScheme(primary=Color(0xFFFFD27A),secondary=Color(0xFF5AA9FF),background=Color(0xFF0B1020),surface=Color(0xFF121A31),surfaceVariant=Color(0xFF18223F),onSurface=Color(0xFFE6EBF7),onBackground=Color(0xFFE6EBF7),onSurfaceVariant=Color(0xFF9AA7C7),outline=Color(0xFF26335A),outlineVariant=Color(0xFF26335A))
 val scheme=if(red)darkColorScheme(primary=Color(0xFFE56B61),secondary=Color(0xFFCE655C),background=Color.Black,surface=Color(0xFF190707),surfaceVariant=Color(0xFF2C1010),onSurface=Color(0xFFE58C81),onBackground=Color(0xFFE58C81),onSurfaceVariant=Color(0xFFCA766F),outline=Color(0xFF9A4A43),outlineVariant=Color(0xFF4A1714))else normal
 LaunchedEffect(tab,red,splash){host.syncToolPreferences();host.showToolSection(when(tab){1->"calendar";2->"forecast";3->"atlas";4->"controls";else->"tonight"})}
 MaterialTheme(colorScheme=scheme,typography=MarsTypography){
  if(splash){MarsLaunchView(red);return@MaterialTheme}
  Surface(Modifier.fillMaxSize(),color=scheme.background){Column(Modifier.fillMaxSize().systemBarsPadding()){
   Box(Modifier.weight(1f)){
    when(tab){
     3->ExploreScreen(red)
     4->Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),verticalArrangement=Arrangement.spacedBy(12.dp)){
      Text(v2Text("Observing settings","Ρυθμίσεις παρατήρησης","Réglages d’observation","Ajustes de observación"),style=MaterialTheme.typography.headlineSmall)
      AndroidView(factory={(host.toolRoot.parent as? android.view.ViewGroup)?.removeView(host.toolRoot);host.toolRoot},modifier=Modifier.fillMaxWidth().height(host.controlsHeight.dp))
      LanguageControl()
      Row(verticalAlignment=androidx.compose.ui.Alignment.CenterVertically){Switch(red,{red=it;p.edit().putBoolean("red",it).apply()});Text(v2Text("Night vision","Νυχτερινή όραση","Vision nocturne","Visión nocturna"))}
      OutlinedButton(onClick={SupportLink.open(host)},shape=RoundedCornerShape(12.dp)){Text(v2Text("Buy me a coffee · €4","Κέρασέ με έναν καφέ · 4€","Offrez-moi un café · 4 €","Invítame a un café · 4 €"))}
      Text(v2Text("Credits","Συντελεστές","Crédits","Créditos"),style=MaterialTheme.typography.titleLarge)
      Text("Planetary Events · Xavier Meex\nIoannis (Yannis) A. Bouhras · IBSoft\nNASA / JPL / USGS · Astronomy Engine")
      Text(v2Text("Astronomy works offline. New weather requires an explicit refresh. Campaign bulletins need an internet connection and are not an aurora forecast.","Η αστρονομία λειτουργεί εκτός σύνδεσης. Νέα πρόγνωση καιρού απαιτεί ρητή ανανέωση. Τα δελτία εκστρατείας απαιτούν σύνδεση και δεν αποτελούν πρόγνωση σέλαος.","L’astronomie fonctionne hors ligne. La météo nécessite une actualisation explicite. Les bulletins de campagne ne prédisent pas les aurores.","La astronomía funciona sin conexión. El tiempo requiere una actualización explícita. Los boletines no predicen auroras."))
      Text("MarsEvents · 2.0.0",style=MaterialTheme.typography.labelSmall)
     }
     else->Column(Modifier.fillMaxSize()){
      if(tab==0)MartianDateCard()
      if(tab==1)Row{
       TextButton(onClick={host.showToolSection("calendar")}){Text(v2Text("Calendar","Ημερολόγιο","Calendrier","Calendario"))}
       TextButton(onClick={host.showToolSection("list")}){Text(v2Text("Event list","Λίστα γεγονότων","Liste des événements","Lista de eventos"))}
      }
      AndroidView(factory={(host.toolRoot.parent as? android.view.ViewGroup)?.removeView(host.toolRoot);host.toolRoot},modifier=Modifier.fillMaxWidth().weight(1f))
     }
    }
   }
   val labels=listOf(v2Text("Tonight","Απόψε","Ce soir","Esta noche"),v2Text("Events","Γεγονότα","Événements","Eventos"),v2Text("Weather","Καιρός","Météo","Tiempo"),v2Text("Atlas","Άτλας","Atlas","Atlas"),v2Text("Settings","Ρυθμίσεις","Réglages","Ajustes"))
   NavigationBar(containerColor=scheme.surface){labels.forEachIndexed{i,label->NavigationBarItem(selected=tab==i,onClick={tab=i},icon={Text(listOf("◉","≡","☁","◎","⚙")[i])},label={Text(label,maxLines=1)})}}
  }}
 }
}
@Composable private fun MartianDateCard(){
 val now=marsNow()
 val date=remember(now){org.marsevents.core.MarsCalendar.yearDate(now)}
 val season=remember(now){org.marsevents.core.MarsCalendar.at(now)}
 Card(modifier=Modifier.fillMaxWidth().padding(horizontal=12.dp,vertical=8.dp),shape=RoundedCornerShape(16.dp),colors=CardDefaults.cardColors(containerColor=MaterialTheme.colorScheme.surface)){
  Column(Modifier.padding(14.dp),verticalArrangement=Arrangement.spacedBy(4.dp)){
   Text(v2Text("Mars now","Ο Άρης τώρα","Mars maintenant","Marte ahora"),style=MaterialTheme.typography.labelLarge,color=MaterialTheme.colorScheme.secondary)
   Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(20.dp)){
    Column(Modifier.weight(1f)){
     Text(v2Text("Martian day · Sol","Αρειανή ημέρα · Sol","Jour martien · Sol","Día marciano · Sol"),style=MaterialTheme.typography.bodySmall)
     Text(date?.solOfYear?.toString() ?: "—",style=MaterialTheme.typography.headlineSmall,color=MaterialTheme.colorScheme.primary)
    }
    Column(Modifier.weight(1f)){
     Text(v2Text("Martian year","Αρειανό έτος","Année martienne","Año marciano"),style=MaterialTheme.typography.bodySmall)
     Text(date?.year?.toString() ?: "—",style=MaterialTheme.typography.headlineSmall,color=MaterialTheme.colorScheme.primary)
    }
   }
   Text(v2Text("North","Βορράς","Nord","Norte")+" · "+AppText.season(org.marsevents.core.MarsCalendar.hemisphereSeason(season.solarLongitude,true))+"    "+v2Text("South","Νότος","Sud","Sur")+" · "+AppText.season(org.marsevents.core.MarsCalendar.hemisphereSeason(season.solarLongitude,false)),style=MaterialTheme.typography.bodyMedium,color=MaterialTheme.colorScheme.secondary)
   Text(if(date==null)v2Text("Date outside calendar coverage","Η ημερομηνία είναι εκτός κάλυψης","Date hors couverture du calendrier","Fecha fuera de la cobertura del calendario") else v2Text("Sol 1 starts at northern spring equinox.","Το Sol 1 αρχίζει στην εαρινή ισημερία του βορρά.","Le sol 1 commence à l’équinoxe de printemps boréal.","El sol 1 comienza en el equinoccio de primavera boreal."),style=MaterialTheme.typography.labelSmall,color=MaterialTheme.colorScheme.onSurfaceVariant)
  }
 }
}
