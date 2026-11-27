import React, { useState } from "react";
import { createRoot, Root } from "react-dom/client";
type Id = "DotMatrix" | "DayPicker" | "Search" | "Toggle" | "Reactions" | "VoiceOrb" | "BarChart" | "Dialog" | "Progress" | "Button" | "FilterChips" | "Brightness" | "EmailField" | "Spinner" | "GridList" | "Percent" | "Checkbox" | "RangeSlider" | "Thinking" | "BottomSheet" | "Signal" | "OTP" | "Squircle" | "WiFi" | "Password" | "Battery" | "Radio" | "SortTable" | "Typing" | "Follow" | "Sync" | "Dropdown" | "LineChart" | "Cloud" | "FABMenu" | "Gauge" | "BreathRings" | "Like" | "Segmented" | "ThemeSwitch" | "TabBar" | "ArcBreath" | "Upload" | "StarRating" | "Radar" | "MiniPlayer" | "CoverFlow" | "TiltCard" | "FaceID" | "Stories" | "Toast" | "WaveBars" | "Message" | "Magnetic" | "Skeleton" | "TextReveal" | "Orbit" | "CartBadge" | "Heartbeat" | "SwipeActions" | "BulgeVolume" | "RingDots" | "StepTrack" | "BreathOrb" | "NotchSlider" | "Quantity" | "PulseDots" | "PlainPicker" | "PullCord" | "ElasticSlider" | "Alignment" | "Morph";
const LABELS: Record<Id,string> = {
  "DotMatrix": "Dot Matrix",
  "DayPicker": "Day Picker",
  "Search": "Search",
  "Toggle": "Toggle",
  "Reactions": "Reactions",
  "VoiceOrb": "Voice Orb",
  "BarChart": "Bar Chart",
  "Dialog": "Dialog",
  "Progress": "Progress",
  "Button": "Button",
  "FilterChips": "Filter Chips",
  "Brightness": "Brightness",
  "EmailField": "Email Field",
  "Spinner": "Spinner",
  "GridList": "Grid / List",
  "Percent": "Percent",
  "Checkbox": "Checkbox",
  "RangeSlider": "Range Slider",
  "Thinking": "Thinking",
  "BottomSheet": "Bottom Sheet",
  "Signal": "Signal",
  "OTP": "OTP",
  "Squircle": "Squircle",
  "WiFi": "Wi-Fi",
  "Password": "Password",
  "Battery": "Battery",
  "Radio": "Radio",
  "SortTable": "Sort Table",
  "Typing": "Typing",
  "Follow": "Follow",
  "Sync": "Sync",
  "Dropdown": "Dropdown",
  "LineChart": "Line Chart",
  "Cloud": "Cloud",
  "FABMenu": "FAB Menu",
  "Gauge": "Gauge",
  "BreathRings": "Breath Rings",
  "Like": "Like",
  "Segmented": "Segmented",
  "ThemeSwitch": "Theme Switch",
  "TabBar": "Tab Bar",
  "ArcBreath": "Arc Breath",
  "Upload": "Upload",
  "StarRating": "Star Rating",
  "Radar": "Radar",
  "MiniPlayer": "Mini Player",
  "CoverFlow": "Cover Flow",
  "TiltCard": "Tilt Card",
  "FaceID": "Face ID",
  "Stories": "Stories",
  "Toast": "Toast",
  "WaveBars": "Wave Bars",
  "Message": "Message",
  "Magnetic": "Magnetic",
  "Skeleton": "Skeleton",
  "TextReveal": "Text Reveal",
  "Orbit": "Orbit",
  "CartBadge": "Cart Badge",
  "Heartbeat": "Heartbeat",
  "SwipeActions": "Swipe Actions",
  "BulgeVolume": "Bulge Volume",
  "RingDots": "Ring Dots",
  "StepTrack": "Step Track",
  "BreathOrb": "Breath Orb",
  "NotchSlider": "Notch Slider",
  "Quantity": "Quantity",
  "PulseDots": "Pulse Dots",
  "PlainPicker": "Plain Picker",
  "PullCord": "Pull Cord",
  "ElasticSlider": "Elastic Slider",
  "Alignment": "Alignment",
  "Morph": "Morph",
};
function MomentControl({id,label}:{id:Id;label:string}) {
 const [value,setValue]=useState(0),[active,setActive]=useState(false),[text,setText]=useState(""),[open,setOpen]=useState(false);
 const buttons=(items:string[],current:number,choose:(n:number)=>void)=><div className="um-segments">{items.map((x,i)=><button type="button" key={x+i} className={current===i?"is-active":""} onClick={()=>choose(i)}>{x}</button>)}</div>;
 const toggle=<button type="button" role="switch" aria-checked={active} className={"um-switch "+(active?"is-on":"")} onClick={()=>setActive(!active)}><i/></button>;
 const slider=<><input aria-label={label} type="range" min="0" max="100" value={value} onChange={e=>setValue(+e.target.value)}/><b>{value}%</b></>;
 let control:React.ReactNode;
 if(["DayPicker","PlainPicker"].includes(id)) control=buttons(id==="DayPicker"?["Lun","Mar","Mer","Jeu","Ven"]:["09:00","10:00","11:00","12:00"],value%5,n=>setValue(n));
 else if(["Toggle","ThemeSwitch","PullCordSwitch","Sync","WiFi","Signal","Battery","FaceID","Cloud"].includes(id)) control=toggle;
 else if(["Brightness","RangeSlider","NotchSlider","ElasticSlider","BulgeVolume","Gauge","StepTrack","Quantity"].includes(id)) control=slider;
 else if(["FilterChips","Segmented","Radio","TabBar","GridList","Dropdown","Alignment","SortTable"].includes(id)) control=buttons(id==="FilterChips"?["Tous","CDI","CDD"]:id==="Alignment"?["Gauche","Centre","Droite"]:["Offres","Profils","Suivi"],value%3,n=>setValue(n));
 else if(["BarChart","LineChart","Radar","Heartbeat","WaveBars","RingDots","PulseDots","Spinner","DotMatrix","Orbit","BreathRings","BreathOrb","ArcBreath","VoiceOrb"].includes(id)) control=<div className={"um-visual um-"+id} aria-label={label}>{Array.from({length:7},(_,i)=><i key={i} style={{"--i":i} as React.CSSProperties}/>)}</div>;
 else if(["Search","EmailField","Password","OTP","Message"].includes(id)) control=<input aria-label={label} placeholder={id==="Search"?"Poste, ville, compétence…":id==="OTP"?"Code à 6 chiffres":id==="EmailField"?"nom@exemple.dz":label} type={id==="Password"?"password":"text"} value={text} maxLength={id==="OTP"?6:undefined} onChange={e=>setText(e.target.value)}/>;
 else if(["Checkbox"].includes(id)) control=<label className="um-check"><input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)}/><span>{active?"Sélectionné":"Sélectionner"}</span></label>;
 else if(["StarRating"].includes(id)) control=buttons(["★","★","★","★","★"],value,n=>setValue(n+1));
 else control=<button type="button" className="um-action" onClick={()=>{setActive(!active);setValue(value+1);setOpen(!open)}}>{id==="Like"||id==="Reactions"?"♥ "+(128+value):id==="Follow"?(active?"Following":"Follow"):id==="Upload"?"Téléverser":id==="Dialog"||id==="BottomSheet"?(open?"Fermer":"Ouvrir"):id==="Toast"?(active?"Action enregistrée":"Afficher notification"):id==="CartBadge"?"Panier · "+(value+1):id==="FABMenu"?"＋ Actions":id==="SwipeActions"?"Révéler les actions":id==="MiniPlayer"?(active?"Ⅱ Pause":"▶ Lecture"):id==="Typing"?"Écrire…":id==="Thinking"?"Réflexion…":id==="Skeleton"?"Actualiser l’aperçu":id==="TextReveal"?"Révéler":id==="Magnetic"?"Déplacer":id==="CoverFlow"?"Parcourir":id==="Morph"?"Transformer":id==="Percent"||id==="Progress"?"Avancer":"Activer"}</button>;
 return <div className={"ui-moment ui-moment-"+id} data-moment={id}><small>{label}</small><div className="um-control">{control}</div>{open&&["Dialog","BottomSheet","Toast"].includes(id)&&<span className="um-note">{id==="Toast"?"Action enregistrée":"Choisir une action"}</span>}</div>
}
export const DotMatrix: React.FC = () => <MomentControl id="DotMatrix" label="Dot Matrix" />;
export const DayPicker: React.FC = () => <MomentControl id="DayPicker" label="Day Picker" />;
export const Search: React.FC = () => <MomentControl id="Search" label="Search" />;
export const Toggle: React.FC = () => <MomentControl id="Toggle" label="Toggle" />;
export const Reactions: React.FC = () => <MomentControl id="Reactions" label="Reactions" />;
export const VoiceOrb: React.FC = () => <MomentControl id="VoiceOrb" label="Voice Orb" />;
export const BarChart: React.FC = () => <MomentControl id="BarChart" label="Bar Chart" />;
export const Dialog: React.FC = () => <MomentControl id="Dialog" label="Dialog" />;
export const Progress: React.FC = () => <MomentControl id="Progress" label="Progress" />;
export const Button: React.FC = () => <MomentControl id="Button" label="Button" />;
export const FilterChips: React.FC = () => <MomentControl id="FilterChips" label="Filter Chips" />;
export const Brightness: React.FC = () => <MomentControl id="Brightness" label="Brightness" />;
export const EmailField: React.FC = () => <MomentControl id="EmailField" label="Email Field" />;
export const Spinner: React.FC = () => <MomentControl id="Spinner" label="Spinner" />;
export const GridList: React.FC = () => <MomentControl id="GridList" label="Grid / List" />;
export const Percent: React.FC = () => <MomentControl id="Percent" label="Percent" />;
export const Checkbox: React.FC = () => <MomentControl id="Checkbox" label="Checkbox" />;
export const RangeSlider: React.FC = () => <MomentControl id="RangeSlider" label="Range Slider" />;
export const Thinking: React.FC = () => <MomentControl id="Thinking" label="Thinking" />;
export const BottomSheet: React.FC = () => <MomentControl id="BottomSheet" label="Bottom Sheet" />;
export const Signal: React.FC = () => <MomentControl id="Signal" label="Signal" />;
export const OTP: React.FC = () => <MomentControl id="OTP" label="OTP" />;
export const Squircle: React.FC = () => <MomentControl id="Squircle" label="Squircle" />;
export const WiFi: React.FC = () => <MomentControl id="WiFi" label="Wi-Fi" />;
export const Password: React.FC = () => <MomentControl id="Password" label="Password" />;
export const Battery: React.FC = () => <MomentControl id="Battery" label="Battery" />;
export const Radio: React.FC = () => <MomentControl id="Radio" label="Radio" />;
export const SortTable: React.FC = () => <MomentControl id="SortTable" label="Sort Table" />;
export const Typing: React.FC = () => <MomentControl id="Typing" label="Typing" />;
export const Follow: React.FC = () => <MomentControl id="Follow" label="Follow" />;
export const Sync: React.FC = () => <MomentControl id="Sync" label="Sync" />;
export const Dropdown: React.FC = () => <MomentControl id="Dropdown" label="Dropdown" />;
export const LineChart: React.FC = () => <MomentControl id="LineChart" label="Line Chart" />;
export const Cloud: React.FC = () => <MomentControl id="Cloud" label="Cloud" />;
export const FABMenu: React.FC = () => <MomentControl id="FABMenu" label="FAB Menu" />;
export const Gauge: React.FC = () => <MomentControl id="Gauge" label="Gauge" />;
export const BreathRings: React.FC = () => <MomentControl id="BreathRings" label="Breath Rings" />;
export const Like: React.FC = () => <MomentControl id="Like" label="Like" />;
export const Segmented: React.FC = () => <MomentControl id="Segmented" label="Segmented" />;
export const ThemeSwitch: React.FC = () => <MomentControl id="ThemeSwitch" label="Theme Switch" />;
export const TabBar: React.FC = () => <MomentControl id="TabBar" label="Tab Bar" />;
export const ArcBreath: React.FC = () => <MomentControl id="ArcBreath" label="Arc Breath" />;
export const Upload: React.FC = () => <MomentControl id="Upload" label="Upload" />;
export const StarRating: React.FC = () => <MomentControl id="StarRating" label="Star Rating" />;
export const Radar: React.FC = () => <MomentControl id="Radar" label="Radar" />;
export const MiniPlayer: React.FC = () => <MomentControl id="MiniPlayer" label="Mini Player" />;
export const CoverFlow: React.FC = () => <MomentControl id="CoverFlow" label="Cover Flow" />;
export const TiltCard: React.FC = () => <MomentControl id="TiltCard" label="Tilt Card" />;
export const FaceID: React.FC = () => <MomentControl id="FaceID" label="Face ID" />;
export const Stories: React.FC = () => <MomentControl id="Stories" label="Stories" />;
export const Toast: React.FC = () => <MomentControl id="Toast" label="Toast" />;
export const WaveBars: React.FC = () => <MomentControl id="WaveBars" label="Wave Bars" />;
export const Message: React.FC = () => <MomentControl id="Message" label="Message" />;
export const Magnetic: React.FC = () => <MomentControl id="Magnetic" label="Magnetic" />;
export const Skeleton: React.FC = () => <MomentControl id="Skeleton" label="Skeleton" />;
export const TextReveal: React.FC = () => <MomentControl id="TextReveal" label="Text Reveal" />;
export const Orbit: React.FC = () => <MomentControl id="Orbit" label="Orbit" />;
export const CartBadge: React.FC = () => <MomentControl id="CartBadge" label="Cart Badge" />;
export const Heartbeat: React.FC = () => <MomentControl id="Heartbeat" label="Heartbeat" />;
export const SwipeActions: React.FC = () => <MomentControl id="SwipeActions" label="Swipe Actions" />;
export const BulgeVolume: React.FC = () => <MomentControl id="BulgeVolume" label="Bulge Volume" />;
export const RingDots: React.FC = () => <MomentControl id="RingDots" label="Ring Dots" />;
export const StepTrack: React.FC = () => <MomentControl id="StepTrack" label="Step Track" />;
export const BreathOrb: React.FC = () => <MomentControl id="BreathOrb" label="Breath Orb" />;
export const NotchSlider: React.FC = () => <MomentControl id="NotchSlider" label="Notch Slider" />;
export const Quantity: React.FC = () => <MomentControl id="Quantity" label="Quantity" />;
export const PulseDots: React.FC = () => <MomentControl id="PulseDots" label="Pulse Dots" />;
export const PlainPicker: React.FC = () => <MomentControl id="PlainPicker" label="Plain Picker" />;
export const PullCord: React.FC = () => <MomentControl id="PullCord" label="Pull Cord" />;
export const ElasticSlider: React.FC = () => <MomentControl id="ElasticSlider" label="Elastic Slider" />;
export const Alignment: React.FC = () => <MomentControl id="Alignment" label="Alignment" />;
export const Morph: React.FC = () => <MomentControl id="Morph" label="Morph" />;
const COMPONENTS:Record<Id,React.FC>={DotMatrix,DayPicker,Search,Toggle,Reactions,VoiceOrb,BarChart,Dialog,Progress,Button,FilterChips,Brightness,EmailField,Spinner,GridList,Percent,Checkbox,RangeSlider,Thinking,BottomSheet,Signal,OTP,Squircle,WiFi,Password,Battery,Radio,SortTable,Typing,Follow,Sync,Dropdown,LineChart,Cloud,FABMenu,Gauge,BreathRings,Like,Segmented,ThemeSwitch,TabBar,ArcBreath,Upload,StarRating,Radar,MiniPlayer,CoverFlow,TiltCard,FaceID,Stories,Toast,WaveBars,Message,Magnetic,Skeleton,TextReveal,Orbit,CartBadge,Heartbeat,SwipeActions,BulgeVolume,RingDots,StepTrack,BreathOrb,NotchSlider,Quantity,PulseDots,PlainPicker,PullCord,ElasticSlider,Alignment,Morph};
const HOME:Id[]=["DotMatrix","DayPicker","Search","Toggle","Reactions","VoiceOrb","BarChart","Dialog","Progress","Button","FilterChips","Brightness","EmailField","Spinner","GridList","Percent","Checkbox","RangeSlider"];
const STUDENT:Id[]=["Thinking","BottomSheet","Signal","OTP","Squircle","WiFi","Password","Battery","Radio","SortTable","Typing","Follow","Sync","Dropdown","LineChart","Cloud","FABMenu","Gauge"];
const COMPANY:Id[]=["BreathRings","Like","Segmented","ThemeSwitch","TabBar","ArcBreath","Upload","StarRating","Radar","MiniPlayer","CoverFlow","TiltCard","FaceID","Stories","Toast","WaveBars","Message","Magnetic"];
const UNIVERSITY:Id[]=["Skeleton","TextReveal","Orbit","CartBadge","Heartbeat","SwipeActions","BulgeVolume","RingDots","StepTrack","BreathOrb","NotchSlider","Quantity","PulseDots","PlainPicker","PullCord","ElasticSlider","Alignment","Morph"];
function mount(ids:Id[],selector:string,className:string){const hosts=Array.from(document.querySelectorAll(selector));if(!hosts.length)return;ids.forEach((id,index)=>{const target=hosts[index%hosts.length];const node=document.createElement("span");node.className="um-root";node.dataset.moment=id;target.appendChild(node);const root=createRoot(node);const Comp=COMPONENTS[id];root.render(<Comp/>);});}
function start(){const path=location.pathname.toLowerCase();if(path.endsWith("etudiant.html"))mount(STUDENT,"#content input, #content label, #content article, #steps .step, .progress-box","um-student");else if(path.endsWith("entreprise.html"))mount(COMPANY,"#stats article, #pipelineSummary > *, #recentCandidates tr, .candidate-card, .offers-list .offer-card, .settings-card","um-company");else if(path.endsWith("universite.html"))mount(UNIVERSITY,"#studentFilters label, #studentRows tr, #verificationCards .candidate-card, .settings-card","um-university");else mount(HOME,".hero-card, .trust > div, .steps article, .offer-card, #portalPanel .application-row, .privacy, .integration","um-home");}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();