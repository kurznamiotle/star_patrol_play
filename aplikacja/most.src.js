/* Most między grą a Androidem: reklamy AdMob, zakupy Google Play, udostępnianie, przycisk Wstecz. W przeglądarce go nie ma i gra działa bez niego. */
import {App} from '@capacitor/app';
import {Share} from '@capacitor/share';
import {AdMob,InterstitialAdPluginEvents as E,MaxAdContentRating} from '@capacitor-community/admob';
import {NativePurchases as Z,PURCHASE_TYPE} from '@capgo/native-purchases';
/* wersja testowa pokazuje oficjalne reklamy próbne Google, sklepowa prawdziwe */
const ID=TEST?'ca-app-pub-3940256099942544/1033173712':'ca-app-pub-9793181989029358/4062627689',INAPP=PURCHASE_TYPE.INAPP;
let gotowa=false,laduje=false,prob=0,rodo=false,koniec=null,ruszyla=null;
async function wczytaj(){if(gotowa||laduje)return;laduje=true;try{await AdMob.prepareInterstitial({adId:ID});gotowa=true;prob=0}catch(e){if(prob++<4)setTimeout(wczytaj,30000*prob)}laduje=false}
const zamknij=()=>{gotowa=false;const k=koniec;koniec=ruszyla=null;if(k)k();wczytaj()};
window.NATYW={
 test:TEST,
 async reklamy(){ /* najpierw zgoda (RODO), dopiero potem reklamy; true, gdy wolno je pokazywać */
  let z;try{z=await AdMob.requestConsentInfo();if(!z.canRequestAds&&z.isConsentFormAvailable)z=await AdMob.showConsentForm()}
  catch(e){if(!TEST)throw e;z={canRequestAds:true}} /* reklamy próbne działają też przed opublikowaniem komunikatu RODO w AdMob, prawdziwe nigdy */
  rodo=z.privacyOptionsRequirementStatus==='REQUIRED';if(!z.canRequestAds)return false;
  await AdMob.addListener(E.Showed,()=>{if(ruszyla)ruszyla()});await AdMob.addListener(E.Dismissed,zamknij);await AdMob.addListener(E.FailedToShow,zamknij);
  await AdMob.initialize({maxAdContentRating:MaxAdContentRating.ParentalGuidance});wczytaj();return true},
 jest:()=>gotowa,
 pokaz(start,po){koniec=po;ruszyla=start;AdMob.showInterstitial().catch(zamknij)},
 rodo:()=>rodo,zgody:()=>AdMob.showPrivacyOptionsForm(),
 async ceny(sku){const{products}=await Z.getProducts({productIdentifiers:sku,productType:INAPP});return products.map(p=>({itemId:p.identifier,price:{value:p.price,currency:p.currencyCode}}))},
 async zakupy(){const{purchases}=await Z.getPurchases({productType:INAPP});return purchases.filter(p=>p.purchaseToken).map(p=>({itemId:p.productIdentifier,purchaseToken:p.purchaseToken}))},
 async kup(sku){try{return(await Z.purchaseProduct({productIdentifier:sku,productType:INAPP,isConsumable:sku!=='bez_reklam',autoAcknowledgePurchases:false})).purchaseToken}catch(e){if(/cancel/i.test(e.code+' '+e.message))e.anulowano=true;throw e}},
 wyslij:text=>Share.share({text}),
 wstecz:f=>App.addListener('backButton',f),wyjdz:()=>App.exitApp()
};
