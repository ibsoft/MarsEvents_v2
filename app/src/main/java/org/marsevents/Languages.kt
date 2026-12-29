package org.marsevents

import android.content.Context
import androidx.compose.runtime.staticCompositionLocalOf
import org.json.JSONObject
import java.util.concurrent.ConcurrentHashMap

internal val LocalLanguage=staticCompositionLocalOf{"en"}
internal object Languages {
 private val maps=ConcurrentHashMap<String,Map<String,String>>()
 fun text(context:Context,text:String,language:String):String {
  if(language !in listOf("el","fr","es"))return text
  val map=maps.getOrPut(language){
   val json=JSONObject(context.assets.open("i18n/$language.json").bufferedReader().use{it.readText()})
   json.keys().asSequence().associateWith{json.getString(it)}
  }
  map[text]?.let{return it}
  // Dynamic labels combine translated fixed phrases with unaltered numerical values.
  val keys=map.keys.filter{it.length>=4&&text.contains(it)}.sortedByDescending{it.length}
  // Preserve machine-readable IANA identifiers and URLs inside translated dynamic labels.
  val protected=mutableListOf<String>()
  val identifiers=Regex("https?://[^\\s]+|(?:Africa|America|Antarctica|Arctic|Asia|Atlantic|Australia|Europe|Indian|Pacific)/[A-Za-z_]+(?:/[A-Za-z_]+)?")
  var result=identifiers.replace(text){m->protected.add(m.value);"\u0000${protected.lastIndex}\u0000"}
  for(key in keys)result=result.replace(key,map.getValue(key))
  protected.forEachIndexed{i,value->result=result.replace("\u0000$i\u0000",value)}
  return result
 }
}
