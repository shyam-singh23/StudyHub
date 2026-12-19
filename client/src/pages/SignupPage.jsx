import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import {
  Lock,
  Mail,
  User,
  BookOpen,
  Layers,
  Calendar,
  AlertCircle,
  Building2,
  ArrowRight
} from 'lucide-react';

export default function SignupPage() {
  const { register, college } = useAuth();
  const navigate = useNavigate();

  const [branches, setBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(true);

  const currentYear = new Date().getFullYear();
  const [formData, setFormData] = useState({
    fullName: '',
    collegeEmail: '',
    personalEmail: '',
    password: '',
    confirmPassword: '',
    course: 'B.Tech',
    branchId: '',
    currentSemester: '1',
    admissionYear: String(currentYear)
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadBranches() {
      try {
        const res = await api.getBranches();
        const list = res.branches || [];
        setBranches(list);
        const firstBtech = list.find((b) => b.degree === 'B.Tech') || list[0];
        if (firstBtech) {
          setFormData((prev) => ({
            ...prev,
            course: firstBtech.degree || 'B.Tech',
            branchId: String(firstBtech.id)
          }));
        }
      } catch (err) {
        console.error('Failed to load branches:', err);
      } finally {
        setLoadingBranches(false);
      }
    }
    loadBranches();
  }, []);

  const availableCourses = useMemo(() => {
    const degrees = new Set(branches.map((b) => b.degree).filter(Boolean));
    return degrees.size > 0 ? Array.from(degrees) : ['B.Tech'];
  }, [branches]);

  const filteredBranches = useMemo(
    () => branches.filter((b) => b.degree === formData.course),
    [branches, formData.course]
  );

  const selectedBranch = useMemo(
    () => filteredBranches.find((b) => String(b.id) === String(formData.branchId)) || filteredBranches[0],
    [filteredBranches, formData.branchId]
  );

  const maxSemesters = selectedBranch?.total_semesters || 8;
  const semesterOptions = useMemo(
    () => Array.from({ length: maxSemesters }, (_, i) => i + 1),
    [maxSemesters]
  );

  const yearOptions = useMemo(
    () => Array.from({ length: 7 }, (_, i) => currentYear - i),
    [currentYear]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'course') {
      const firstMatch = branches.find((b) => b.degree === value);
      setFormData((prev) => {
        const maxS = firstMatch?.total_semesters || 8;
        return {
          ...prev,
          course: value,
          branchId: firstMatch ? String(firstMatch.id) : '',
          currentSemester: Number(prev.currentSemester) > maxS ? '1' : prev.currentSemester
        };
      });
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!formData.personalEmail.trim()) {
      setError('Please provide your email address.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }
    if (!formData.branchId) {
      setError('Please select your CAS department / branch.');
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: formData.fullName,
        collegeEmail: formData.collegeEmail || null,
        personalEmail: formData.personalEmail,
        password: formData.password,
        collegeId: college?.id,
        course: formData.course,
        branchId: formData.branchId,
        currentSemester: formData.currentSemester,
        admissionYear: formData.admissionYear
      });
      navigate('/dashboard?welcome=true');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center pt-28 pb-12 px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url('/cas-campus.jpg')`,
        backgroundPosition: 'center 40%'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-slate-950/35 to-[#041426]/70"></div>

      <div className="relative z-10 max-w-xl w-full space-y-6">
        {/* CAS Identity Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white p-1 shadow-xl shadow-slate-950/40 ring-2 ring-amber-300/70 mb-2">
            <img src="/cas-logo.png" alt="CAS Emblem" className="w-full h-full object-contain rounded-full" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight font-heading drop-shadow-lg">
            Join Study<span className="text-amber-400">Hub</span>
          </h1>
          <p className="text-sm text-amber-200 font-semibold drop-shadow-md">
            Your Campus. Your Resources. Your Success.
          </p>
        </div>

        {/* Signup Form */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-white/80 p-6 sm:p-8 shadow-2xl">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="fullName"
                  required
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all"
                />
              </div>
            </div>

            {/* Email Row: Personal Email & College Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    name="personalEmail"
                    required
                    placeholder="student@gmail.com"
                    value={formData.personalEmail}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Used for login & notifications</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  College Email <span className="text-slate-400 font-normal lowercase">(optional)</span>
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    name="collegeEmail"
                    placeholder="roll@cas.res.in"
                    value={formData.collegeEmail}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Official CAS email ID</p>
              </div>
            </div>

            {/* College (Default CAS) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                College / Institution <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-cas-700 absolute left-3.5 top-3" />
                <input
                  type="text"
                  readOnly
                  value={college ? `${college.name} (${college.code}), AKTU Lucknow` : 'Centre for Advanced Studies (CAS), AKTU Lucknow'}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-sm font-semibold cursor-not-allowed"
                />
              </div>
            </div>

            {/* Course & Admission Year */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Course <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <select
                    name="course"
                    value={formData.course}
                    onChange={handleChange}
                    className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all bg-white"
                  >
                    {availableCourses.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Admission Year <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <select
                    name="admissionYear"
                    value={formData.admissionYear}
                    onChange={handleChange}
                    className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all bg-white"
                  >
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Branch & Current Semester */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Branch / Department <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <select
                    name="branchId"
                    value={formData.branchId}
                    onChange={handleChange}
                    disabled={loadingBranches}
                    className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all bg-white"
                  >
                    {filteredBranches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Current Semester <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Layers className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <select
                    name="currentSemester"
                    value={formData.currentSemester}
                    onChange={handleChange}
                    className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all bg-white"
                  >
                    {semesterOptions.map((sem) => (
                      <option key={sem} value={sem}>
                        Semester {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Password Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="Min 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    placeholder="Confirm password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-cas-600 focus:ring-2 focus:ring-cas-100 text-sm outline-hidden transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-cas-950 hover:bg-cas-900 active:scale-98 transition-all shadow-md shadow-cas-950/20 disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <span>Creating Account...</span>
                ) : (
                  <>
                    <span>Create CAS Student Account</span>
                    <ArrowRight className="w-4 h-4 text-gold-400" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center text-xs text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-cas-700 hover:text-cas-950 underline underline-offset-2">
              Sign In to StudyHub
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
