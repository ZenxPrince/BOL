import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  MapPin, X, Camera, CheckCircle, AlertCircle, Sparkles, Loader,
  Mic, MicOff, Copy, Navigation, RotateCcw, ChevronRight, Volume2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../utils/helpers';
import client, { askClaude } from '../lib/claude';
import AIBadge from '../components/AIBadge';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const STEPS = ['Category', 'Details', 'Location', 'Review'];

const ISSUE_SYSTEM = `You are BOL AI, a civic issue analysis assistant for Indian cities (India-wide).
Analyse the civic complaint and return ONLY valid JSON, no markdown, no explanation.
Return exactly this structure:
{"category":"POTHOLE|STREETLIGHT|GARBAGE|DRAINAGE|WATER_SUPPLY|SEWAGE|ENCROACHMENT|NOISE|STRAY_ANIMALS|TREE_FALLEN|ROAD_DAMAGE|PUBLIC_PROPERTY|OTHER","severity":1-5,"urgency":"Routine|Urgent|Emergency","department":"department name","resolutionTime":"Xâ€“Y working days","formalComplaint":"full formal complaint letter text","evidenceChecklist":["item1","item2","item3"]}`;

const DUP_SYSTEM = `Compare this new civic complaint against existing issues.
Return JSON: {"isDuplicate":true/false,"matchedIssueId":"id or null","similarity":0-100,"reason":"brief explanation"}
Only flag as duplicate if similarity > 75%.`;

const VOICE_SYSTEM = `You are BOL AI. Clean up this voice transcript of a civic issue report. Remove filler words, fix grammar, make it clear and official.
Return ONLY valid JSON: {"title":"concise issue title max 80 chars","description":"clear description 2-3 sentences","category":"pothole|garbage|streetlight|water|drainage|road|park|other"}`;

// Voice states
const VOICE_IDLE      = 'idle';
const VOICE_LISTENING = 'listening';
const VOICE_PROCESSING= 'processing';
const VOICE_DONE      = 'done';
const VOICE_ERROR     = 'error';
const VOICE_UNSUPPORTED = 'unsupported';

function MapRecenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => { map.setView([lat, lng], 15, { animate: true }); }, [lat, lng, map]);
  return null;
}

function DraggableMarker({ position, onDragEnd }) {
  const markerRef = useRef(null);
  return (
    <Marker draggable position={position} ref={markerRef}
      eventHandlers={{ dragend: () => {
        const m = markerRef.current;
        if (m) { const { lat, lng } = m.getLatLng(); onDragEnd(lat, lng); }
      }}}>
    </Marker>
  );
}

// â”€â”€ Voice Button â€” prominent, self-contained â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function VoiceButton({ voiceState, onStart, onStop, interimText }) {
  const isListening   = voiceState === VOICE_LISTENING;
  const isProcessing  = voiceState === VOICE_PROCESSING;
  const isDone        = voiceState === VOICE_DONE;
  const isError       = voiceState === VOICE_ERROR;
  const isUnsupported = voiceState === VOICE_UNSUPPORTED;

  if (isUnsupported) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold"
        style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(240,238,255,0.3)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <MicOff size={12} /> Voice not supported (use Chrome)
      </div>
    );
  }

  return (
    <button type="button"
      onClick={isListening ? onStop : onStart}
      disabled={isProcessing}
      style={isListening
        ? { background: 'rgba(248,113,113,0.15)', border: '1px solid rgba(248,113,113,0.4)', color: 'var(--status-rejected)' }
        : isProcessing
          ? { background: 'var(--amber-dim)', border: '1px solid rgba(200,135,58,0.2)', color: 'rgba(200,135,58,0.5)', cursor: 'not-allowed' }
          : { background: 'var(--amber-dim)', border: '1px solid rgba(200,135,58,0.3)', color: 'var(--amber-light)' }
      }
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-display font-semibold transition-all"
    >
      {isListening
        ? <><MicOff size={12} className="mic-pulse" /> Stop</>
        : isProcessing
          ? <><Loader size={12} className="animate-spin" /> Processingâ€¦</>
          : <><Mic size={12} /> Voice Input</>
      }
    </button>
  );
}

// â”€â”€ Waveform bars â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function Waveform() {
  return (
    <div className="flex items-end gap-0.5 h-5">
      {[3,5,7,4,6,8,4,5,3,6,5,4].map((h, i) => (
        <div key={i} className="w-0.5 rounded-full animate-bounce"
          style={{ height: `${h * 3}px`, background: 'var(--status-rejected)', animationDelay: `${i * 60}ms`, animationDuration: '0.8s' }} />
      ))}
    </div>
  );
}

