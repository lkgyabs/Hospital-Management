import { useState, useRef } from 'react';
import { Shield, ArrowRight, ArrowLeft, Building2, Upload, CheckCircle2, X, FileText, AlertCircle } from 'lucide-react';

interface RegisterProps {
  onSwitchToLogin: () => void;
}

interface FormData {
  hospitalName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  password: string;
  confirmPassword: string;
  adminName: string;
  adminTitle: string;
}

interface UploadedFile {
  name: string;
  size: number;
  type: string;
}

export default function Register({ onSwitchToLogin }: RegisterProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    hospitalName: '', email: '', phone: '', address: '', city: '', state: '', zipCode: '',
    password: '', confirmPassword: '', adminName: '', adminTitle: '',
  });
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [showCredentialModal, setShowCredentialModal] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validateStep = (s: number): boolean => {
    const newErrors: Record<string, string> = {};
    if (s === 1) {
      if (!formData.hospitalName.trim()) newErrors.hospitalName = 'Hospital name is required';
      if (!formData.email.trim()) newErrors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email';
      if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
      if (!formData.address.trim()) newErrors.address = 'Address is required';
    } else if (s === 2) {
      if (!formData.adminName.trim()) newErrors.adminName = 'Administrator name is required';
      if (!formData.password) newErrors.password = 'Password is required';
      else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) setStep(s => Math.min(s + 1, 4));
  };

  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;
    const newFiles: UploadedFile[] = [];
    for (let i = 0; i < selected.length; i++) {
      const file = selected[i];
      if (file.size > 10 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, file: `${file.name} exceeds 10MB limit` }));
        continue;
      }
      if (!['application/pdf', 'image/jpeg', 'image/jpg'].includes(file.type)) {
        setErrors(prev => ({ ...prev, file: `${file.name} is not a supported format (PDF/JPG only)` }));
        continue;
      }
      newFiles.push({ name: file.name, size: file.size, type: file.type });
    }
    setFiles(prev => [...prev, ...newFiles]);
    setErrors(prev => ({ ...prev, file: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    // Simulate registration
    await new Promise(res => setTimeout(res, 1500));
    setSubmitted(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 flex items-center justify-center p-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
        </div>
        <div className="w-full max-w-md relative text-center">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Registration Submitted!</h2>
            <p className="text-slate-400 mb-2">Your hospital registration has been submitted for verification.</p>
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-6">
              <p className="text-sm text-amber-300">
                <AlertCircle className="w-4 h-4 inline mr-1" />
                A SuperAdmin will review your credentials and documents. You'll receive an email once your account is approved.
              </p>
            </div>
            <button
              onClick={onSwitchToLogin}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 transition-all"
            >
              Return to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const steps = [
    { num: 1, label: 'Hospital Info' },
    { num: 2, label: 'Credentials' },
    { num: 3, label: 'Documents' },
    { num: 4, label: 'Review' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-2xl relative">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-2xl shadow-emerald-500/30 mb-3">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Register Hospital</h1>
          <p className="text-slate-400 text-sm mt-1">Multi-step onboarding</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                step >= s.num ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-500'
              }`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step > s.num ? 'bg-emerald-500 text-white' : step === s.num ? 'bg-emerald-500/30 text-emerald-300' : 'bg-white/10 text-slate-500'
                }`}>
                  {step > s.num ? '✓' : s.num}
                </span>
                <span className="hidden sm:inline">{s.label}</span>
              </div>
              {i < steps.length - 1 && <div className={`w-8 h-px mx-1 ${step > s.num ? 'bg-emerald-500' : 'bg-white/10'}`} />}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl">
          {/* Step 1: Hospital Information */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-400" />
                Hospital Information
              </h3>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Hospital Name *</label>
                <input type="text" value={formData.hospitalName} onChange={e => updateField('hospitalName', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${errors.hospitalName ? 'border-red-400' : 'border-white/10'} text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all`}
                  placeholder="Metro General Hospital" />
                {errors.hospitalName && <p className="text-xs text-red-400 mt-1">{errors.hospitalName}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address *</label>
                  <input type="email" value={formData.email} onChange={e => updateField('email', e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${errors.email ? 'border-red-400' : 'border-white/10'} text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all`}
                    placeholder="admin@hospital.com" />
                  {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Phone *</label>
                  <input type="tel" value={formData.phone} onChange={e => updateField('phone', e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${errors.phone ? 'border-red-400' : 'border-white/10'} text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all`}
                    placeholder="+1 (555) 123-4567" />
                  {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Address *</label>
                <input type="text" value={formData.address} onChange={e => updateField('address', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${errors.address ? 'border-red-400' : 'border-white/10'} text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all`}
                  placeholder="1234 Medical Center Blvd" />
                {errors.address && <p className="text-xs text-red-400 mt-1">{errors.address}</p>}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">City</label>
                  <input type="text" value={formData.city} onChange={e => updateField('city', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                    placeholder="New York" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">State</label>
                  <input type="text" value={formData.state} onChange={e => updateField('state', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                    placeholder="NY" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">ZIP Code</label>
                  <input type="text" value={formData.zipCode} onChange={e => updateField('zipCode', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                    placeholder="10001" />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Admin Credentials */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                Administrator Credentials
              </h3>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name *</label>
                <input type="text" value={formData.adminName} onChange={e => updateField('adminName', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${errors.adminName ? 'border-red-400' : 'border-white/10'} text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all`}
                  placeholder="John Smith" />
                {errors.adminName && <p className="text-xs text-red-400 mt-1">{errors.adminName}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Title</label>
                <input type="text" value={formData.adminTitle} onChange={e => updateField('adminTitle', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                  placeholder="Hospital Administrator" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Password *</label>
                <input type="password" value={formData.password} onChange={e => updateField('password', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${errors.password ? 'border-red-400' : 'border-white/10'} text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all`}
                  placeholder="Min 8 characters" />
                {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Confirm Password *</label>
                <input type="password" value={formData.confirmPassword} onChange={e => updateField('confirmPassword', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${errors.confirmPassword ? 'border-red-400' : 'border-white/10'} text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all`}
                  placeholder="Re-enter password" />
                {errors.confirmPassword && <p className="text-xs text-red-400 mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>
          )}

          {/* Step 3: Document Upload */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Upload className="w-5 h-5 text-emerald-400" />
                Hospital Credential Documents
              </h3>
              <p className="text-sm text-slate-400 mb-4">Upload certifications, licenses, and accreditations. Accepted formats: PDF, JPG. Max 10MB per file.</p>

              <button
                onClick={() => setShowCredentialModal(true)}
                className="w-full py-4 border-2 border-dashed border-emerald-500/30 rounded-2xl text-emerald-400 hover:bg-emerald-500/5 hover:border-emerald-500/50 transition-all flex flex-col items-center gap-2"
              >
                <Upload className="w-8 h-8" />
                <span className="text-sm font-medium">Upload Credentials</span>
                <span className="text-xs text-slate-500">Click to open upload dialog</span>
              </button>

              {files.length > 0 && (
                <div className="space-y-2 mt-4">
                  <p className="text-sm font-medium text-slate-300">{files.length} file(s) uploaded</p>
                  {files.map((file, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                      <FileText className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{file.name}</p>
                        <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                      </div>
                      <button onClick={() => removeFile(i)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-red-400">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Review & Submit
              </h3>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <h4 className="text-sm font-semibold text-emerald-400 mb-2">Hospital Details</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-slate-500">Name:</span><span className="text-white">{formData.hospitalName}</span>
                    <span className="text-slate-500">Email:</span><span className="text-white">{formData.email}</span>
                    <span className="text-slate-500">Phone:</span><span className="text-white">{formData.phone}</span>
                    <span className="text-slate-500">Address:</span><span className="text-white">{formData.address}</span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <h4 className="text-sm font-semibold text-emerald-400 mb-2">Administrator</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-slate-500">Name:</span><span className="text-white">{formData.adminName}</span>
                    <span className="text-slate-500">Title:</span><span className="text-white">{formData.adminTitle || 'N/A'}</span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <h4 className="text-sm font-semibold text-emerald-400 mb-2">Documents ({files.length})</h4>
                  {files.length > 0 ? files.map((f, i) => (
                    <p key={i} className="text-sm text-white">{f.name} <span className="text-slate-500">({formatFileSize(f.size)})</span></p>
                  )) : <p className="text-sm text-slate-500 italic">No documents uploaded</p>}
                </div>
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <p className="text-sm text-amber-300">
                    <AlertCircle className="w-4 h-4 inline mr-1" />
                    After submission, your registration will be reviewed by a SuperAdmin. Access to the dashboard is restricted until your credentials are verified.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/10">
            {step > 1 ? (
              <button onClick={prevStep} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-all text-sm font-medium">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <button onClick={onSwitchToLogin} className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">
                Already registered? Sign in
              </button>
            )}
            {step < 4 ? (
              <button onClick={nextStep} className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 transition-all text-sm">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleSubmit} className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 transition-all text-sm">
                Submit Registration <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Credential Upload Modal */}
      {showCredentialModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowCredentialModal(false)}>
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-slate-700 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Upload Hospital Credentials</h3>
              <button onClick={() => setShowCredentialModal(false)} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div
                className="border-2 border-dashed border-slate-600 rounded-2xl p-8 text-center hover:border-emerald-500/50 transition-all cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => e.preventDefault()}
                onDrop={e => {
                  e.preventDefault();
                  const dt = e.dataTransfer;
                  if (dt.files) {
                    const input = fileInputRef.current;
                    if (input) {
                      const dataTransfer = new DataTransfer();
                      for (let i = 0; i < dt.files.length; i++) dataTransfer.items.add(dt.files[i]);
                      input.files = dataTransfer.files;
                      input.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                  }
                }}
              >
                <Upload className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                <p className="text-sm text-white font-medium">Click or drag files here</p>
                <p className="text-xs text-slate-500 mt-1">PDF, JPG up to 10MB each</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg"
                onChange={handleFileUpload}
                className="hidden"
              />
              {errors.file && (
                <p className="text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />{errors.file}
                </p>
              )}
              {files.length > 0 && (
                <div className="space-y-2">
                  {files.map((file, i) => (
                    <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-700/50">
                      <FileText className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm text-white flex-1 truncate">{file.name}</span>
                      <span className="text-xs text-slate-500">{formatFileSize(file.size)}</span>
                      <button onClick={() => removeFile(i)} className="text-slate-400 hover:text-red-400"><X className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              )}
              <button
                onClick={() => setShowCredentialModal(false)}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
