import { useState } from "react";
import { createRoot } from "react-dom/client";
import * as UM from "./index";
import type { InteractionCell } from "./index";

/** Les 72 interactions du PDF, classées par usage sur la plateforme. */
function Showcase() {
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [filter, setFilter] = useState("tous");

  const v1: InteractionCell[] = [
    { id: "a01", number: "I·01", title: "Dot Matrix", element: <UM.DotMatrix /> },
    { id: "a02", number: "I·02", title: "Day Picker", element: <UM.DayPicker /> },
    { id: "a03", number: "I·03", title: "Search", element: <UM.SearchBar /> },
    { id: "a04", number: "I·04", title: "Toggle", element: <UM.ToggleSwitch label="Alertes e-mail" defaultChecked /> },
    { id: "a05", number: "I·05", title: "Reactions", element: <UM.ReactionsBar /> },
    { id: "a06", number: "I·06", title: "Voice Orb", element: <UM.VoiceOrb /> },
    { id: "a07", number: "I·07", title: "Bar Chart", element: <UM.BarChart /> },
    { id: "a08", number: "I·08", title: "Dialog", element: <><button type="button" className="umx-btn-ghost" onClick={() => setDialog(true)}>Retirer ma candidature</button><UM.DialogModal open={dialog} title="Retirer la candidature ?" description="Cette action est définitive pour cette offre." confirmLabel="Retirer" onCancel={() => setDialog(false)} onConfirm={() => { setDialog(false); UM.notify("Candidature retirée", "info"); }} /></> },
    { id: "a09", number: "I·09", title: "Progress", element: <UM.ProgressBar current={5} total={7} /> },
    { id: "a10", number: "I·10", title: "Button", element: <UM.ActionButton label="Envoyer" loadingLabel="Envoi…" /> },
    { id: "a11", number: "I·11", title: "Filter Chips", element: <UM.FilterChips /> },
    { id: "a12", number: "I·12", title: "Brightness", element: <UM.BrightnessSlider /> },
    { id: "a13", number: "I·13", title: "Email Field", element: <UM.EmailField /> },
    { id: "a14", number: "I·14", title: "Spinner", element: <UM.RadialSpinner /> },
    { id: "a15", number: "I·15", title: "Grid / List", element: <UM.GridListToggle /> },
    { id: "a16", number: "I·16", title: "Percent", element: <UM.PercentRing value={72} /> },
    { id: "a17", number: "I·17", title: "Checkbox", element: <UM.AnimatedCheckbox label="J'accepte les conditions" /> },
    { id: "a18", number: "I·18", title: "Range Slider", element: <UM.RangeSlider /> },
    { id: "a19", number: "I·19", title: "Thinking", element: <UM.ThinkingIndicator /> },
    { id: "a20", number: "I·20", title: "Bottom Sheet", element: <><button type="button" className="umx-btn-ghost" onClick={() => setSheet(true)}>Ouvrir</button><UM.BottomSheet open={sheet} onClose={() => setSheet(false)} /></> },
    { id: "a21", number: "I·21", title: "Signal", element: <UM.SignalBars strength={3} /> },
    { id: "a22", number: "I·22", title: "OTP", element: <UM.OtpInput onComplete={(c) => UM.notify("Code saisi : " + c, "info")} /> },
    { id: "a23", number: "I·23", title: "Squircle", element: <UM.SquircleMorph /> },
    { id: "a24", number: "I·24", title: "Wi-Fi", element: <UM.WifiStatus /> },
    { id: "a25", number: "I·25", title: "Password", element: <UM.PasswordField /> },
    { id: "a26", number: "I·26", title: "Battery", element: <UM.BatteryIndicator level={64} charging /> },
    { id: "a27", number: "I·27", title: "Radio", element: <UM.RadioGroup /> },
    { id: "a28", number: "I·28", title: "Sort Table", element: <UM.SortableTable /> },
    { id: "a29", number: "I·29", title: "Typing", element: <UM.TypingIndicator /> },
    { id: "a30", number: "I·30", title: "Follow", element: <UM.FollowCard /> },
    { id: "a31", number: "I·31", title: "Sync", element: <UM.SyncButton /> },
    { id: "a32", number: "I·32", title: "Dropdown", element: <UM.DropdownMenu /> },
    { id: "a33", number: "I·33", title: "Line Chart", element: <UM.LineChart /> },
    { id: "a34", number: "I·34", title: "Cloud", element: <UM.CloudSync /> },
    { id: "a35", number: "I·35", title: "FAB Menu", element: <UM.FabMenu /> },
    { id: "a36", number: "I·36", title: "Gauge", element: <UM.SemiGauge value={78} /> },
  ];

  const v2: InteractionCell[] = [
    { id: "b01", number: "II·01", title: "Breath Rings", element: <UM.BreathRings /> },
    { id: "b02", number: "II·02", title: "Like", element: <UM.LikeButton /> },
    { id: "b03", number: "II·03", title: "Segmented", element: <UM.SegmentedControl /> },
    { id: "b04", number: "II·04", title: "Theme Switch", element: <UM.ThemeSwitch /> },
    { id: "b05", number: "II·05", title: "Tab Bar", element: <UM.TabBar /> },
    { id: "b06", number: "II·06", title: "Arc Breath", element: <UM.ArcBreath /> },
    { id: "b07", number: "II·07", title: "Upload", element: <UM.UploadButton /> },
    { id: "b08", number: "II·08", title: "Star Rating", element: <UM.StarRating /> },
    { id: "b09", number: "II·09", title: "Radar", element: <UM.RadarScan /> },
    { id: "b10", number: "II·10", title: "Mini Player", element: <UM.MiniPlayer /> },
    { id: "b11", number: "II·11", title: "Cover Flow", element: <UM.CoverFlow /> },
    { id: "b12", number: "II·12", title: "Tilt Card", element: <UM.TiltCard /> },
    { id: "b13", number: "II·13", title: "Face ID", element: <UM.FaceIdScan /> },
    { id: "b14", number: "II·14", title: "Stories", element: <UM.StoriesStrip /> },
    { id: "b15", number: "II·15", title: "Toast", element: <UM.ToastDemo /> },
    { id: "b16", number: "II·16", title: "Wave Bars", element: <UM.WaveBars /> },
    { id: "b17", number: "II·17", title: "Message", element: <UM.MessageBubbleSender /> },
    { id: "b18", number: "II·18", title: "Magnetic", element: <UM.MagneticButton /> },
    { id: "b19", number: "II·19", title: "Skeleton", element: <UM.SkeletonCard /> },
    { id: "b20", number: "II·20", title: "Text Reveal", element: <UM.TextReveal /> },
    { id: "b21", number: "II·21", title: "Orbit", element: <UM.OrbitLoader /> },
    { id: "b22", number: "II·22", title: "Cart Badge", element: <UM.CountBadgeButton /> },
    { id: "b23", number: "II·23", title: "Heartbeat", element: <UM.HeartbeatMonitor /> },
    { id: "b24", number: "II·24", title: "Swipe Actions", element: <UM.SwipeActionRow /> },
    { id: "b25", number: "II·25", title: "Bulge Volume", element: <UM.BulgeVolumeSlider /> },
    { id: "b26", number: "II·26", title: "Ring Dots", element: <UM.RingDots /> },
    { id: "b27", number: "II·27", title: "Step Track", element: <UM.StepTrack /> },
    { id: "b28", number: "II·28", title: "Breath Orb", element: <UM.BreathOrb /> },
    { id: "b29", number: "II·29", title: "Notch Slider", element: <UM.NotchSlider /> },
    { id: "b30", number: "II·30", title: "Quantity", element: <UM.QuantityStepper /> },
    { id: "b31", number: "II·31", title: "Pulse Dots", element: <UM.PulseDots /> },
    { id: "b32", number: "II·32", title: "Plain Picker", element: <UM.PlainPicker /> },
    { id: "b33", number: "II·33", title: "Pull Cord", element: <UM.PullCordSwitch /> },
    { id: "b34", number: "II·34", title: "Elastic Slider", element: <UM.ElasticSlider /> },
    { id: "b35", number: "II·35", title: "Alignment", element: <UM.AlignmentControl /> },
    { id: "b36", number: "II·36", title: "Morph", element: <UM.ShapeMorph /> },
  ];

  const show = (cells: InteractionCell[]) => (filter === "tous" ? cells : cells.filter((c) => c.number.startsWith(filter)));
  return (
    <>
      <UM.SegmentedControl segments={["Tous", "Volume I", "Volume II"]} label="Volume" onChange={(_, i) => setFilter(["tous", "I·", "II·"][i])} />
      <UM.FollowTheLightGrid columns={3} cells={[...show(v1), ...show(v2)].filter((c) => filter === "tous" || (filter === "I·" ? c.number.startsWith("I·") : c.number.startsWith("II·")))} />
    </>
  );
}

const root = document.getElementById("umx-showcase");
if (root) createRoot(root).render(<Showcase />);
