/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { GoogleGenAI } from "@google/genai";
import { 
  Upload, 
  Image as ImageIcon, 
  Loader2, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  Sparkles,
  Camera,
  Globe,
  Shield,
  HelpCircle,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const GEMINI_MODEL = "gemini-2.5-flash-image";

export default function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setOriginalImage(reader.result as string);
        setGeneratedImage(null);
        setError(null);
        // Scroll to action button
        setTimeout(() => {
          document.getElementById('action-button')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false
  } as any);

  const generateProfessionalPhoto = async () => {
    if (!originalImage) return;

    setIsGenerating(true);
    setError(null);
    setProgress(10);
    setStatus("INICIANDO_IA...");

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key não configurada.");
      }
      
      const ai = new GoogleGenAI({ apiKey });
      
      // Simulate progress steps
      const steps = [
        { p: 30, s: "ANALISANDO_ROSTO..." },
        { p: 50, s: "RENDERIZANDO_ILUMINACAO..." },
        { p: 70, s: "REMOVENDO_FUNDO..." },
        { p: 90, s: "FINALIZANDO_DETALHES..." }
      ];

      for (const step of steps) {
        await new Promise(r => setTimeout(r, 800));
        setProgress(step.p);
        setStatus(step.s);
      }

      const base64Data = originalImage.split(',')[1];
      const mimeType = originalImage.split(';')[0].split(':')[1];

      const prompt = `Transform this casual photo into a high-quality professional studio portrait. 
- Improve the lighting to be soft and professional.
- Replace the background with a clean, neutral studio background (light gray or soft off-white).
- Subtly adjust the clothing to a professional business style (e.g., a blazer or a clean dress shirt) if needed, but keep it natural.
- CRITICAL: Maintain total fidelity of the person's face, features, and identity. The person must be clearly recognizable as the same individual.`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setGeneratedImage(`data:image/png;base64,${part.inlineData.data}`);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        throw new Error("Não foi possível gerar a imagem. Tente novamente.");
      }
      
      setProgress(100);
      // Scroll to results
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 300);

    } catch (err: any) {
      console.error("Generation error:", err);
      setError(err.message || "Ocorreu um erro ao processar sua foto.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'photo-pro-ia.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reset = () => {
    setOriginalImage(null);
    setGeneratedImage(null);
    setError(null);
    setProgress(0);
    setStatus("");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-brand-dark text-white selection:bg-brand-orange/30">
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-brand-orange p-1.5 rounded-lg shadow-lg shadow-brand-orange/20">
            <Camera size={20} className="text-white" />
          </div>
          <span className="text-xl font-black tracking-tighter uppercase">Photo <span className="text-brand-orange">Pro</span></span>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 pt-12 pb-24 flex flex-col items-center">
        {/* Badge */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-orange/10 border border-brand-orange/20 text-[10px] font-bold tracking-widest text-brand-orange uppercase mb-8"
        >
          <Sparkles size={12} />
          Powered by Nano Banana API
        </motion.div>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-black leading-[1.1] mb-6 tracking-tight"
          >
            Transforme sua <br />
            Imagem com <span className="text-brand-orange italic">IA <br /> Profissional</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-white/60 max-w-xl mx-auto leading-relaxed mb-10"
          >
            Converta fotos casuais em retratos de estúdio impecáveis em segundos. Qualidade cinematográfica para o seu perfil profissional.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={() => document.getElementById('upload-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-primary w-full sm:w-auto text-lg px-10 py-5"
            >
              Começar Agora <ArrowRight size={20} />
            </button>
            <button 
              onClick={() => document.getElementById('examples-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-secondary w-full sm:w-auto text-lg px-10 py-5"
            >
              Ver Exemplos
            </button>
          </motion.div>
        </div>

        {/* Steps Section */}
        <section className="w-full mb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Upload",
                desc: "Escolha uma foto casual da sua galeria. Pode ser uma selfie ou foto espontânea.",
                icon: <Upload size={24} />
              },
              {
                step: "02",
                title: "IA Processando",
                desc: "Nossa inteligência artificial analisa seus traços e recria a iluminação e o fundo de estúdio.",
                icon: <Sparkles size={24} />
              },
              {
                step: "03",
                title: "Download",
                desc: "Em segundos, sua foto profissional está pronta para ser baixada em alta definição.",
                icon: <Download size={24} />
              }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative p-8 rounded-3xl bg-brand-surface border border-white/5 hover:border-brand-orange/30 transition-colors group"
              >
                <div className="absolute -top-4 -left-4 w-12 h-12 rounded-2xl bg-brand-orange flex items-center justify-center font-black text-xl shadow-lg shadow-brand-orange/20">
                  {item.step}
                </div>
                <div className="mb-6 text-brand-orange group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Examples Section */}
        <section id="examples-section" className="w-full mb-24 pt-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black mb-4 tracking-tight">Exemplos de Transformação</h2>
            <p className="text-white/40 text-sm">Veja como convertemos fotos simples em resultados de alto nível</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                before: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop&q=40&blur=50",
                after: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop&q=80",
                label: "Perfil LinkedIn",
                desc: "De casual para corporativo."
              },
              {
                before: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=500&fit=crop&q=40&sat=-100",
                after: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=500&fit=crop&q=80",
                label: "Estúdio Executivo",
                desc: "Autoridade e iluminação."
              },
              {
                before: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=500&fit=crop&q=40&sepia=80",
                after: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=500&fit=crop&q=80",
                label: "Branding Pessoal",
                desc: "Acabamento de revista."
              }
            ].map((example, i) => (
              <div key={i} className="space-y-4 p-4 rounded-3xl bg-brand-surface border border-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1 h-4 bg-brand-orange rounded-full" />
                  <h3 className="text-sm font-bold uppercase tracking-wider">{example.label}</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  {/* Before */}
                  <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-black/20">
                    <img src={example.before} alt="Antes" className="w-full h-full object-cover opacity-40" referrerPolicy="no-referrer" />
                    <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/60 text-[6px] font-black tracking-widest uppercase text-white/60">
                      CASUAL
                    </div>
                  </div>
                  {/* After */}
                  <div className="relative aspect-[4/5] rounded-xl overflow-hidden border border-brand-orange/30 orange-glow">
                    <img src={example.after} alt="Depois" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-brand-orange text-[6px] font-black tracking-widest uppercase">
                      PRO
                    </div>
                  </div>
                </div>
                <p className="text-white/30 text-[10px] italic leading-tight">{example.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Upload Section */}
        <section id="upload-section" className="w-full mb-12">
          <AnimatePresence mode="wait">
            {!originalImage ? (
              <motion.div
                key="dropzone"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                {...getRootProps()}
                className="dashed-border p-12 flex flex-col items-center text-center cursor-pointer hover:bg-white/5 transition-all group"
              >
                <input {...getInputProps()} />
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Upload size={32} className="text-brand-orange" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Arraste sua foto aqui</h3>
                <p className="text-white/40 text-sm mb-8">
                  Formatos aceitos: JPG, PNG. Máximo 10MB.
                </p>
                <div className="btn-primary py-3 px-6 text-sm">
                  <ImageIcon size={18} />
                  Selecionar Arquivo
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="preview"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative rounded-[32px] overflow-hidden border border-white/10 bg-brand-surface p-4"
              >
                <div className="aspect-[4/5] rounded-2xl overflow-hidden relative">
                  <img src={originalImage} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-bold tracking-widest uppercase">
                    Preview Original
                  </div>
                  <button 
                    onClick={reset}
                    className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center hover:bg-brand-orange transition-colors"
                  >
                    <RefreshCw size={18} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Action Button */}
        <div id="action-button" className="w-full mb-12">
          <button
            onClick={generateProfessionalPhoto}
            disabled={!originalImage || isGenerating}
            className={cn(
              "w-full py-6 rounded-2xl font-black text-xl uppercase tracking-widest flex items-center justify-center gap-3 transition-all",
              !originalImage || isGenerating
                ? "bg-white/5 text-white/20 cursor-not-allowed"
                : "bg-brand-orange text-white hover:brightness-110 orange-glow"
            )}
          >
            <Sparkles size={24} />
            Gerar Foto Profissional
          </button>
        </div>

        {/* Progress Section */}
        <AnimatePresence>
          {isGenerating && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="w-full mb-12 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-orange/20 flex items-center justify-center">
                    <Loader2 size={16} className="text-brand-orange animate-spin" />
                  </div>
                  <span className="font-bold text-sm tracking-tight">Processamento em tempo real</span>
                </div>
                <div className="text-[10px] font-bold tracking-widest uppercase">
                  <span className="text-brand-orange">ESTADO:</span> <span className="text-white/60">{status}</span>
                </div>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-brand-orange shadow-[0_0_10px_rgba(242,103,34,0.5)]"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full mb-12 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center gap-3"
          >
            <AlertCircle size={20} />
            <p className="text-sm font-bold">{error}</p>
          </motion.div>
        )}

        {/* Results Section */}
        <AnimatePresence>
          {generatedImage && (
            <motion.section 
              id="results-section"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full space-y-12 pt-12 border-t border-white/5"
            >
              <div className="text-center">
                <h2 className="text-4xl font-black mb-4 tracking-tight">Resultado Final</h2>
                <p className="text-white/40 text-sm">Compare a foto original com a versão otimizada pela Photo Pro IA</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Original */}
                <div className="space-y-4">
                  <div className="aspect-[4/5] rounded-[32px] overflow-hidden bg-brand-surface border border-white/5 relative">
                    <img src={originalImage!} alt="Original" className="w-full h-full object-cover opacity-60" />
                    <div className="absolute top-6 left-6 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-black tracking-widest uppercase text-white/60">
                      ORIGINAL
                    </div>
                  </div>
                </div>

                {/* Enhanced */}
                <div className="space-y-4">
                  <div className="aspect-[4/5] rounded-[32px] overflow-hidden bg-brand-surface border-2 border-brand-orange relative orange-glow">
                    <img src={generatedImage} alt="Enhanced" className="w-full h-full object-cover" />
                    <div className="absolute top-6 left-6 px-3 py-1.5 rounded-lg bg-brand-orange text-[10px] font-black tracking-widest uppercase">
                      IA ENHANCED
                    </div>
                    <button className="absolute bottom-6 right-6 w-12 h-12 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center hover:bg-brand-orange transition-colors">
                      <Search size={20} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <button 
                  onClick={handleDownload}
                  className="btn-primary py-5 text-lg"
                >
                  <Download size={24} />
                  Download Imagem HD
                </button>
                <button 
                  onClick={reset}
                  className="btn-secondary py-5 text-lg"
                >
                  <RefreshCw size={24} />
                  Gerar Novamente
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 flex flex-col items-center gap-8">
        <div className="flex items-center gap-2 opacity-60">
          <div className="bg-brand-orange p-1 rounded-md">
            <Camera size={14} className="text-white" />
          </div>
          <span className="text-sm font-black tracking-tighter uppercase">Photo <span className="text-brand-orange">Pro</span></span>
        </div>
        
        <p className="text-white/20 text-[10px] font-medium tracking-wide">
          © 2024 Photo Pro IA. Todos os direitos reservados.
        </p>

        <div className="flex items-center gap-6 text-white/20">
          <Globe size={18} className="hover:text-brand-orange cursor-pointer transition-colors" />
          <Shield size={18} className="hover:text-brand-orange cursor-pointer transition-colors" />
          <HelpCircle size={18} className="hover:text-brand-orange cursor-pointer transition-colors" />
        </div>
      </footer>
    </div>
  );
}
