/* Most między grą a Androidem: reklamy AdMob, zakupy Google Play, udostępnianie, przycisk Wstecz. W przeglądarce go nie ma i gra działa bez niego. */
import {App} from '@capacitor/app';
import {Share} from '@capacitor/share';
import {AdMob,InterstitialAdPluginEvents as E,RewardAdPluginEvents as N,MaxAdContentRating} from '@capacitor-community/admob';
import {AppUpdate} from '@capawesome/capacitor-app-update';
import {NativePurchases as Z,PURCHASE_TYPE} from '@capgo/native-purchases';
/* wersja testowa pokazuje oficjalne reklamy próbne Google, sklepowa prawdziwe */
const ID=TEST?'ca-app-pub-3940256099942544/1033173712':'ca-app-pub-9793181989029358/4062627689',IDN=TEST?'ca-app-pub-3940256099942544/5224354917':'ca-app-pub-9793181989029358/8012434800',INAPP=PURCHASE_TYPE.INAPP;
let gotowa=false,laduje=false,prob=0,rodo=false,koniec=null,ruszyla=null;
async function wczytaj(){if(gotowa||laduje)return;laduje=true;try{await AdMob.prepareInterstitial({adId:ID});gotowa=true;prob=0}catch(e){if(prob++<4)setTimeout(wczytaj,30000*prob)}laduje=false}
const zamknij=()=>{gotowa=false;const k=koniec;koniec=ruszyla=null;if(k)k();wczytaj()};
let start=null,nagrT=null,nagrOk=false;
const koniecN=()=>{const k=nagrT;nagrT=null;if(k)k(nagrOk)};
window.NATYW={
 test:TEST,
 reklamy(pelne){return start=start||this.wlacz().catch(e=>{start=null;throw e}).then(ok=>{if(!ok)start=null;return ok}),start.then(ok=>{if(ok&&pelne)wczytaj();return ok})},
 async wlacz(){ /* najpierw zgoda (RODO), dopiero potem reklamy; true, gdy wolno je pokazywać */
  let z;try{z=await AdMob.requestConsentInfo();if(!z.canRequestAds&&z.isConsentFormAvailable)z=await AdMob.showConsentForm()}
  catch(e){if(!TEST)throw e;z={canRequestAds:true}} /* reklamy próbne działają też przed opublikowaniem komunikatu RODO w AdMob, prawdziwe nigdy */
  rodo=z.privacyOptionsRequirementStatus==='REQUIRED';if(!z.canRequestAds)return false;
  await AdMob.addListener(E.Showed,()=>{if(ruszyla)ruszyla()});await AdMob.addListener(E.Dismissed,zamknij);await AdMob.addListener(E.FailedToShow,zamknij);
  await AdMob.addListener(N.Rewarded,()=>{nagrOk=true});await AdMob.addListener(N.Dismissed,koniecN);await AdMob.addListener(N.FailedToShow,koniecN);
  await AdMob.initialize({maxAdContentRating:MaxAdContentRating.ParentalGuidance});return true},
 async nagroda(){ /* true, gdy gracz obejrzał reklamę do końca */
  await AdMob.prepareRewardVideoAd({adId:IDN});nagrOk=false;return new Promise(ok=>{nagrT=ok;AdMob.showRewardVideoAd().catch(koniecN)})},
 jest:()=>gotowa,
 pokaz(start,po){koniec=po;ruszyla=start;AdMob.showInterstitial().catch(zamknij)},
 rodo:()=>rodo,zgody:()=>AdMob.showPrivacyOptionsForm(),
 async ceny(sku){const{products}=await Z.getProducts({productIdentifiers:sku,productType:INAPP});return products.map(p=>({itemId:p.identifier,price:{value:p.price,currency:p.currencyCode}}))},
 async zakupy(){const{purchases}=await Z.getPurchases({productType:INAPP});return purchases.filter(p=>p.purchaseToken).map(p=>({itemId:p.productIdentifier,purchaseToken:p.purchaseToken}))},
 async kup(sku){try{return(await Z.purchaseProduct({productIdentifier:sku,productType:INAPP,isConsumable:sku!=='bez_reklam',autoAcknowledgePurchases:false})).purchaseToken}catch(e){if(/cancel/i.test(e.code+' '+e.message))e.anulowano=true;throw e}},
 /* aktualizacja z Google Play: 2 to dostępna, 3 to przerwana w połowie; wersja testowa spoza sklepu nie pyta */
 async nowsza(){if(TEST)return false;const i=await AppUpdate.getAppUpdateInfo();return i.updateAvailability===2||i.updateAvailability===3},
 async aktualizuj(){const i=await AppUpdate.getAppUpdateInfo();if(i.immediateUpdateAllowed){const r=await AppUpdate.performImmediateUpdate();if(r.code<2)return}await AppUpdate.openAppStore()},
 wyslij:text=>Share.share({text}),
 wstecz:f=>App.addListener('backButton',f),wyjdz:()=>App.exitApp()
};
