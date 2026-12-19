import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import SpotlightCard from './ui/SpotlightCard';
import {
  FileText,
  Download,
  Lock,
  Bookmark,
  Calendar,
  BookOpen,
  Layers,
  Sparkles
} from 'lucide-react';

export default function ResourceCard({ resource, onBookmarkToggled }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isBookmarked, setIsBookmarked] = useState(Boolean(resource.is_bookmarked));
  const [downloadCount, setDownloadCount] = useState(resource.downloads_count || 0);
  const [downloading, setDownloading] = useState(false);

  const typeConfig = {
    minor_1: {
      label: 'Minor 1 Paper',
      color: 'bg-amber-100/90 text-amber-900 border-amber-300',
      spotlight: 'rgba(245, 158, 11, 0.14)',
      icon: FileText
    },
    minor_2: {
      label: 'Minor 2 Paper',
      color: 'bg-indigo-100/90 text-indigo-900 border-indigo-300',
      spotlight: 'rgba(99, 102, 241, 0.14)',
      icon: FileText
    },
    semester_exam: {
      label: 'End-Sem University PYQ',
      color: 'bg-rose-100/90 text-rose-900 border-rose-300',
      spotlight: 'rgba(244, 63, 94, 0.13)',
      icon: FileText
    },
    unit_note: {
      label: resource.unit_number ? `Unit ${resource.unit_number} Note` : 'Unit Note',
      color: 'bg-blue-100/90 text-blue-900 border-blue-300',
      spotlight: 'rgba(14, 140, 228, 0.15)',
      icon: Layers
    },
    subject_note: {
      label: 'Complete Subject Notes',
      color: 'bg-emerald-100/90 text-emerald-900 border-emerald-300',
      spotlight: 'rgba(16, 185, 129, 0.14)',
      icon: BookOpen
    },
    syllabus: {
      label: 'CAS / AKTU Syllabus',
      color: 'bg-teal-100/90 text-teal-900 border-teal-300',
      spotlight: 'rgba(20, 184, 166, 0.14)',
      icon: Sparkles
    },
    reference_book: {
      label: 'Reference Book',
      color: 'bg-purple-100/90 text-purple-900 border-purple-300',
      spotlight: 'rgba(168, 85, 247, 0.14)',
      icon: BookOpen
    }
  };

  const badge = typeConfig[resource.type] || {
    label: resource.type,
    color: 'bg-slate-100 text-slate-800 border-slate-300',
    spotlight: 'rgba(14, 140, 228, 0.12)',
    icon: FileText
  };
  const Icon = badge.icon;

  const handleDownload = async () => {
    if (!user) {
      navigate('/login', {
        state: {
          message: 'Please sign in with your CAS student account to download papers and notes.',
          from: location.pathname + location.search
        }
      });
      return;
    }

    setDownloading(true);
    try {
      await api.downloadResource(resource.id);
      setDownloadCount((prev) => prev + 1);

      const fileRes = await api.fetchResourceFile(resource.id);
      if (fileRes.externalUrl) {
        window.open(fileRes.externalUrl, '_blank', 'noopener,noreferrer');
      } else if (fileRes.blobUrl) {
        const opened = window.open(fileRes.blobUrl, '_blank', 'noopener,noreferrer');
        if (!opened) {
          const link = document.createElement('a');
          link.href = fileRes.blobUrl;
          link.download = `${(resource.title || 'studyhub-resource').replace(/[^a-zA-Z0-9-_ ]/g, '_')}.pdf`;
          document.body.appendChild(link);
          link.click();
          link.remove();
        }
        setTimeout(() => URL.revokeObjectURL(fileRes.blobUrl), 60000);
      }
    } catch (err) {
      console.error('Download failed:', err);
      alert(err.message || 'Unable to download this file. Please try signing in again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      alert('Please log in with your CAS student account to save resources.');
      return;
    }
    try {
      const res = await api.toggleBookmark(resource.id);
      setIsBookmarked(res.bookmarked);
      if (onBookmarkToggled) {
        onBookmarkToggled(resource.id, res.bookmarked);
      }
    } catch (err) {
      alert('Failed to update bookmark.');
    }
  };

  return (
    <SpotlightCard
      spotlightColor={badge.spotlight}
      className="h-full bg-white rounded-2xl border border-slate-200/90 hover:border-sky-400/70 hover:shadow-xl hover:shadow-sky-500/10 hover:-translate-y-0.5 transition-all duration-300 p-5 flex flex-col justify-between group"
    >
      {/* Subtle top hover hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-sky-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      <div className="relative z-10">
        {/* Header tags: Type + Academic Year */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${badge.color}`}>
            <Icon className="w-3.5 h-3.5" />
            {badge.label}
          </span>
          <div className="flex items-center gap-2">
            {resource.academic_year && (
              <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1 border border-slate-200/60">
                <Calendar className="w-3 h-3 text-slate-400" />
                {resource.academic_year}
              </span>
            )}
            <button
              onClick={handleBookmark}
              title={isBookmarked ? 'Remove from saved' : 'Save to my dashboard'}
              className={`p-1.5 rounded-lg border transition-colors ${
                isBookmarked
                  ? 'bg-amber-50 border-amber-300 text-amber-600'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500' : ''}`} />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-bold text-slate-900 group-hover:text-cas-800 transition-colors text-base leading-snug line-clamp-2">
          {resource.title}
        </h3>

        {/* Subject & Semester Info */}
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
          {resource.subject_code && (
            <Link
              to={`/subjects/${resource.subject_id}`}
              className="font-semibold text-cas-700 bg-cas-50 hover:bg-cas-100 px-2 py-0.5 rounded-md border border-cas-200/60 transition-colors"
            >
              {resource.subject_code}
            </Link>
          )}
          {resource.subject_name && (
            <span className="truncate max-w-[180px] font-medium text-slate-700" title={resource.subject_name}>
              {resource.subject_name}
            </span>
          )}
          <span className="text-slate-400">•</span>
          <span className="font-semibold text-slate-600">Sem {resource.semester}</span>
        </div>

        {/* Description */}
        {resource.description && (
          <p className="mt-2.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {resource.description}
          </p>
        )}
      </div>

      {/* Footer Info: File type, Size, Downloads count, Action button */}
      <div className="relative z-10 mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="text-[11px] text-slate-500 flex items-center gap-2">
          <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/60">
            {resource.file_type || 'PDF'}
          </span>
          {resource.file_size && <span>{resource.file_size}</span>}
          <span>• {downloadCount} {downloadCount === 1 ? 'dl' : 'dls'}</span>
        </div>

        <button
          onClick={handleDownload}
          disabled={downloading}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold active:scale-95 transition-all shadow-xs disabled:opacity-70 ${
            user
              ? 'text-white bg-gradient-to-r from-cas-950 to-cas-800 hover:from-cas-900 hover:to-cas-700'
              : 'text-cas-900 bg-cas-50 border border-cas-200 hover:bg-cas-950 hover:text-white hover:border-transparent'
          }`}
        >
          {user ? (
            <>
              <Download className="w-3.5 h-3.5 text-gold-400" />
              {downloading ? 'Opening...' : 'Get Paper / Notes'}
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              Sign in to Download
            </>
          )}
        </button>
      </div>
    </SpotlightCard>
  );
}
