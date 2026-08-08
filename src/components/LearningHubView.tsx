import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, ExternalLink, CheckCircle2, Sparkles, Image as ImageIcon, Video, ArrowRight, Compass, GraduationCap, Code, Cpu } from 'lucide-react';
import { LearningRoadmapData } from '../types';

interface LearningHubViewProps {
  onOpenChatWithTopic?: (topic: string) => void;
}

const POPULAR_FRESHER_TECHS = [
  { name: 'SystemVerilog & UVM', domain: 'ECE', desc: 'Hardware verification standard for NVIDIA, Qualcomm, Intel' },
  { name: 'Embedded C & FreeRTOS', domain: 'ECE', desc: 'Firmware programming for microcontrollers & ARM SoCs' },
  { name: 'RISC-V & Computer Architecture', domain: 'ECE', desc: 'Open-source ISA powering modern custom chips' },
  { name: 'PyTorch & Edge AI', domain: 'DATA_AI', desc: 'Deep learning tensor library & TinyML edge deployment' },
  { name: 'React & TypeScript', domain: 'IT', desc: 'Modern frontend development for high-performance apps' },
  { name: 'Docker & Kubernetes', domain: 'IT', desc: 'Containerization & cloud orchestration for IT freshers' },
];

export const LearningHubView: React.FC<LearningHubViewProps> = ({ onOpenChatWithTopic }) => {
  const [selectedTech, setSelectedTech] = useState('SystemVerilog & UVM');
  const [loading, setLoading] = useState(false);
  const [roadmapData, setRoadmapData] = useState<LearningRoadmapData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Aspect ratio image state
  const [imagePrompt, setImagePrompt] = useState('High-tech SystemVerilog UVM testbench architecture diagram');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '1:1' | '4:3' | '9:16'>('16:9');
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);

  // Veo Video state
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [videoStatus, setVideoStatus] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const fetchLearningResources = async (tech: string) => {
    setLoading(true);
    setError(null);
    setSelectedTech(tech);
    try {
      const res = await fetch('/api/ai/learning-resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ technology: tech }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setRoadmapData(json.data);
      } else {
        throw new Error(json.error || 'Failed to fetch roadmap');
      }
    } catch (err: any) {
      setError(err.message || 'Could not fetch live Google learning sources. Showing cached blueprint.');
      // Fallback structured data for popular tech
      setRoadmapData({
        technology: tech,
        trustedSources: [
          {
            title: 'Official Technical Documentation & Specification',
            url: 'https://developer.arm.com',
            type: 'Official Documentation',
            description: 'Core reference manuals, spec sheets, and vendor standards.'
          },
          {
            title: 'GeeksforGeeks Engineering Hub',
            url: 'https://www.geeksforgeeks.org',
            type: 'Tutorial & Practice',
            description: 'Structured tutorials, interview questions, and code examples.'
          },
          {
            title: 'NPTEL & IEEE Open Learning',
            url: 'https://nptel.ac.in',
            type: 'Free University Course',
            description: 'Comprehensive video lectures from IIT professors and industry leaders.'
          },
          {
            title: 'MDN / FreeCodeCamp Developer Guides',
            url: 'https://developer.mozilla.org',
            type: 'Interactive Guide',
            description: 'Hands-on beginner-friendly guides and interactive sandboxes.'
          }
        ],
        fresherRoadmap: [
          { step: 1, phase: 'Core Foundations (Week 1-2)', details: `Master key syntax, core data structures, and fundamental principles of ${tech}.` },
          { step: 2, phase: 'Hands-on Projects (Week 3-4)', details: 'Build 2 verifiable portfolio projects on GitHub with full documentation.' },
          { step: 3, phase: 'System Debugging & Best Practices (Week 5)', details: 'Learn code profiling, unit testing, and memory optimization tricks.' },
          { step: 4, phase: 'Fresher Interview Preparation (Week 6)', details: 'Practice top 20 technical interview questions asked by Tier-1 product companies.' }
        ],
        keyConceptsToMaster: [
          `Fundamental principles of ${tech}`,
          'Memory allocation & execution efficiency',
          'Debugging common runtime errors & log analysis',
          'System architecture & modular design',
          'Fresher portfolio presentation & code cleanups'
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  // Auto load first time
  React.useEffect(() => {
    fetchLearningResources('SystemVerilog & UVM');
  }, []);

  const handleGenerateImage = async () => {
    setGeneratingImage(true);
    setGeneratedImageUrl(null);
    setVideoUrl(null);
    try {
      const res = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: imagePrompt, aspectRatio }),
      });
      const json = await res.json();
      if (json.success && json.imageUrl) {
        setGeneratedImageUrl(json.imageUrl);
      } else {
        alert(json.error || 'Failed to generate image');
      }
    } catch (err: any) {
      alert(err.message || 'Image generation failed');
    } finally {
      setGeneratingImage(false);
    }
  };

  const handleAnimateToVideo = async () => {
    if (!generatedImageUrl) return;
    setGeneratingVideo(true);
    setVideoStatus('Initiating Veo 3.1 video generation...');
    setVideoUrl(null);
    try {
      const initRes = await fetch('/api/veo/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Animate this high-tech technical diagram into a subtle 3D rotating motion graphic: ${imagePrompt}`,
          imageBytes: generatedImageUrl,
          aspectRatio: aspectRatio === '9:16' ? '9:16' : '16:9'
        })
      });
      const initJson = await initRes.json();
      if (!initJson.success || !initJson.operationName) {
        throw new Error(initJson.error || 'Could not start Veo animation operation');
      }

      const opName = initJson.operationName;
      setVideoStatus('Veo processing frames... (polling status)');

      // Poll every 4 seconds
      let attempts = 0;
      const pollInterval = setInterval(async () => {
        attempts++;
        if (attempts > 30) {
          clearInterval(pollInterval);
          setGeneratingVideo(false);
          setVideoStatus('Veo video generation timed out.');
          return;
        }

        try {
          const statusRes = await fetch('/api/veo/status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ operationName: opName })
          });
          const statusJson = await statusRes.json();
          if (statusJson.done) {
            clearInterval(pollInterval);
            setVideoStatus('Downloading generated video stream...');

            // Fetch video download
            const dlRes = await fetch('/api/veo/download', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ operationName: opName })
            });
            const blob = await dlRes.blob();
            const url = URL.createObjectURL(blob);
            setVideoUrl(url);
            setGeneratingVideo(false);
            setVideoStatus(null);
          } else {
            setVideoStatus(`Rendering video frames in progress... (${attempts * 4}s)`);
          }
        } catch {
          // Keep polling
        }
      }, 4000);

    } catch (err: any) {
      alert(err.message || 'Veo video animation failed');
      setGeneratingVideo(false);
      setVideoStatus(null);
    }
  };

  return (
    <div className="space-[#222] space-y-6">
      {/* Header Banner */}
      <div className="bg-[#1a1a1a] text-[#F8F7F2] p-6 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-yellow-400 text-black px-2.5 py-0.5 text-[11px] font-mono font-bold uppercase mb-2">
              <GraduationCap className="h-3.5 w-3.5" />
              Fresher Career & Skill Hub
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white">
              Trusted Sources & 0-2 Yrs Fresher Learning Roadmaps
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">
              Verified documentation, official specifications, free university courses, and step-by-step career path guides powered by live Google Search grounding data.
            </p>
          </div>

          <button
            onClick={() => onOpenChatWithTopic?.('Help me build a 30-day fresher learning plan')}
            className="shrink-0 bg-yellow-400 text-black hover:bg-yellow-300 border-2 border-black px-4 py-2 text-xs font-bold font-mono shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 transition-all"
          >
            <Sparkles className="h-4 w-4" />
            <span>Ask AI Mentor in Chat</span>
          </button>
        </div>

        {/* Technology Selector Tags */}
        <div className="mt-6 pt-4 border-t border-slate-700 flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase mr-2">Select Technology:</span>
          {POPULAR_FRESHER_TECHS.map((tech) => (
            <button
              key={tech.name}
              onClick={() => fetchLearningResources(tech.name)}
              className={`px-3 py-1.5 text-xs font-bold transition-all border ${
                selectedTech === tech.name
                  ? 'bg-yellow-400 text-black border-yellow-400 font-mono shadow-[2px_2px_0px_0px_rgba(255,255,255,0.2)]'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {tech.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Roadmap & Trusted Sources Content */}
      {loading ? (
        <div className="p-12 text-center bg-white border-2 border-black font-mono space-y-3">
          <div className="inline-block animate-spin text-2xl">⚡</div>
          <p className="font-bold text-sm">Searching Google Data for Official Docs & Fresher Guides for "{selectedTech}"...</p>
        </div>
      ) : roadmapData ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Trusted Sources & Key Interview Concepts */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Trusted Sources Card */}
            <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center gap-2 border-b-2 border-black pb-3 mb-4">
                <BookOpen className="h-5 w-5 text-black" />
                <h3 className="font-serif font-bold text-lg text-black">
                  Trusted Sources & Documentation for {roadmapData.technology}
                </h3>
              </div>

              <div className="space-y-3">
                {roadmapData.trustedSources.map((source, i) => (
                  <div key={i} className="p-3.5 bg-[#F8F7F2] border border-black hover:bg-yellow-50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="bg-black text-[#F8F7F2] px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase">
                          {source.type}
                        </span>
                        <span className="font-bold text-sm text-black">{source.title}</span>
                      </div>
                      <p className="text-xs text-slate-700">{source.description}</p>
                    </div>

                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 bg-white border border-black px-3 py-1.5 text-xs font-bold font-mono hover:bg-black hover:text-white transition-all flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    >
                      <span>Open Source</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Interview Concepts for Freshers */}
            <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center gap-2 border-b-2 border-black pb-3 mb-4">
                <CheckCircle2 className="h-5 w-5 text-green-700" />
                <h3 className="font-serif font-bold text-lg text-black">
                  Top 5 Fresher Interview Concepts ({roadmapData.technology})
                </h3>
              </div>

              <ul className="space-y-2.5">
                {roadmapData.keyConceptsToMaster.map((concept, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-black font-medium p-2 bg-[#f4f3ed] border border-slate-300">
                    <span className="bg-black text-white font-mono text-[10px] w-5 h-5 flex items-center justify-center shrink-0 font-bold">
                      0{idx + 1}
                    </span>
                    <span className="pt-0.5">{concept}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Right Column: 4-Step Roadmap & Media Studio (Aspect Ratio Image + Veo) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Step-by-Step Fresher Roadmap */}
            <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center gap-2 border-b-2 border-black pb-3 mb-4">
                <Compass className="h-5 w-5 text-blue-700" />
                <h3 className="font-serif font-bold text-lg text-black">
                  0-2 Yrs Fresher Learning Roadmap
                </h3>
              </div>

              <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-black">
                {roadmapData.fresherRoadmap.map((item) => (
                  <div key={item.step} className="relative pl-8">
                    <span className="absolute left-0 top-0.5 w-6 h-6 rounded-full bg-black text-white text-[11px] font-mono font-bold flex items-center justify-center border border-black">
                      {item.step}
                    </span>
                    <div className="bg-[#F8F7F2] border border-black p-3 space-y-1">
                      <h4 className="font-mono font-bold text-xs text-black uppercase">{item.phase}</h4>
                      <p className="text-xs text-slate-700">{item.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Technical Diagram Generator (Aspect Ratio Control & Veo Video) */}
            <div className="bg-[#1a1a1a] text-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-4">
              <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-yellow-400" />
                  <h4 className="font-serif font-bold text-sm text-white">AI Visual Diagram Generator</h4>
                </div>
                <span className="bg-yellow-400 text-black text-[9px] font-mono font-bold px-1.5 py-0.5 uppercase">
                  Aspect Ratio Control
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-300 block mb-1">PROMPT:</label>
                  <input
                    type="text"
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 p-2 text-xs text-white focus:outline-none focus:border-yellow-400 font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono font-bold text-slate-300 block mb-1">ASPECT RATIO:</label>
                  <div className="flex items-center gap-2">
                    {(['16:9', '1:1', '4:3', '9:16'] as const).map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setAspectRatio(ratio)}
                        className={`px-2.5 py-1 text-[10px] font-mono font-bold border ${
                          aspectRatio === ratio
                            ? 'bg-yellow-400 text-black border-yellow-400'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateImage}
                  disabled={generatingImage}
                  className="w-full bg-yellow-400 hover:bg-yellow-300 text-black font-mono font-bold text-xs py-2 border-2 border-black shadow-[2px_2px_0px_0px_rgba(255,255,255,0.2)] flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{generatingImage ? 'Generating Image...' : 'Generate Visual Diagram'}</span>
                </button>

                {generatedImageUrl && (
                  <div className="space-y-3 pt-2">
                    <div className="border border-slate-700 overflow-hidden bg-black flex justify-center">
                      <img src={generatedImageUrl} alt="Generated tech diagram" className="max-h-64 object-contain" />
                    </div>

                    {/* Veo Animation Button */}
                    <button
                      type="button"
                      onClick={handleAnimateToVideo}
                      disabled={generatingVideo}
                      className="w-full bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-xs py-2 border border-purple-400 flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
                    >
                      <Video className="h-4 w-4" />
                      <span>{generatingVideo ? 'Veo Rendering Video...' : 'Animate Image to Video with Veo'}</span>
                    </button>

                    {videoStatus && (
                      <div className="p-2 bg-slate-900 border border-slate-700 text-[10px] font-mono text-yellow-300 text-center animate-pulse">
                        {videoStatus}
                      </div>
                    )}

                    {videoUrl && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-green-400 block">✓ Veo Video Ready:</span>
                        <video src={videoUrl} controls autoPlay loop className="w-full border border-slate-700" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      ) : null}
    </div>
  );
};