export default function ReportIssue() {
  const { reportIssue, user, issues: existingIssues } = useApp();
  const navigate = useNavigate();
  const fileRef = useRef();
  const recognitionRef = useRef(null);
  // â† THE BUG FIX: use a ref to track live transcript, not state
  // State is captured in closures; ref always has the latest value
  const transcriptRef = useRef('');

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    category: '', title: '', description: '', photo: null, photoPreview: null,
    location: { lat: 28.6139, lng: 77.2090, address: '' },
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [newIssue, setNewIssue] = useState(null);

  // AI
  const [aiLoading, setAiLoading]   = useState(false);
  const [aiResult, setAiResult]     = useState(null);
  const [aiError, setAiError]       = useState('');
  const [copiedLetter, setCopiedLetter] = useState(false);

  // Photo
  const [photoAnalysing, setPhotoAnalysing] = useState(false);
  const [photoAI, setPhotoAI]               = useState(null);

  // Duplicate
  const [dupChecking, setDupChecking] = useState(false);
  const [dupResult, setDupResult]     = useState(null);
  const [dupDismissed, setDupDismissed] = useState(false);
  const [dupModal, setDupModal]       = useState(null);

  // Voice â€” proper state machine
  const [voiceState, setVoiceState]   = useState(VOICE_IDLE);
  const [interimText, setInterimText] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState(''); // last final transcript for display

  // GPS
  const [gpsLoading, setGpsLoading]   = useState(false);
  const [gpsError, setGpsError]       = useState('');
  const [gpsConfirmed, setGpsConfirmed] = useState('');

  const update = (key, val) => {
    setForm(p => ({ ...p, [key]: val }));
    if (key === 'title' || key === 'description') { setAiResult(null); setAiError(''); }
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      const a = data.address || {};
      const parts = [a.road, a.suburb, a.city || a.town || a.village, a.postcode].filter(Boolean);
      const formatted = parts.length > 0 ? parts.join(', ') : `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      update('location', { lat, lng, address: formatted });
      setGpsConfirmed(formatted);
    } catch {
      update('location', { lat, lng, address: `${lat.toFixed(5)}, ${lng.toFixed(5)}` });
      setGpsConfirmed(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    }
  };

  const handleGPS = () => {
    setGpsLoading(true); setGpsError(''); setGpsConfirmed('');
    if (!navigator.geolocation) {
      setGpsError('Geolocation not supported. Enter address manually.');
      setGpsLoading(false); return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === 1) setGpsError('Location access denied. Enable location or enter address manually.');
        else if (err.code === 3) setGpsError('Location taking too long. Try again.');
        else setGpsError('Could not get your location. Enter address manually.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleAiAnalyse = async () => {
    setAiLoading(true); setAiResult(null); setAiError('');
    try {
      const text = await askClaude(ISSUE_SYSTEM,
        `Title: ${form.title}\nDescription: ${form.description}\nCategory: ${form.category || 'unknown'}`, 1200);
      setAiResult(JSON.parse(text));
    } catch { setAiError('AI analysis failed. Try again.'); }
    finally { setAiLoading(false); }
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      update('photoPreview', dataUrl); update('photo', file.name);
      setPhotoAnalysing(true); setPhotoAI(null);
      try {
        const base64 = dataUrl.split(',')[1];
        const resp = await client.messages.create({
          model: 'claude-sonnet-4-20250514', max_tokens: 500,
          messages: [{ role: 'user', content: [
            { type: 'image', source: { type: 'base64', media_type: file.type || 'image/jpeg', data: base64 } },
            { type: 'text', text: 'Civic issue photo from India. Identify problem, estimate severity 1-5, write 2-3 sentence description for official complaint. Return ONLY JSON: {"problem":"...","severity":1-5,"description":"...","confidence":0-100}' },
          ]}],
        });
        const parsed = JSON.parse(resp.content[0].text);
        setPhotoAI(parsed);
        if (!form.description || form.description.length < 10) update('description', parsed.description);
      } catch { setPhotoAI({ error: true }); }
      finally { setPhotoAnalysing(false); }
    };
    reader.readAsDataURL(file);
  };

  // â”€â”€ Voice implementation â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // KEY FIX: transcript is tracked in a ref so the onend closure always reads
  // the latest value â€” not the stale state from when the handler was created.
  const startRecording = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceState(VOICE_UNSUPPORTED); return; }

    const r = new SR();
    r.lang = 'en-IN';
    r.continuous = true;       // keep listening until user stops
    r.interimResults = true;
    r.maxAlternatives = 1;

    transcriptRef.current = ''; // reset for new session

    r.onstart = () => {
      setVoiceState(VOICE_LISTENING);
      setInterimText('');
      setVoiceTranscript('');
    };

    r.onresult = (e) => {
      let finalSoFar = '';
      let interim = '';
      for (let i = 0; i < e.results.length; i++) {
        const result = e.results[i];
        if (result.isFinal) {
          finalSoFar += result[0].transcript + ' ';
        } else {
          interim += result[0].transcript;
        }
      }
      // Update ref with all final text so far
      if (finalSoFar.trim()) transcriptRef.current = finalSoFar.trim();
      // Show live interim for UX
      setInterimText(interim || finalSoFar);
    };

    r.onend = async () => {
      setVoiceState(VOICE_PROCESSING);
      setInterimText('');

      // Read from ref â€” this is always the latest value regardless of when onend fires
      const finalText = transcriptRef.current;

      if (!finalText.trim()) {
        setVoiceState(VOICE_IDLE);
        return;
      }

      setVoiceTranscript(finalText);

      try {
        const raw = await askClaude(VOICE_SYSTEM, `Voice transcript: "${finalText}"`, 300);
        const parsed = JSON.parse(raw);
        if (parsed.title) update('title', parsed.title);
        if (parsed.description) update('description', parsed.description);
        if (parsed.category) update('category', parsed.category);
        setVoiceState(VOICE_DONE);
      } catch {
        // Even if AI fails, put the raw transcript in description so nothing is lost
        if (finalText) update('description', finalText);
        setVoiceState(VOICE_ERROR);
      }
    };

    r.onerror = (e) => {
      setVoiceState(e.error === 'not-allowed' ? VOICE_ERROR : VOICE_IDLE);
      if (e.error === 'not-allowed') setInterimText('Microphone access denied â€” check browser permissions.');
    };

    recognitionRef.current = r;
    r.start();
  };

  const stopRecording = () => { recognitionRef.current?.stop(); };

  const resetVoice = () => {
    setVoiceState(VOICE_IDLE);
    setInterimText('');
    setVoiceTranscript('');
    transcriptRef.current = '';
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => { recognitionRef.current?.abort(); };
  }, []);

  // Duplicate check on review step
  useEffect(() => {
    if (step === 3 && !dupResult && !dupChecking && existingIssues.length > 0) {
      setDupChecking(true);
      const issuesList = existingIssues.slice(0, 15).map(i =>
        `ID:${i.id} | ${i.title} | ${i.category} | ${i.status}`).join('\n');
      askClaude(DUP_SYSTEM,
        `New issue: Title="${form.title}", Description="${form.description}", Category="${form.category}"\n\nExisting:\n${issuesList}`, 200)
        .then(raw => { try { setDupResult(JSON.parse(raw)); } catch {} })
        .catch(() => {})
        .finally(() => setDupChecking(false));
    }
  }, [step]);

  const canProceed = () => {
    if (step === 0) return !!form.category;
    if (step === 1) return form.title.length >= 5 && form.description.length >= 10;
    if (step === 2) return !!form.location.address;
    return true;
  };

  const checkCategoryDup = () => {
    const cutoff = Date.now() - 7 * 86400000;
    return existingIssues.find(i =>
      i.category === form.category && new Date(i.createdAt).getTime() > cutoff
    ) || null;
  };

  const doSubmit = async () => {
    setDupModal(null); setSubmitting(true);
    await new Promise(r => setTimeout(r, 800));
    const issue = reportIssue({
      title: form.title, description: form.description, category: form.category,
      photo: form.photoPreview, location: form.location,
    });
    setNewIssue(issue); setSubmitting(false); setSubmitted(true);
  };

  const handleSubmit = async () => {
    if (!dupModal) {
      const dup = checkCategoryDup();
      if (dup) {
        setDupModal({ issue: dup, daysAgo: Math.round((Date.now() - new Date(dup.createdAt)) / 86400000) });
        return;
      }
    }
    await doSubmit();
  };

  const severityColor = (s) => s <= 2 ? '#22c55e' : s === 3 ? '#f59e0b' : s === 4 ? '#f97316' : '#ef4444';

  const hasCoords = !!(form.location.lat && form.location.lng && gpsConfirmed);
  const mapLat = form.location.lat || 28.6139;
  const mapLng = form.location.lng || 77.2090;

  // â”€â”€ Success screen â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4 page-enter">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ background: 'rgba(76,175,125,0.12)', border: '1px solid rgba(74,222,128,0.3)' }}>
            <CheckCircle size={40} style={{ color: 'var(--status-resolved)' }} />
          </div>
          <h2 className="font-display font-extrabold text-3xl mb-3" style={{ color: '#f0eeff' }}>Issue Reported</h2>
          <p className="font-body mb-2" style={{ color: 'rgba(240,238,255,0.5)' }}>Your report is live and publicly visible.</p>
          <p className="text-sm font-body mb-8" style={{ color: 'rgba(240,238,255,0.3)' }}>The responsible department has been identified. You'll see status updates in your profile.</p>
          <div className="card p-5 text-left mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">{CATEGORIES.find(c => c.id === form.category)?.icon}</span>
              <span className="font-display font-bold" style={{ color: '#f0eeff' }}>{form.title}</span>
            </div>
            <div className="flex items-center gap-1 text-sm" style={{ color: 'rgba(240,238,255,0.4)' }}>
              <MapPin size={13} /><span>{form.location.address}</span>
            </div>
            <div className="mt-3 flex gap-2">
              <span className="text-xs px-2.5 py-1 rounded-lg font-semibold status-reported">Reported</span>
              <span className="text-xs px-2.5 py-1 rounded-lg font-semibold"
                style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(240,238,255,0.4)' }}>#{newIssue?.id}</span>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={() => navigate(`/issue/${newIssue?.id}`)} className="btn-primary text-sm">Track This Issue</button>
            <button onClick={() => navigate('/feed')} className="btn-secondary text-sm">Back to Feed</button>
          </div>
        </div>
      </div>
    );
  }

  const matchedIssue = dupResult?.matchedIssueId ? existingIssues.find(i => i.id === dupResult.matchedIssueId) : null;

  return (
    <div className="min-h-screen py-8 page-enter">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display font-extrabold text-3xl mb-1" style={{ color: '#f0eeff' }}>Report an Issue</h1>
          <p className="font-body text-sm" style={{ color: 'rgba(240,238,255,0.4)' }}>
            Use voice, text, or a photo. BOL identifies the department and files the complaint.
          </p>
        </div>

        {/* â”€â”€ VOICE-FIRST ENTRY â€” prominent above the wizard â”€â”€ */}
        <div className="card p-5 mb-6"
          style={{ background: 'rgba(200,135,58,0.06)', border: '1px solid rgba(200,135,58,0.2)', borderRadius: '20px' }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: voiceState === VOICE_LISTENING ? 'rgba(224,92,92,0.2)' : 'var(--amber-dim)', border: `1px solid ${voiceState === VOICE_LISTENING ? 'rgba(248,113,113,0.4)' : 'rgba(200,135,58,0.3)'}` }}>
              {voiceState === VOICE_LISTENING
                ? <Mic size={16} style={{ color: 'var(--status-rejected)' }} className="mic-pulse" />
                : <Mic size={16} style={{ color: 'var(--amber-light)' }} />
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display font-bold text-sm" style={{ color: '#f0eeff' }}>
                {voiceState === VOICE_IDLE       && 'Report by voice'}
                {voiceState === VOICE_LISTENING  && 'Listeningâ€¦ describe the issue'}
                {voiceState === VOICE_PROCESSING && 'BOL AI is processing your reportâ€¦'}
                {voiceState === VOICE_DONE       && 'âœ“ Voice report captured'}
                {voiceState === VOICE_ERROR      && 'Could not process â€” transcript saved'}
                {voiceState === VOICE_UNSUPPORTED && 'Voice not supported in this browser'}
              </p>
              <p className="font-body text-xs mt-0.5" style={{ color: 'rgba(240,238,255,0.35)' }}>
                {voiceState === VOICE_IDLE       && 'Describe the problem out loud â€” BOL extracts title, category and description'}
                {voiceState === VOICE_LISTENING  && 'e.g. "Large pothole near Connaught Place metro, been there 3 weeks"'}
                {voiceState === VOICE_PROCESSING && 'Extracting title, description and categoryâ€¦'}
                {voiceState === VOICE_DONE       && 'Review and edit the fields below before submitting'}
                {voiceState === VOICE_ERROR      && 'Your words were saved in description â€” edit before submitting'}
                {voiceState === VOICE_UNSUPPORTED && 'Use Chrome or Edge for microphone support'}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {voiceState === VOICE_DONE && (
                <button onClick={resetVoice} title="Record again"
                  className="p-1.5 rounded-lg transition-colors"
                  style={{ color: 'rgba(240,238,255,0.3)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <RotateCcw size={13} />
                </button>
              )}
              <VoiceButton voiceState={voiceState} onStart={startRecording} onStop={stopRecording} />
            </div>
          </div>

          {/* Live transcript display */}
          {voiceState === VOICE_LISTENING && (
            <div className="flex items-center gap-3 mt-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(224,92,92,0.08)', border: '1px solid rgba(224,92,92,0.2)' }}>
              <Waveform />
              <p className="text-xs font-body italic flex-1 truncate"
                style={{ color: interimText ? 'rgba(240,238,255,0.7)' : 'rgba(240,238,255,0.3)' }}>
                {interimText || 'Waiting for speechâ€¦'}
              </p>
            </div>
          )}

          {voiceState === VOICE_PROCESSING && (
            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl"
              style={{ background: 'var(--amber-dim)', border: '1px solid var(--amber-dim)' }}>
              {[0, 120, 240].map(d => (
                <div key={d} className="w-1.5 h-1.5 rounded-full animate-bounce"
                  style={{ background: 'var(--amber-light)', animationDelay: `${d}ms` }} />
              ))}
              <span className="text-xs font-body" style={{ color: 'var(--amber-light)' }}>
                "{voiceTranscript.slice(0, 60)}{voiceTranscript.length > 60 ? 'â€¦' : ''}"
              </span>
            </div>
          )}

          {voiceState === VOICE_DONE && voiceTranscript && (
            <div className="mt-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(76,175,125,0.07)', border: '1px solid rgba(76,175,125,0.2)' }}>
              <p className="text-xs font-body italic" style={{ color: 'rgba(74,222,128,0.8)' }}>
                <Volume2 size={11} className="inline mr-1" />
                "{voiceTranscript.slice(0, 80)}{voiceTranscript.length > 80 ? 'â€¦' : ''}"
              </p>
            </div>
          )}
        </div>

        {/* Progress steps */}
        <div className="flex items-center mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-display font-bold border-2 transition-all duration-300"
                  style={i < step
                    ? { background: 'rgba(76,175,125,0.2)', borderColor: 'var(--status-resolved)', color: 'var(--status-resolved)' }
                    : i === step
                      ? { background: 'rgba(200,135,58,0.2)', borderColor: 'var(--amber)', color: 'var(--amber-light)', boxShadow: '0 0 12px rgba(200,135,58,0.3)' }
                      : { background: 'transparent', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(240,238,255,0.25)' }
                  }>
                  {i < step ? <CheckCircle size={14} /> : i + 1}
                </div>
                <span className="text-xs mt-1 font-display font-semibold"
                  style={{ color: i === step ? 'var(--amber-light)' : i < step ? 'var(--status-resolved)' : 'rgba(240,238,255,0.25)' }}>
                  {s}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex-1 h-px mx-2 mb-5 transition-all duration-300"
                  style={{ background: i < step ? 'rgba(74,222,128,0.4)' : 'rgba(255,255,255,0.08)' }} />
              )}
            </div>
          ))}
        </div>

        {/* Step card */}
        <div className="card p-6 md:p-8 mb-6 animate-fade-in">

          {/* â”€â”€ Step 0: Category â”€â”€ */}
          {step === 0 && (
            <div>
              <h2 className="font-display font-bold text-xl mb-1" style={{ color: '#f0eeff' }}>What type of issue?</h2>
              <p className="text-sm mb-6" style={{ color: 'rgba(240,238,255,0.4)' }}>Select the category that best describes the problem</p>
              {/* Voice auto-detected category hint */}
              {voiceState === VOICE_DONE && form.category && (
                <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-xl"
                  style={{ background: 'rgba(76,175,125,0.07)', border: '1px solid rgba(76,175,125,0.2)' }}>
                  <CheckCircle size={13} style={{ color: 'var(--status-resolved)' }} />
                  <span className="text-xs font-display font-semibold" style={{ color: 'var(--status-resolved)' }}>
                    Voice detected: {CATEGORIES.find(c => c.id === form.category)?.label}
                  </span>
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CATEGORIES.map(cat => (
                  <button key={cat.id} onClick={() => update('category', cat.id)}
                    className="p-4 rounded-2xl border-2 text-center transition-all duration-200 hover:-translate-y-0.5"
                    style={form.category === cat.id
                      ? { borderColor: cat.color, background: cat.color + '18' }
                      : { borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }
                    }>
                    <div className="text-2xl mb-2">{cat.icon}</div>
                    <div className="text-xs font-display font-semibold"
                      style={{ color: form.category === cat.id ? cat.color : 'rgba(240,238,255,0.6)' }}>
                      {cat.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* â”€â”€ Step 1: Details â”€â”€ */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display font-bold text-xl mb-1" style={{ color: '#f0eeff' }}>Describe the issue</h2>
                <p className="text-sm mb-6" style={{ color: 'rgba(240,238,255,0.4)' }}>
                  {voiceState === VOICE_DONE
                    ? 'AI has pre-filled these fields from your voice report â€” review and edit as needed'
                    : 'The more specific the description, the faster the department can locate and act on it'}
                </p>
              </div>

              <div>
                <label className="label">Issue Title *</label>
                <input type="text" value={form.title} onChange={e => update('title', e.target.value)}
                  className="input-field" placeholder="e.g. Large pothole near metro station" maxLength={80} />
                <p className="text-xs mt-1 text-right" style={{ color: 'rgba(240,238,255,0.25)' }}>{form.title.length}/80</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label mb-0">Description *</label>
                  {/* Secondary voice button in-context */}
                  <VoiceButton voiceState={voiceState} onStart={startRecording} onStop={stopRecording} />
                </div>

                {/* Listening state inside textarea area */}
                {voiceState === VOICE_LISTENING && (
                  <div className="mb-2 flex items-center gap-3 px-4 py-3 rounded-xl"
                    style={{ background: 'rgba(224,92,92,0.08)', border: '1px solid rgba(224,92,92,0.2)' }}>
                    <Waveform />
                    <span className="text-xs font-body italic flex-1 truncate"
                      style={{ color: interimText ? 'rgba(240,238,255,0.65)' : 'rgba(240,238,255,0.3)' }}>
                      {interimText || 'Listeningâ€¦'}
                    </span>
                  </div>
                )}

                {voiceState === VOICE_PROCESSING && (
                  <div className="mb-2 flex items-center gap-2 px-4 py-3 rounded-xl"
                    style={{ background: 'var(--amber-dim)', border: '1px solid rgba(200,135,58,0.2)' }}>
                    <Loader size={13} style={{ color: 'var(--amber-light)' }} className="animate-spin" />
                    <span className="text-xs font-body" style={{ color: 'var(--amber-light)' }}>Structuring your reportâ€¦</span>
                  </div>
                )}

                {voiceState === VOICE_DONE && (
                  <div className="mb-2 flex items-center justify-between gap-2 px-3 py-2 rounded-xl"
                    style={{ background: 'rgba(76,175,125,0.07)', border: '1px solid rgba(76,175,125,0.2)' }}>
                    <div className="flex items-center gap-2">
                      <CheckCircle size={12} style={{ color: 'var(--status-resolved)' }} />
                      <span className="text-xs font-display font-semibold" style={{ color: 'var(--status-resolved)' }}>
                        Voice report processed â€” fields pre-filled
                      </span>
                    </div>
                    <button onClick={resetVoice} className="text-xs font-body"
                      style={{ color: 'rgba(240,238,255,0.3)' }}>re-record</button>
                  </div>
                )}

                {voiceState === VOICE_ERROR && (
                  <div className="mb-2 flex items-center gap-2 px-3 py-2 rounded-xl"
                    style={{ background: 'rgba(212,160,23,0.08)', border: '1px solid rgba(212,160,23,0.2)' }}>
                    <AlertCircle size={12} style={{ color: 'var(--status-reported)' }} />
                    <span className="text-xs font-body" style={{ color: 'rgba(251,191,36,0.8)' }}>
                      Processing failed â€” transcript saved below. Edit and continue.
                    </span>
                  </div>
                )}

                <textarea value={form.description} onChange={e => update('description', e.target.value)}
                  className="input-field resize-none h-28" maxLength={500}
                  placeholder="Describe the problem in detail. Include safety concerns or how long this has been present." />
                <p className="text-xs mt-1 text-right" style={{ color: 'rgba(240,238,255,0.25)' }}>{form.description.length}/500</p>
              </div>

              {/* AI Analyse button */}
              {form.title.length >= 5 && form.description.length >= 10 && (
                <div className="space-y-3">
                  <button type="button" onClick={handleAiAnalyse} disabled={aiLoading}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-display font-semibold text-sm transition-all"
                    style={aiLoading
                      ? { background: 'rgba(124,110,255,0.05)', border: '1px solid var(--amber-dim)', color: 'rgba(200,135,58,0.4)', cursor: 'not-allowed' }
                      : { background: 'var(--amber-dim)', border: '1px solid rgba(200,135,58,0.3)', color: 'var(--amber-light)' }
                    }>
                    {aiLoading
                      ? <>{[0,150,300].map(d => <div key={d} className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'var(--amber-light)', animationDelay: `${d}ms` }} />)} BOL AI is thinkingâ€¦</>
                      : <><Sparkles size={15} /> Analyse with AI</>}
                  </button>

                  {aiError && (
                    <div className="flex items-start gap-2 rounded-xl px-4 py-3"
                      style={{ background: 'rgba(224,92,92,0.08)', border: '1px solid rgba(224,92,92,0.2)' }}>
                      <AlertCircle size={14} style={{ color: 'var(--status-rejected)', flexShrink: 0 }} />
                      <p className="text-xs font-body" style={{ color: 'var(--status-rejected)' }}>{aiError}</p>
                    </div>
                  )}

                  {aiResult && (
                    <div className="rounded-2xl overflow-hidden animate-fade-in"
                      style={{ background: 'rgba(200,135,58,0.06)', border: '1px solid rgba(124,110,255,0.25)', boxShadow: '0 4px 24px var(--amber-dim)' }}>
                      <div className="px-5 py-3 flex items-center justify-between"
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        <span className="font-display font-bold text-sm" style={{ color: '#f0eeff' }}>AI Analysis</span>
                        <AIBadge />
                      </div>
                      <div className="px-5 py-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { label: 'Category', value: aiResult.category?.replace(/_/g, ' ') },
                            { label: 'Est. Resolution', value: aiResult.resolutionTime },
                          ].map(item => (
                            <div key={item.label} className="rounded-xl p-3"
                              style={{ background: 'rgba(255,255,255,0.03)' }}>
                              <p className="text-xs font-display font-bold uppercase tracking-wider mb-1"
                                style={{ color: 'rgba(240,238,255,0.3)', fontSize: '0.65rem' }}>{item.label}</p>
                              <p className="font-display font-semibold text-sm" style={{ color: '#f0eeff' }}>{item.value}</p>
                            </div>
                          ))}
                          <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
                            <p className="text-xs font-display font-bold uppercase tracking-wider mb-1"
                              style={{ color: 'rgba(240,238,255,0.3)', fontSize: '0.65rem' }}>Severity</p>
                            <div className="flex items-center gap-1.5">
                              <div className="flex gap-0.5">
                                {[1,2,3,4,5].map(n => (
                                  <div key={n} className="w-2.5 h-2.5 rounded-sm"
                                    style={{ background: n <= aiResult.severity ? severityColor(aiResult.severity) : 'rgba(255,255,255,0.08)' }} />
                                ))}
                              </div>
                              <span className="text-xs font-bold" style={{ color: severityColor(aiResult.severity) }}>{aiResult.severity}/5</span>
                            </div>
                          </div>
                          <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
                            <p className="text-xs font-display font-bold uppercase tracking-wider mb-1"
                              style={{ color: 'rgba(240,238,255,0.3)', fontSize: '0.65rem' }}>Urgency</p>
                            <span className="text-xs px-2 py-0.5 rounded-lg font-display font-bold"
                              style={aiResult.urgency === 'Emergency'
                                ? { background: 'rgba(248,113,113,0.15)', color: 'var(--status-rejected)' }
                                : aiResult.urgency === 'Urgent'
                                  ? { background: 'rgba(251,191,36,0.15)', color: 'var(--status-reported)' }
                                  : { background: 'rgba(74,222,128,0.15)', color: 'var(--status-resolved)' }
                              }>
                              {aiResult.urgency}
                            </span>
                          </div>
                        </div>
                        <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
                          <p className="text-xs font-display font-bold uppercase tracking-wider mb-1"
                            style={{ color: 'rgba(240,238,255,0.3)', fontSize: '0.65rem' }}>Department</p>
                          <p className="font-display font-semibold text-sm" style={{ color: 'var(--amber-light)' }}>{aiResult.department}</p>
                        </div>
                        {aiResult.evidenceChecklist?.length > 0 && (
                          <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
                            <p className="text-xs font-display font-bold uppercase tracking-wider mb-2"
                              style={{ color: 'rgba(240,238,255,0.3)', fontSize: '0.65rem' }}>Evidence Checklist</p>
                            <ul className="space-y-1">
                              {aiResult.evidenceChecklist.map((item, i) => (
                                <li key={i} className="text-xs font-body flex items-start gap-2"
                                  style={{ color: 'rgba(240,238,255,0.55)' }}>
                                  <span style={{ color: 'var(--amber-light)', marginTop: '0.1rem' }}>Â·</span>{item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {aiResult.formalComplaint && (
                          <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-xs font-display font-bold uppercase tracking-wider"
                                style={{ color: 'rgba(240,238,255,0.3)', fontSize: '0.65rem' }}>Formal Complaint Draft</p>
                              <button onClick={() => { navigator.clipboard.writeText(aiResult.formalComplaint); setCopiedLetter(true); setTimeout(() => setCopiedLetter(false), 2000); }}
                                className="flex items-center gap-1 text-xs font-display font-semibold transition-colors"
                                style={{ color: copiedLetter ? 'var(--status-resolved)' : 'var(--amber-light)' }}>
                                {copiedLetter ? <CheckCircle size={11} /> : <Copy size={11} />}
                                {copiedLetter ? 'Copied' : 'Copy'}
                              </button>
                            </div>
                            <p className="text-xs font-body leading-relaxed line-clamp-4"
                              style={{ color: 'rgba(240,238,255,0.4)' }}>{aiResult.formalComplaint}</p>
                          </div>
                        )}
                      </div>
                      <div className="px-5 pb-3 flex items-center gap-1.5" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                        <span style={{ color: 'var(--amber-light)', fontSize: '0.75rem' }}>âš¡</span>
                        <span className="text-xs font-body" style={{ color: 'rgba(240,238,255,0.2)' }}>Powered by BOL AI Â· AI-generated suggestions</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Photo upload */}
              <div>
                <label className="label">Photo (optional)</label>
                <div onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all"
                  style={form.photoPreview
                    ? { borderColor: 'rgba(74,222,128,0.4)', background: 'rgba(74,222,128,0.04)' }
                    : { borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)' }
                  }
                  onMouseEnter={e => { if (!form.photoPreview) { e.currentTarget.style.borderColor = 'rgba(200,135,58,0.3)'; e.currentTarget.style.background = 'rgba(124,110,255,0.04)'; }}}
                  onMouseLeave={e => { if (!form.photoPreview) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}}
                >
                  {form.photoPreview ? (
                    <div className="relative">
                      <img src={form.photoPreview} alt="Preview" className="max-h-40 rounded-xl mx-auto object-cover" />
                      <button type="button" onClick={(e) => { e.stopPropagation(); update('photo', null); update('photoPreview', null); setPhotoAI(null); }}
                        className="absolute top-2 right-2 w-7 h-7 text-white rounded-full flex items-center justify-center"
                        style={{ background: '#ef4444' }}>
                        <X size={12} />
                      </button>
                      {photoAnalysing && (
                        <div className="mt-3 flex items-center justify-center gap-2" style={{ color: 'var(--amber-light)' }}>
                          <Loader size={14} className="animate-spin" />
                          <span className="text-xs font-display font-semibold">Analysing photoâ€¦</span>
                        </div>
                      )}
                      {photoAI && !photoAI.error && !photoAnalysing && (
                        <div className="mt-3 text-left rounded-xl p-3 space-y-1.5"
                          style={{ background: 'rgba(14,14,26,0.9)', border: '1px solid rgba(76,175,125,0.2)' }}>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-display font-bold" style={{ color: 'var(--status-resolved)' }}>âœ“ {photoAI.problem} detected</span>
                            <span className="text-xs font-body" style={{ color: 'rgba(240,238,255,0.3)' }}>{photoAI.confidence}% confidence</span>
                          </div>
                          <p className="text-xs font-body leading-relaxed" style={{ color: 'rgba(240,238,255,0.55)' }}>{photoAI.description}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <Camera size={28} className="mx-auto mb-2" style={{ color: 'rgba(240,238,255,0.2)' }} />
                      <p className="text-sm font-display font-semibold" style={{ color: 'rgba(240,238,255,0.4)' }}>Click to upload photo</p>
                      <p className="text-xs mt-1" style={{ color: 'rgba(240,238,255,0.25)' }}>AI will auto-analyse Â· JPG, PNG up to 10MB</p>
                    </>
                  )}
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
                </div>
              </div>
            </div>
          )}

          {/* â”€â”€ Step 2: Location â”€â”€ */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display font-bold text-xl mb-1" style={{ color: '#f0eeff' }}>Where is the issue?</h2>
                <p className="text-sm mb-6" style={{ color: 'rgba(240,238,255,0.4)' }}>Use GPS or type the address manually</p>
              </div>

              <button type="button" onClick={handleGPS} disabled={gpsLoading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-display font-semibold text-sm transition-all"
                style={gpsLoading
                  ? { background: 'rgba(124,110,255,0.05)', border: '1px solid var(--amber-dim)', color: 'rgba(200,135,58,0.4)', cursor: 'not-allowed' }
                  : { background: 'var(--amber-dim)', border: '1px solid rgba(200,135,58,0.3)', color: 'var(--amber-light)' }
                }>
                {gpsLoading
                  ? <><Loader size={15} className="animate-spin" /> Getting your locationâ€¦</>
                  : <><Navigation size={15} /> Use My Location</>}
              </button>

              {gpsError && (
                <div className="flex items-start gap-2 rounded-xl px-4 py-3"
                  style={{ background: 'rgba(224,92,92,0.08)', border: '1px solid rgba(224,92,92,0.2)' }}>
                  <AlertCircle size={14} style={{ color: 'var(--status-rejected)', flexShrink: 0 }} />
                  <p className="text-xs font-body" style={{ color: 'var(--status-rejected)' }}>{gpsError}</p>
                </div>
              )}

              {gpsConfirmed && (
                <div className="flex items-center gap-2 rounded-xl px-4 py-2"
                  style={{ background: 'rgba(76,175,125,0.07)', border: '1px solid rgba(76,175,125,0.2)' }}>
                  <MapPin size={13} style={{ color: 'var(--status-resolved)', flexShrink: 0 }} />
                  <p className="text-xs font-body" style={{ color: 'rgba(74,222,128,0.8)' }}>
                    Location detected: <strong>{gpsConfirmed}</strong>
                  </p>
                </div>
              )}

              <div>
                <label className="label">Address / Landmark *</label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'rgba(240,238,255,0.25)' }} />
                  <input type="text" value={form.location.address}
                    onChange={e => { update('location', { ...form.location, address: e.target.value }); if (gpsConfirmed) setGpsConfirmed(''); }}
                    className="input-field pl-10"
                    placeholder="e.g. Near Connaught Place Metro, New Delhi" />
                </div>
              </div>

              {hasCoords && (
                <div className="rounded-2xl overflow-hidden" style={{ height: '280px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <MapContainer center={[mapLat, mapLng]} zoom={15} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
                    <MapRecenter lat={mapLat} lng={mapLng} />
                    <DraggableMarker position={[mapLat, mapLng]}
                      onDragEnd={async (lat, lng) => { setGpsConfirmed(''); await reverseGeocode(lat, lng); }} />
                  </MapContainer>
                </div>
              )}
              {hasCoords && (
                <p className="text-xs font-body flex items-center gap-1" style={{ color: 'rgba(240,238,255,0.3)' }}>
                  <MapPin size={11} style={{ color: 'var(--amber-light)' }} />
                  Drag the marker to fine-tune â€” address updates automatically.
                </p>
              )}
            </div>
          )}

          {/* â”€â”€ Step 3: Review â”€â”€ */}
          {step === 3 && (
            <div>
              <h2 className="font-display font-bold text-xl mb-1" style={{ color: '#f0eeff' }}>Review your report</h2>
              <p className="text-sm mb-6" style={{ color: 'rgba(240,238,255,0.4)' }}>Check the details below before it goes live</p>

              {dupChecking && (
                <div className="mb-4 flex items-center gap-2 rounded-xl px-4 py-3"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <Loader size={13} style={{ color: 'rgba(240,238,255,0.3)' }} className="animate-spin" />
                  <span className="text-xs font-body" style={{ color: 'rgba(240,238,255,0.4)' }}>Checking for duplicate reportsâ€¦</span>
                </div>
              )}

              {dupResult?.isDuplicate && !dupDismissed && (
                <div className="mb-4 rounded-xl p-4" style={{ background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.25)' }}>
                  <div className="flex items-start gap-2 mb-3">
                    <AlertCircle size={16} style={{ color: 'var(--status-reported)', flexShrink: 0 }} />
                    <div>
                      <p className="text-sm font-display font-bold" style={{ color: 'var(--status-reported)' }}>Similar issue already reported</p>
                      {matchedIssue && (
                        <p className="text-xs font-body mt-1" style={{ color: 'rgba(212,160,23,0.8)' }}>
                          "{matchedIssue.title}" â€” {Math.round((Date.now() - new Date(matchedIssue.createdAt)) / 86400000)}d ago, status: <strong>{matchedIssue.status}</strong>
                        </p>
                      )}
                      <p className="text-xs font-body mt-0.5" style={{ color: 'rgba(251,191,36,0.6)' }}>{dupResult.reason} Â· {dupResult.similarity}% match</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {matchedIssue && (
                      <button onClick={() => navigate(`/issue/${matchedIssue.id}`)}
                        className="text-xs px-3 py-1.5 rounded-lg font-display font-semibold transition-colors"
                        style={{ background: 'rgba(251,191,36,0.1)', color: 'var(--status-reported)', border: '1px solid rgba(251,191,36,0.3)' }}>
                        View Existing
                      </button>
                    )}
                    <button onClick={() => setDupDismissed(true)}
                      className="text-xs px-3 py-1.5 rounded-lg font-display font-semibold transition-colors"
                      style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(240,238,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      Submit Anyway
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {form.photoPreview && (
                  <img src={form.photoPreview} alt="Issue" className="w-full max-h-48 object-cover rounded-2xl"
                    style={{ border: '1px solid rgba(255,255,255,0.08)' }} />
                )}
                <div className="rounded-2xl p-5 space-y-3"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{CATEGORIES.find(c => c.id === form.category)?.icon}</span>
                    <div>
                      <p className="text-xs font-body" style={{ color: 'rgba(240,238,255,0.35)' }}>Category</p>
                      <p className="font-display font-semibold" style={{ color: '#f0eeff' }}>{CATEGORIES.find(c => c.id === form.category)?.label}</p>
                    </div>
                  </div>
                  {[
                    { label: 'Title', value: form.title },
                    { label: 'Description', value: form.description, small: true },
                  ].map(item => (
                    <div key={item.label} className="pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                      <p className="text-xs font-body mb-0.5" style={{ color: 'rgba(240,238,255,0.35)' }}>{item.label}</p>
                      <p className={`font-body leading-relaxed ${item.small ? 'text-sm' : 'font-display font-semibold'}`}
                        style={{ color: item.small ? 'rgba(240,238,255,0.6)' : '#f0eeff' }}>{item.value}</p>
                    </div>
                  ))}
                  <div className="pt-3 flex items-start gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                    <MapPin size={14} style={{ color: 'var(--amber-light)', marginTop: '0.1rem', flexShrink: 0 }} />
                    <div>
                      <p className="text-xs font-body mb-0.5" style={{ color: 'rgba(240,238,255,0.35)' }}>Location</p>
                      <p className="text-sm font-body" style={{ color: 'rgba(240,238,255,0.6)' }}>{form.location.address}</p>
                      {form.location.lat && form.location.lng && (
                        <p className="text-xs mt-0.5 font-body" style={{ color: 'rgba(240,238,255,0.25)' }}>
                          {form.location.lat.toFixed(5)}, {form.location.lng.toFixed(5)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="pt-3 flex items-center gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                    <div className="w-6 h-6 rounded-full text-white text-xs font-display font-bold flex items-center justify-center flex-shrink-0"
                      style={{ background: 'var(--amber)' }}>{user?.avatar}</div>
                    <div>
                      <p className="text-xs font-body" style={{ color: 'rgba(240,238,255,0.35)' }}>Reported by</p>
                      <p className="text-sm font-display font-semibold" style={{ color: '#f0eeff' }}>{user?.name}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2 rounded-xl px-4 py-3"
                  style={{ background: 'rgba(212,160,23,0.06)', border: '1px solid rgba(212,160,23,0.2)' }}>
                  <AlertCircle size={15} style={{ color: 'var(--status-reported)', flexShrink: 0, marginTop: '0.1rem' }} />
                  <p className="text-xs font-body leading-relaxed" style={{ color: 'rgba(212,160,23,0.8)' }}>
                    This report will be public and attributed to your account. Inaccurate or abusive reports can be removed by moderators.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-3">
          {step > 0 && (
            <button onClick={() => setStep(s => s - 1)} className="btn-secondary flex-1 text-sm">â† Back</button>
          )}
          {step < 3 ? (
            <button onClick={() => setStep(s => s + 1)} disabled={!canProceed()}
              className="flex-1 text-sm font-display font-semibold px-6 py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
              style={canProceed()
                ? { background: 'var(--amber)', color: '#fff', boxShadow: '0 4px 16px rgba(124,110,255,0.35)' }
                : { background: 'rgba(255,255,255,0.05)', color: 'rgba(240,238,255,0.25)', cursor: 'not-allowed' }
              }>
              Continue <ChevronRight size={15} />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting || (dupResult?.isDuplicate && !dupDismissed)}
              className="flex-1 text-sm font-display font-bold px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              style={{ background: 'var(--status-resolved)', color: '#fff', boxShadow: '0 4px 16px rgba(76,175,125,0.3)', opacity: (submitting || (dupResult?.isDuplicate && !dupDismissed)) ? 0.5 : 1, cursor: (submitting || (dupResult?.isDuplicate && !dupDismissed)) ? 'not-allowed' : 'pointer' }}>
              {submitting
                ? <><span className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Submittingâ€¦</>
                : 'ðŸš¨ Submit Report'
              }
            </button>
          )}
        </div>
      </div>

      {/* Duplicate modal */}
      {dupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="card max-w-sm w-full p-6 animate-fade-in"
            style={{ background: 'rgba(14,14,26,0.98)', boxShadow: '0 24px 64px rgba(0,0,0,0.7)' }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.3)' }}>
              <AlertCircle size={24} style={{ color: 'var(--status-reported)' }} />
            </div>
            <h3 className="font-display font-extrabold text-lg mb-2" style={{ color: '#f0eeff' }}>Similar issue already reported</h3>
            <p className="text-sm font-body mb-1" style={{ color: 'rgba(240,238,255,0.55)' }}>
              <strong>"{dupModal.issue.title}"</strong> was filed{' '}
              {dupModal.daysAgo === 0 ? 'today' : `${dupModal.daysAgo} day${dupModal.daysAgo === 1 ? '' : 's'} ago`}.
            </p>
            <p className="text-xs font-body mb-5" style={{ color: 'rgba(240,238,255,0.35)' }}>
              Status: <span className="font-semibold capitalize">{dupModal.issue.status.replace('-', ' ')}</span>
            </p>
            <div className="flex flex-col gap-2">
              <button onClick={() => { navigate(`/issue/${dupModal.issue.id}`); setDupModal(null); }}
                className="w-full py-3 rounded-xl font-display font-semibold text-sm transition-colors"
                style={{ background: 'var(--amber-dim)', color: 'var(--amber-light)', border: '1px solid rgba(200,135,58,0.3)' }}>
                View Existing Issue
              </button>
              <button onClick={doSubmit} disabled={submitting}
                className="w-full py-3 rounded-xl font-display font-semibold text-sm transition-colors"
                style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(240,238,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {submitting ? 'Submittingâ€¦' : 'Submit Anyway'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

