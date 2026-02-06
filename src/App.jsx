import React, { useState, useRef, useEffect } from "react";
import { 
  Upload, 
  FileText, 
  X, 
  CheckCircle2, 
  Sparkles, 
  Briefcase, 
  AlertCircle, 
  TrendingUp, 
  ArrowRight,
  User,
  Target,
  Layers
} from "lucide-react";
import axios from "axios";

const CircularProgress = ({ score }) => {
  const radius = 80;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg height={radius * 2} width={radius * 2} className="rotate-[-90deg]">
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#9333ea" />
          </linearGradient>
        </defs>
        <circle
          stroke="#f1f5f9"
          strokeWidth={stroke}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke="url(#scoreGradient)"
          strokeWidth={stroke}
          strokeDasharray={circumference + " " + circumference}
          style={{ strokeDashoffset, transition: "stroke-dashoffset 1.5s ease-in-out" }}
          strokeLinecap="round"
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
          {score}%
        </span>
        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-1">Match</span>
      </div>
    </div>
  );
};

const ResumeAnalyzer = () => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [resumeSkill, setResumeSkill] = useState([]);
  const [jobSkill, setJobSkill] = useState([]);
  
  const resultsRef = useRef(null);

  useEffect(() => {
    if (results && resultsRef.current) {
      setTimeout(() => {
        resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [results]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setResults(null);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResults(null);
    }
  };

  const removeFile = () => {
    setFile(null);
    setResults(null);
  };

  const getScoreFeedback = (score) => {
    if (score > 70) return { text: "🚀 Great Match", color: "text-green-600" };
    if (score > 60) return { text: "✨ Very Good Match", color: "text-blue-600" };
    if (score > 50) return { text: "👍 Good Match", color: "text-indigo-600" };
    if (score > 40) return { text: "⚠️ Average - Have to work on it", color: "text-orange-500" };
    return { text: "❌ Bad Match", color: "text-red-500" };
  };

  const handleAnalyze = () => {
    if (!file || !jobDescription) return;
    
    setIsAnalyzing(true);

    let form = new FormData();
    form.append("resume", file);
    form.append("jobDescrip", jobDescription);

    axios.post("https://resumeanalyser-1-8asz.onrender.com/predict", form, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }).then((res) => {
        setIsAnalyzing(false);
        
        setResults({
        score: res.data?.score,
        recommendations: 
          res.data?.job_recom?.map(job=>({
            "role":job.role,
            "match":job.predict
          })),
        improvements: res.data?.suggestions
      });
      const mockResumeSkills = res.data?.resume_skills?.length ? res.data.resume_skills : ["React", "JavaScript", "Communication", "Teamwork"];
      const mockJobSkills = res.data?.job_required_skills?.length ? res.data.job_required_skills : ["React", "Node.js", "Python", "AWS", "Communication"];
      
      setResumeSkill(mockResumeSkills);
      setJobSkill(mockJobSkills);
      
    }).catch((err) => {
      setIsAnalyzing(false);
      console.log(err);
      alert(err?.response?.data?.error || "An error occurred during analysis.");
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 pt-12 pb-24 shadow-lg">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 mb-6 shadow-sm">
             <Sparkles className="text-yellow-300 w-4 h-4 fill-yellow-300" />
             <span className="text-blue-50 text-xs font-bold tracking-wide uppercase">AI-Powered Resume Optimization</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
            Is Your Resume <br className="hidden md:block" /> Ready for the Job?
          </h1>
          <p className="text-indigo-100 text-lg max-w-2xl mx-auto leading-relaxed font-medium">
            Upload your resume and the job description. We'll analyze the match, suggest improvements, and recommend the best roles for your skills.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-16 relative z-10 space-y-8">
        
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10 border border-gray-100">
          
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1">
              <label className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-3">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">1</span>
                Upload Resume
              </label>
              
              {!file ? (
                <div 
                  className={`relative h-60 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center transition-all duration-300 group
                    ${dragActive ? 'border-blue-500 bg-blue-50/50' : 'border-gray-200 bg-gray-50 hover:border-blue-400 hover:bg-gray-50'}
                  `}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input 
                    type="file" 
                    id="resume-upload" 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx"
                  />
                  <div className="pointer-events-none p-6 relative z-10">
                    <div className="bg-white p-4 rounded-full shadow-md inline-block mb-4 group-hover:scale-110 transition-transform duration-300">
                       <Upload className="w-8 h-8 text-blue-600" />
                    </div>
                    <p className="text-base font-semibold text-gray-700 mb-1">Drag & drop your resume</p>
                    <p className="text-sm text-gray-400">or click to browse (PDF, DOCX)</p>
                  </div>
                </div>
              ) : (
                <div className="h-60 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl flex flex-col items-center justify-center relative animate-fade-in group">
                  <button 
                    onClick={removeFile} 
                    className="absolute top-3 right-3 p-2 bg-white rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 shadow-sm transition-all z-20"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <FileText className="w-16 h-16 text-blue-600 mb-4 drop-shadow-md" />
                  <p className="text-gray-800 font-bold text-lg truncate max-w-[80%]">{file.name}</p>
                  <div className="mt-3 flex items-center gap-2 bg-white px-3 py-1 rounded-full shadow-sm border border-green-100">
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> 
                    <span className="text-green-700 text-xs font-bold uppercase tracking-wide">Uploaded</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 flex flex-col">
               <label className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-3">
                 <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs">2</span>
                 Job Description
               </label>
               <textarea 
                  className="w-full flex-1 min-h-[240px] p-5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none resize-none transition-all text-sm text-gray-600 placeholder-gray-400 shadow-inner"
                  placeholder="Paste the job description here (Responsibilities, Requirements, Skills)..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
               ></textarea>
            </div>
          </div>

          <div className="mt-10 text-center">
            <button 
              onClick={handleAnalyze}
              disabled={!file || !jobDescription || isAnalyzing}
              className={`w-full md:w-auto md:min-w-[280px] py-4 px-8 rounded-xl font-bold text-lg text-white shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3 mx-auto
                ${!file || !jobDescription 
                  ? 'bg-gray-200 cursor-not-allowed text-gray-400 shadow-none' 
                  : 'bg-gray-900 hover:bg-gray-800 hover:shadow-gray-300/50'}
              `}
            >
              {isAnalyzing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Analyzing Resume...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Analyze Match</span>
                </>
              )}
            </button>
          </div>
        </div>

        {results && (
          <div ref={resultsRef} className="space-y-8 animate-slide-up pb-20">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              <div className="col-span-1 space-y-8">
                
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 flex flex-col items-center text-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-4 shadow-inner">
                        <User className="w-10 h-10 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-800">Candidate Profile</h3>
                    <p className="text-sm text-gray-500 mb-4 px-2 break-all">{file?.name || "Uploaded Resume"}</p>
                    
                    <div className="w-full border-t border-gray-100 pt-4 flex flex-col gap-2 text-sm">
                         <div className="flex justify-between items-center">
                            <span className="text-gray-400">Status</span>
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-md font-bold text-xs">Analyzed</span>
                         </div>
                         <div className="flex justify-between items-center">
                            <span className="text-gray-400">Date</span>
                            <span className="font-medium text-gray-700">{new Date().toLocaleDateString()}</span>
                         </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 flex flex-col items-center justify-center text-center hover:shadow-xl transition-shadow duration-300">
                  <div className="flex items-center gap-2 mb-8">
                     <TrendingUp className="text-blue-600 w-5 h-5" />
                     <h3 className="text-lg font-bold text-gray-800">ATS Match Score</h3>
                  </div>
                  <CircularProgress score={results.score} />
                  
                  <p className={`mt-8 text-sm font-bold px-4 ${getScoreFeedback(results.score).color}`}>
                    {getScoreFeedback(results.score).text}
                  </p>
                </div>

              </div>

              <div className="col-span-1 md:col-span-2 space-y-8">

                 <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 rounded-2xl p-8 shadow-2xl text-white relative overflow-hidden group">
                  <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
                  <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                          <Briefcase className="text-blue-300 w-6 h-6" />
                          <h3 className="text-xl font-bold">Recommended Roles</h3>
                      </div>
                      <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded-lg text-blue-100">AI Suggested</span>
                    </div>

                    <div className="space-y-4">
                      {results?.recommendations?.map((rec, idx) => (
                        <div key={idx} className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center hover:bg-white/20 hover:-translate-y-1 transition-all duration-300 cursor-default">
                          <div>
                            <h4 className="font-bold text-lg text-white">{rec.role}</h4>
                          </div>
                          <div className="mt-3 sm:mt-0 text-right flex items-center gap-4 sm:block">
                            <div className="text-2xl font-bold text-emerald-400">{(rec.match * 100).toFixed(0)}%</div>
                            <div className="text-[10px] uppercase font-bold text-white/50 tracking-widest">Fit</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
                    <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                        <Layers className="text-purple-600 w-6 h-6" />
                        <h3 className="text-xl font-bold text-gray-800">Skills Gap Analysis</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div>
                            <h4 className="flex items-center gap-2 text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">
                                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                Found in Resume
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {resumeSkill.length > 0 ? (
                                    resumeSkill.map((skill, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-green-50 text-green-700 border border-green-100 rounded-lg text-sm font-semibold flex items-center gap-1">
                                            <CheckCircle2 className="w-3 h-3" /> {skill}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-gray-400 text-sm italic">No specific skills detected.</span>
                                )}
                            </div>
                        </div>

                        <div>
                            <h4 className="flex items-center gap-2 text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">
                                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                Required by Job
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {jobSkill.length > 0 ? (
                                    jobSkill.map((skill, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded-lg text-sm font-semibold flex items-center gap-1">
                                            <Target className="w-3 h-3" /> {skill}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-gray-400 text-sm italic">No specific job skills extracted.</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

              </div>

            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <AlertCircle className="text-orange-500 w-6 h-6" />
                Suggestions to Improve
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {results?.improvements?.map((tip, idx) => (
                  <div key={idx} className="relative flex gap-4 p-5 rounded-2xl bg-gradient-to-br from-orange-50 to-white border border-orange-100 shadow-sm hover:shadow-md hover:shadow-orange-100/50 hover:border-orange-200 transition-all duration-300 hover:-translate-y-1 group">
                    <div className="mt-0.5 min-w-[32px]">
                      <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-sm font-bold border border-orange-200 shadow-inner group-hover:scale-110 transition-transform">
                        {idx + 1}
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed font-medium group-hover:text-gray-900">
                      {tip}
                    </p>
                  </div>
                ))}
              </div>
              
              
            </div>

          </div>
        )}
      </div>
      
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-slide-up {
          animation: slideUp 0.6s ease-out forwards;
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ResumeAnalyzer;